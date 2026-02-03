import re

class DataCleaner:
    @staticmethod
    def clean(label, text):
        if not text: return ""
        
        # 공통 노이즈 제거 (특수기호, 디자인 요소, 양끝 공백)
        clean_text = re.sub(r'[●■◆▶▶○◎□·|/:;]', '', text).strip()
        
        # 1. 연락처 정제 (휴대폰, 유선번호, FAX)
        if label in ["mobile", "tel", "fax"]:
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
        elif label == "email":
            email_match = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', clean_text)
            return email_match.group().lower() if email_match else clean_text.lower()

        # 3. 웹 주소 정제 (소문자화 및 불필요 접두어 제거)
        elif label == "website":
            web_text = re.sub(r'(?i)(web|url|홈페이지|homepage)', '', clean_text)
            return web_text.strip().lower()

        # 4. 이름 정제 (한국인 이름 공백 제거)
        elif label == "name":
            name_text = clean_text.replace(" ", "")
            return name_text if re.match(r'^[가-힣]{2,4}$', name_text) else clean_text
        
        # 5. 주소 정제 (불필요한 공백 중복 제거)
        elif label == "address":
            return ' '.join(clean_text.split())

        return clean_text

def heuristic_refiner(raw_id, text, score):
    """
    딥러닝 모델이 놓친 명확한 규칙들을 후처리로 잡아내는 함수
    LABEL_MAP 참조:
    0:company, 1:name, 2:position, 3:mobile, 4:tel, 5:email
    6:website, 7:address, 8:department, 9:etc
    """
    text_clean = text.replace(' ', '').replace('.', '').replace('-', '')
    text_upper = text.upper()
    
    # [Mobile] 010, 011 등으로 시작하거나 MOBILE 키워드 포함
    if re.search(r'01[016789]\d{7,8}', text_clean) or 'MOBILE' in text_upper:
        return "mobile", 3
    
    # [Email] @ 포함
    if '@' in text:
        return "email", 5
        
    # [Position] 직함 키워드
    job_titles = ['책임', '수석', '선임', '전임', '주임', '대리', '과장', '팀장', '부장', '이사', '대표', 'CEO', 'CTO', 'PRESIDENT']
    if any(title == text_clean for title in job_titles) or any(title in text for title in ['연구원', '매니저']):
        return "position", 2
        
    # [Company] 영문 회사 접미사
    company_keywords = ['HYUNDAI', 'AUTOEVER', '현대', '주식회사', 'LTD', 'CORP', 'MOTOR', 'GROUP', 'INC', 'CO.', 'COMPANY']
    if any(k in text_upper for k in company_keywords):
        if len(text_clean) > 4: 
            return "company", 0
            
    # [Address] 주소 키워드
    addr_keywords = ['시 ', '구 ', '로 ', '길 ', '동 ', '번지', '번길', '빌딩', '타워', '층', '호']
    if any(k in text for k in addr_keywords):
        return "address", 7
        
    # --- [추가 교정 - 오분류 수정] ---
    
    # [Error Correction] 이름이 이메일(5)로 잘못 분류된 경우 (홍길동 -> email(X))
    if raw_id == 5 and '@' not in text:
         # 2~5글자 한글이면 유력
        if re.match(r'^[가-힣]{2,5}$', text.replace(' ', '')):
            return "name", 1
            
    # [Error Correction] 주소 파편이 웹주소(6)나 기타(9,10)로 분류된 경우
    # '디지털로', '178' 같은 건 주소일 확률이 높음 (숫자만 있거나, '로'로 끝남)
    if raw_id in [6, 9, 10]:
        t = text.strip()
        # '로'나 '길'로 끊기는 경우
        if t.endswith('로') or t.endswith('길') or t.endswith('구') or t.endswith('동'):
             return "address", 7
        # 순수 숫자인데 길이가 짧으면 번지수일 가능성 (앞선 라벨이 주소라면 합쳐야 함 - 이건 merge 단계에서 처리)
        
    return None, raw_id

def merge_address_fragments(results: list) -> list:
    """
    [Post-Process] 흩어진 주소(address) 조각들을 하나로 합칩니다.
    results: List of OCRResultItem objects
    """
    # 1. 주소와 비주소 분리
    addresses = []
    others = []
    
    for item in results:
        if item.label == 'address':
            addresses.append(item)
        else:
            others.append(item)
            
    if not addresses:
        return results # 변경 없음

    # 2. 주소 하나로 합치기 (단순 공백 연결)
    # 실제로는 좌표(Y축) 순서대로 정렬해야 하지만, OCR 결과가 이미 상단->하단 순서이므로 그대로 합침
    full_address_text = " ".join([item.text for item in addresses])
    
    # 평균 confidence 계산
    avg_conf = sum([item.confidence for item in addresses]) / len(addresses)
    
    # 3. 합쳐진 주소 아이템 생성
    # from app.schemas.ocr import OCRResultItem (여기선 임포트 불가하니 딕셔너리나 객체 조작 주의)
    # 호출하는 쪽에서 객체 구조를 알므로 값만 넘기는게 낫지만, 여기선 구조 유지를 위해 첫번째 아이템 복제 사용
    merged_address = addresses[0].copy() # Pydantic model copy
    merged_address.text = full_address_text
    merged_address.confidence = avg_conf
    
    # 4. 결과 반환 (주소는 하나로 퉁치고 나머지는 그대로)
    return others + [merged_address]

