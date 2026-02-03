import os
from dotenv import load_dotenv # .env 파일 로드를 위한 라이브러리 추가
from utils.clova_handler import call_clova_ocr
from core.preprocessor import DataPreprocessor

# .env 파일에 정의된 환경 변수를 로드합니다.
load_dotenv()

def main():
    # 1. 설정 정보 (.env 파일에서 변수명에 맞춰 읽어옵니다)
    # os.getenv는 해당 변수가 없으면 None을 반환합니다.
    API_URL = os.getenv("CLOVA_OCR_URL")
    SECRET_KEY = os.getenv("CLOVA_OCR_KEY")
    IMAGE_PATH = "01.jpg" # 테스트용 이미지 경로

    # 환경 변수가 정상적으로 로드되었는지 확인 (보안을 위해 키 전체를 출력하지는 않습니다)
    if not API_URL or not SECRET_KEY:
        print("[!] .env 파일에서 API 설정 정보를 찾을 수 없습니다.")
        print("CLOVA_OCR_URL와 CLOVA_OCR_KEY가 제대로 설정되었는지 확인해주세요.")
        return

    print(f"[*] '{IMAGE_PATH}' 분석을 시작합니다...")

    # 2. STEP 1: 클로바 OCR 호출 (Raw 데이터 획득)
    # 이미지에서 텍스트와 좌표 정보를 따옵니다.
    ocr_fields = call_clova_ocr(IMAGE_PATH, API_URL, SECRET_KEY)

    if not ocr_fields:
        print("[!] OCR 결과가 없습니다. 처리를 중단합니다.")
        return

    print(f"[+] OCR 추출 완료: {len(ocr_fields)}개의 텍스트 항목을 찾았습니다.")

    # 3. STEP 2: 데이터 전처리 (텐서 변환)
    # 이미지 크기를 맞추고, 좌표를 0~1 사이로 정규화합니다.
    preprocessor = DataPreprocessor(img_size=(224, 224))
    img_tensor, spatial_tensor = preprocessor.process_for_model(IMAGE_PATH, ocr_fields)

    # 4. 결과 확인 (모델에 들어가기 직전의 데이터 형태)
    print("\n" + "="*30)
    print("[결과 보고서]")
    print(f"- CNN용 이미지 텐서 크기: {img_tensor.shape}") 
    print(f"- MLP용 좌표 텐서 크기: {spatial_tensor.shape}")
    print(f"- 첫 번째 항목 샘플 [중심X, 중심Y, W, H, Conf]:\n  {spatial_tensor[0]}")
    print("="*30)
    
    # 이제 이 텐서들을 모델에 넣기만 하면 됩니다!
    # prediction = model(img_tensor.unsqueeze(0), spatial_tensor.unsqueeze(0))

if __name__ == "__main__":
    main()