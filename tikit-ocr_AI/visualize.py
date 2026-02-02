import torch
from PIL import Image, ImageDraw, ImageFont
import os
from core.model import BusinessCardClassifier
from core.preprocessor import DataPreprocessor
from utils.clova_handler import call_clova_ocr # 기존 핸들러 활용

# 1. 시각화 설정 (항목별 색상 지정)
COLOR_MAP = {
    "이름": (255, 0, 0),        # 빨강
    "휴대폰 번호": (0, 255, 0),  # 초록
    "유선 번호": (0, 0, 255),    # 파랑
    "회사명": (255, 165, 0),    # 오렌지
    "소속": (128, 0, 128),      # 보라
    "직함/직책": (0, 255, 255),  # 하늘
    "주소": (255, 20, 147),     # 핑크
    "이메일": (255, 255, 0),    # 노랑
    "기타": (200, 200, 200)     # 회색
}

def visualize_result(image_path, predictions, save_path="result.jpg"):
    """
    image_path: 원본 이미지 경로
    predictions: [{ "text": "...", "label": "...", "confidence": 0.98, "vertices": [...] }, ...]
    """
    img = Image.open(image_path).convert("RGB")
    draw = ImageDraw.Draw(img)
    
    # 한글 폰트 설정 (윈도우 기본 폰트 경로 예시)
    try:
        font = ImageFont.truetype("malgun.ttf", 20) # 맑은 고딕
        small_font = ImageFont.truetype("malgun.ttf", 14)
    except:
        font = ImageFont.load_default()
        print("[경고] 한글 폰트를 찾을 수 없어 기본 폰트로 대체합니다.")

    for res in predictions:
        label = res['label']
        text = res['text']
        conf = res['confidence']
        v = res['vertices'] # [{x,y}, {x,y}, {x,y}, {x,y}]
        
        # 1. 박스 좌표 추출
        x_coords = [p['x'] for p in v]
        y_coords = [p['y'] for p in v]
        box = [min(x_coords), min(y_coords), max(x_coords), max(y_coords)]
        
        # 2. 색상 선택
        color = COLOR_MAP.get(label, (255, 255, 255))
        
        # 3. 박스 그리기
        draw.rectangle(box, outline=color, width=3)
        
        # 4. 태그 텍스트 준비 (예: [이름] 98%)
        tag_text = f"[{label}] {int(conf*100)}%"
        
        # 5. 텍스트 배경 및 글자 그리기
        tw, th = draw.textbbox((0, 0), tag_text, font=small_font)[2:]
        draw.rectangle([box[0], box[1] - th - 5, box[0] + tw + 5, box[1]], fill=color)
        draw.text((box[0] + 2, box[1] - th - 3), tag_text, fill=(255, 255, 255), font=small_font)

    img.save(save_path)
    print(f"[*] 시각화 완료: {save_path}")
    img.show() # 결과창 바로 띄우기

# --- 기존 real_world_test 로직에 시각화 함수를 연결하면 됩니다 ---