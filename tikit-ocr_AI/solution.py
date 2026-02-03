import torch
import os
import re
import json
from PIL import Image
import torchvision.transforms as T
from core.model import BusinessCardClassifier
from utils.clova_handler import call_clova_ocr
from dotenv import load_dotenv

# 환경 변수 로드
load_dotenv()

PROD_LABEL_MAP = {
    0: "이름", 1: "휴대폰 번호", 2: "유선 번호", 3: "회사명", 4: "소속",
    5: "직함/직책", 6: "주소", 7: "이메일", 8: "FAX 주소", 9: "웹 주소", 10: "기타"
}

# --- [추가] 1. 최종 데이터 세척 엔진 (DataCleaner) ---
class DataCleaner:
    @staticmethod
    def clean(label, text):
        if not text: return ""
        
        # 공통 노이즈 제거 (특수기호, 디자인 요소, 양끝 공백)
        clean_text = re.sub(r'[●■◆▶▶○◎□·|/:;]', '', text).strip()
        
        # 1. 연락처 정제 (휴대폰, 유선번호, FAX)
        if label in ["휴대폰 번호", "유선 번호", "FAX 주소"]:
            digits = re.sub(r'[^0-9]', '', clean_text)
            if len(digits) == 11:
                return f"{digits[:3]}-{digits[3:7]}-{digits[7:]}"
            elif len(digits) == 10:
                if digits.startswith('02'):
                    return f"{digits[:2]}-{digits[2:6]}-{digits[6:]}"
                else:
                    return f"{digits[:3]}-{digits[3:6]}-{digits[6:]}"
            return digits if digits else clean_text

        # 2. 이메일 정제 (접두어 제거 및 소문자화)
        elif label == "이메일":
            email_match = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', clean_text)
            return email_match.group().lower() if email_match else clean_text.lower()

        # 3. 웹 주소 정제 (소문자화 및 불필요 접두어 제거)
        elif label == "웹 주소":
            web_text = re.sub(r'(?i)(web|url|홈페이지|homepage)', '', clean_text)
            return web_text.strip().lower()

        # 4. 이름 정제 (한국인 이름 공백 제거)
        elif label == "이름":
            name_text = clean_text.replace(" ", "")
            return name_text if re.match(r'^[가-힣]{2,4}$', name_text) else clean_text

        return clean_text

# --- [기존 로직들] ---

def semantic_splitter(text):
    """'이름 소속 | 직함' 형태의 문장을 쪼개주는 정밀 분석기"""
    result = {"이름": None, "소속": None, "직함/직책": None}
    temp_text = text.replace("|", " ").strip()
    
    titles = ['대리', '과장', '팀장', '부장', '차장', '사원', '주임', '연구원', 'CEO', '대표', '본부장', '이사']
    for t in titles:
        if t in temp_text:
            result["직함/직책"] = t
            temp_text = temp_text.replace(t, "").strip()
            break
            
    depts = ['팀', '부', '실', '본부', '파트', '센터', '연구소', '그룹', '사업단', '부문']
    for d in depts:
        match = re.search(rf'[가-힣]+{d}', temp_text)
        if match:
            result["소속"] = match.group()
            temp_text = temp_text.replace(result["소속"], "").strip()
            break
            
    if 2 <= len(temp_text) <= 4 and re.match(r'^[가-힣]+$', temp_text):
        result["이름"] = temp_text
    elif result["이름"] is None:
        parts = temp_text.split()
        if parts: result["이름"] = parts[0]
        
    return result

def combine_group(group):
    combined_text = " ".join([item['text'] for item in group])
    all_x = [p['x'] for item in group for p in item['vertices']]
    all_y = [p['y'] for item in group for p in item['vertices']]
    new_vertices = [{'x': min(all_x), 'y': min(all_y)}, {'x': max(all_x), 'y': min(all_y)},
                    {'x': max(all_x), 'y': max(all_y)}, {'x': min(all_x), 'y': max(all_y)}]
    return {'text': combined_text, 'vertices': new_vertices, 'confidence': sum(item.get('confidence', 0) for item in group) / len(group)}

def merge_ocr_boxes(ocr_result):
    if not ocr_result: return []
    sorted_ocr = sorted(ocr_result, key=lambda x: x['vertices'][0]['y'])
    merged_results = []; current_group = [sorted_ocr[0]]
    for i in range(1, len(sorted_ocr)):
        prev = current_group[-1]; curr = sorted_ocr[i]
        y_diff = abs(curr['vertices'][0]['y'] - prev['vertices'][0]['y'])
        x_diff = min(p['x'] for p in curr['vertices']) - max(p['x'] for p in prev['vertices'])
        contact_keywords = ['TEL', 'M.P', 'E-MAIL', 'FAX', 'WWW']
        if y_diff < 40 and x_diff < 60 and not any(k in curr['text'].upper() for k in contact_keywords):
            current_group.append(curr)
        else:
            merged_results.append(combine_group(current_group))
            current_group = [curr]
    merged_results.append(combine_group(current_group))
    return merged_results

