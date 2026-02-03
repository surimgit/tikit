import requests
import uuid
import time
import json
import os

def call_clova_ocr(image_path, api_url, secret_key):
    """
    이미지를 Clova OCR에 전송하고 텍스트와 좌표 정보를 반환합니다.
    """
    # 1. 파일 확장자 확인
    extension = os.path.splitext(image_path)[1].replace('.', '').lower()
    if extension not in ['jpg', 'jpeg', 'png', 'pdf']:
        extension = 'jpg'

    # 2. JSON 메시지 구성
    request_json = {
        'images': [
            {
                'format': extension,
                'name': 'card_scan_test'
            }
        ],
        'requestId': str(uuid.uuid4()),
        'version': 'V2',
        'timestamp': int(round(time.time() * 1000))
    }

    # 3. 헤더 및 데이터 준비
    headers = {
        'X-OCR-SECRET': secret_key
    }
    
    # [핵심] payload는 'message'라는 키를 가진 딕셔너리로 준비합니다.
    payload = {'message': json.dumps(request_json)}

    try:
        with open(image_path, 'rb') as f:
            # [핵심] files는 실제 파일 객체만 담습니다.
            files = {'file': f}
            
            print(f"[*] API 호출 중... (대상 이미지: {image_path})")
            
            # data에는 message JSON을, files에는 이미지 파일을 보냅니다.
            response = requests.post(
                api_url, 
                headers=headers, 
                data=payload, 
                files=files
            )
            
            if response.status_code == 200:
                res_data = response.json()
                return parse_ocr_response(res_data)
            else:
                print(f"[Error] API Status Code: {response.status_code}")
                # 상세 메시지 분석을 위해 전체 응답 출력
                print(f"[Error Message] {response.text}")
                return None
                
    except FileNotFoundError:
        print(f"[!] 파일을 찾을 수 없습니다: {image_path}")
        return None
    except Exception as e:
        print(f"[!] 에러 발생: {e}")
        return None

def parse_ocr_response(res_data):
    parsed_fields = []
    images = res_data.get('images', [])
    if not images:
        return []

    fields = images[0].get('fields', [])
    for field in fields:
        item = {
            'text': field.get('inferText', ''),
            'confidence': field.get('inferConfidence', 0),
            'vertices': field.get('boundingPoly', {}).get('vertices', [])
        }
        parsed_fields.append(item)
    return parsed_fields