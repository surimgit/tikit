import os
from dotenv import load_dotenv
import torch
from utils.clova_handler import call_clova_ocr
from core.preprocessor import DataPreprocessor
from core.model import BusinessCardHybridModel

# .env 파일에 정의된 환경 변수를 로드합니다.
load_dotenv()

def test_inference():
    # 1. 초기 설정
    API_URL = os.getenv("CLOVA_OCR_URL")
    SECRET_KEY = os.getenv("CLOVA_OCR_KEY")
    IMAGE_PATH = "01.jpg" # 테스트용 이미지 경로
    MODEL_PATH = "weights/business_card_model.pth" # 나중에 저장할 모델 파일 경로

    # [디버깅] 환경변수가 잘 로드되었는지 확인
    if not API_URL or not SECRET_KEY:
        print("[!] 에러: .env 파일에서 API_URL 또는 SECRET_KEY를 읽어오지 못했습니다.")
        print(f"로드된 URL: {API_URL}, KEY: {'***' if SECRET_KEY else None}")
        return

    # 2. 모델 로드 (현재는 학습 전이므로 초기화된 가중치 사용)
    num_classes = 7 # 이름, 전화번호, 이메일, 회사, 직함, 주소, 기타
    model = BusinessCardHybridModel(num_classes=num_classes)
    model.eval() # 추론 모드로 전환
    
    print("[1] 모델 로드 완료")

    # 3. 데이터 획득 (OCR API 호출)
    print(f"[*] 클로바 OCR 호출 중... (대상 이미지: {IMAGE_PATH})")
    ocr_fields = call_clova_ocr(IMAGE_PATH, API_URL, SECRET_KEY)
    
    if not ocr_fields: 
        print("[!] 에러: OCR 결과가 비어있습니다. API 설정이나 이미지 경로를 확인하세요.")
        return
        
    print(f"[2] OCR 호출 성공 (항목 수: {len(ocr_fields)})")
    
    # 4. 데이터 전처리
    preprocessor = DataPreprocessor()
    img_tensor, spatial_tensor = preprocessor.process_for_model(IMAGE_PATH, ocr_fields)
    
    # 모델 입력 규격에 맞게 차원 추가 (Batch 사이즈 1 추가)
    # img_tensor: [1, 3, 224, 224] / spatial_tensor: [1, N, 5]
    img_input = img_tensor.unsqueeze(0)
    spatial_input = spatial_tensor.unsqueeze(0)
    print(f"[3] 전처리 완료 (이미지 텐서: {img_input.shape})")

    # 5. 모델 추론 실행 (이 부분 바로 아래에 넣으세요)
    with torch.no_grad():
        output = model(img_input, spatial_input) 
    
    print(f"[4] 모델 추론 완료 (결과 텐서: {output.shape})")

    # 6. [수정됨] 결과 확인 및 디버깅 (Softmax 확률 및 확신도 출력)
    print("\n" + "="*50)
    print(f"{'텍스트 내용':<20} | {'예측 속성':<10} | {'번호':<4} | {'확신도'}")
    print("-"*50)

    class_map = {0: "이름", 1: "전화번호", 2: "이메일", 3: "회사", 4: "직함", 5: "주소", 6: "기타"}

    # 7개의 클래스에 대한 확률 분포로 변환
    probs = torch.softmax(output, dim=-1) 
    # 가장 높은 확률값(best_probs)과 해당 인덱스(indices) 추출
    best_probs, indices = torch.max(probs, dim=-1) 

    for i, field in enumerate(ocr_fields):
        idx = indices[0][i].item()       # 모델이 선택한 클래스 번호
        prob = best_probs[0][i].item()   # 그 예측의 확신도 (0~1)
        text = field['text']
        label = class_map[idx]
        
        # 가독성을 위해 출력 형식 정리
        print(f"{text:<20} | {label:<10} | {idx:<4} | {prob:.2f}")

    print("="*50)

if __name__ == "__main__":
    test_inference()