def heuristic_refiner(raw_id, text, score):
    text_clean = text.replace(' ', '').replace('.', '').replace('-', '')
    text_upper = text.upper()
    
    if re.search(r'01[016789]\d{7,8}', text_clean) or 'MOBILE' in text_upper:
        return "휴대폰 번호", 1
    if '@' in text:
        return "이메일", 7
    job_titles = ['책임', '수석', '선임', '전임', '주임', '대리', '과장', '팀장', '부장', '이사', '대표']
    if any(title == text_clean for title in job_titles) or any(title in text for title in ['연구원', '매니저']):
        return "직함/직책", 5
    company_keywords = ['HYUNDAI', 'AUTOEVER', '현대', '주식회사', 'LTD', 'CORP', 'MOTOR', 'GROUP', 'INC', 'CO.', 'COMPANY']
    if any(k in text_upper for k in company_keywords):
        if len(text_clean) > 4: 
            return "회사명", 3
    if any(k in text for k in ['시 ', '구 ', '로 ', '길 ', '동 ', '번지', '번길', '빌딩']):
        return "주소", 6
    if raw_id == 0 and (len(text_clean) > 5 or any(char.isdigit() for char in text_clean)):
        return "기타/분석중", 10
            
    return None, raw_id

# --- [최종 추론 함수] ---

def final_inference(image_path, weight_path):
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    raw_ocr = call_clova_ocr(image_path, os.getenv("CLOVA_OCR_URL"), os.getenv("CLOVA_OCR_KEY"))
    merged_ocr = merge_ocr_boxes(raw_ocr)
    
    model = BusinessCardClassifier(num_classes=11).to(device)
    model.load_state_dict(torch.load(weight_path, map_location=device))
    model.eval()

    img = Image.open(image_path).convert("RGB")
    width, height = img.size
    transform = T.Compose([T.Resize((224, 224)), T.ToTensor(), T.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])])
    img_tensor = transform(img).unsqueeze(0).to(device)

    spatial_features = [[(min([p['x']/width for p in f['vertices']]) + max([p['x']/width for p in f['vertices']]))/2,
                         (min([p['y']/height for p in f['vertices']]) + max([p['y']/height for p in f['vertices']]))/2,
                         max([p['x']/width for p in f['vertices']]) - min([p['x']/width for p in f['vertices']]),
                         max([p['y']/height for p in f['vertices']]) - min([p['y']/height for p in f['vertices']]),
                         (max([p['x']/width for p in f['vertices']]) - min([p['x']/width for p in f['vertices']])) / (max([p['y']/height for p in f['vertices']]) - min([p['y']/height for p in f['vertices']]) + 1e-6),
                         (max([p['x']/width for p in f['vertices']]) - min([p['x']/width for p in f['vertices']])) * (max([p['y']/height for p in f['vertices']]) - min([p['y']/height for p in f['vertices']])),
                         f.get('confidence', 1.0)] for f in merged_ocr]
    spatial_tensor = torch.tensor([spatial_features], dtype=torch.float32).to(device)

    with torch.no_grad():
        try: outputs = model(img_tensor, spatial_tensor)
        except: outputs = model(img_tensor.half(), spatial_tensor.half())
        probs = torch.softmax(outputs, dim=2)
        conf, idxs = torch.max(probs, dim=2)

    print(f"\n🚀 [최종 정밀 판독 리포트: {image_path}]")
    print("-" * 80)
    for i, idx in enumerate(idxs[0]):
        raw_id = idx.item()
        text = merged_ocr[i]['text']
        score = conf[0][i].item() * 100
        
        refined_label, final_id = heuristic_refiner(raw_id, text, score)
        
        # [교정 및 세척 가동]
        # 1. 텍스트가 뭉쳐있어 분리기가 필요한 경우 (이름/직함/소속 복합체)
        if (final_id in [0, 5, 4]) and (len(text) > 4 or "|" in text):
            split_result = semantic_splitter(text)
            for key, val in split_result.items():
                if val:
                    # 쪼개진 결과도 클리너로 한 번 더 세척
                    clean_val = DataCleaner.clean(key, val)
                    print(f"[{key: <10}] {score: >5.1f}% | {clean_val} (추출/정제)")
        
        # 2. 일반적인 단일 항목인 경우
        else:
            label_name = refined_label if refined_label else PROD_LABEL_MAP.get(final_id, "기타")
            # 최종 클리너 가동 (E-mail:, Tel: 등 제거)
            clean_text = DataCleaner.clean(label_name, text)
            print(f"[{label_name: <10}] {score: >5.1f}% | {clean_text}")
            
    print("-" * 80)

if __name__ == "__main__":
    final_inference("KakaoTalk_20260121_230346682_02.jpg", "weights/business_card_final.pth")