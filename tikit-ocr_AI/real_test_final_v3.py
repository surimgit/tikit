import torch
import os
import json
from PIL import Image, ImageDraw, ImageFont
from utils.clova_handler import call_clova_ocr
from core.model import BusinessCardClassifier
from core.preprocessor import DataPreprocessor
from dotenv import load_dotenv

load_dotenv()

# 1. [교정 완료] 데이터셋 분석 결과에 따른 라벨 맵
# 발견하신 ID 0~8번을 그대로 반영했습니다.
LABEL_MAP = {
    0: "회사명", 1: "이름", 2: "직함/직책", 3: "휴대폰 번호",
    4: "유선 번호", 5: "이메일", 6: "웹 주소", 7: "주소", 8: "소속",
    9: "기타", 10: "기타" # 8번 이후는 기타로 처리
}

# 카테고리별 시각화 색상
COLOR_MAP = {
    "이름": (255, 0, 0), "휴대폰 번호": (0, 255, 0), "회사명": (255, 165, 0),
    "직함/직책": (0, 255, 255), "주소": (255, 20, 147), "이메일": (255, 255, 0),
    "웹 주소": (255, 255, 0), "소속": (128, 0, 128), "기타": (200, 200, 200)
}

def visualize_result(image_path, predictions, save_path):
    img = Image.open(image_path).convert("RGB")
    draw = ImageDraw.Draw(img)
    try: font = ImageFont.truetype("malgun.ttf", 20)
    except: font = ImageFont.load_default()

    for res in predictions:
        v = res['vertices']
        label = res['label']
        conf = res['conf']
        x_coords = [p['x'] for p in v]; y_coords = [p['y'] for p in v]
        box = [min(x_coords), min(y_coords), max(x_coords), max(y_coords)]
        color = COLOR_MAP.get(label, (255, 255, 255))
        draw.rectangle(box, outline=color, width=5)
        tag = f"{label} ({conf:.1f}%)"
        tw, th = draw.textbbox((0, 0), tag, font=font)[2:]
        draw.rectangle([box[0], box[1]-th-5, box[0]+tw+5, box[1]], fill=color)
        draw.text((box[0]+2, box[1]-th-3), tag, fill=(255, 255, 255), font=font)
    
    img.save(save_path)
    print(f"[*] 시각화 완료: {save_path}")
    img.show()

def clova_to_model_format(clova_result):
    # 이미 리스트로 들어오는 PM님의 Clova 핸들러 구조 반영
    model_ocr_info = []
    for f in clova_result:
        if not f.get('text') or len(f.get('vertices', [])) < 4: continue
        model_ocr_info.append({
            "text": f['text'],
            "vertices": f['vertices'],
            "confidence": f.get('confidence', 0.0)
        })
    return model_ocr_info

def real_world_test(image_path, model_weight_path):
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    
    # 1. OCR 호출
    clova_res = call_clova_ocr(image_path, os.getenv("CLOVA_OCR_URL"), os.getenv("CLOVA_OCR_KEY"))
    ocr_data = clova_to_model_format(clova_res)

    # 2. 모델 로드 (11개 클래스 유지)
    model = BusinessCardClassifier(num_classes=11).to(device)
    model.load_state_dict(torch.load(model_weight_path, map_location=device))
    model.eval()

    # 3. 전처리 (정규화 포함)
    preprocessor = DataPreprocessor()
    img_tensor, spatial_tensor = preprocessor.process_for_model(image_path, ocr_data)
    
    # Half Precision 대응
    img_tensor = img_tensor.unsqueeze(0).to(device).half()
    spatial_tensor = spatial_tensor.unsqueeze(0).to(device).half()

    # 4. 추론
    with torch.no_grad():
        with torch.amp.autocast('cuda'):
            outputs = model(img_tensor, spatial_tensor)
            probs = torch.softmax(outputs, dim=2)
            conf, idxs = torch.max(probs, dim=2)

    # 5. 결과 리포트 및 시각화 데이터 구성
    print(f"\n📊 [최종 분석 리포트: {image_path}]")
    viz_data = []
    for i, idx in enumerate(idxs[0]):
        raw_id = idx.item()
        label = LABEL_MAP.get(raw_id, "기타")
        score = conf[0][i].item() * 100
        text = ocr_data[i]['text']
        
        print(f"ID {raw_id: >2} | {score: >5.1f}% | [{label: <6}] -> {text}")
        viz_data.append({"label": label, "conf": score, "vertices": ocr_data[i]['vertices']})

    # real_world_test 함수 하단 수정
    # 경로를 포함한 이름 대신 파일명만 떼어냅니다.
    base_name = os.path.basename(image_path) 
    visualize_result(image_path, viz_data, f"res_{base_name}")

if __name__ == "__main__":
    TRAIN_SAMPLE_IMAGE = "dataset/real_images/v4_0001.jpg" 
    
    if os.path.exists(TRAIN_SAMPLE_IMAGE):
        real_world_test(TRAIN_SAMPLE_IMAGE, "weights/business_card_final.pth")
    else:
        print(f"파일을 찾을 수 없습니다: {TRAIN_SAMPLE_IMAGE}")