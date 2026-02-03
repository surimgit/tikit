import requests
import uuid
import time
import json
import os

def call_clova_ocr(file_bytes, image_format, api_url, secret_key):
    """
    이미지 바이트를 Clova OCR에 전송하고 텍스트와 좌표 정보를 반환합니다.
    """
    if not api_url or not secret_key:
        print("[!] Clova OCR 설정이 없습니다.")
        return None

    # 1. 확장자 처리
    extension = image_format.lower()
    if extension not in ['jpg', 'jpeg', 'png', 'pdf']:
        extension = 'jpg'

    # 2. JSON 메시지 구성
    request_json = {
        'images': [
            {
                'format': extension,
                'name': 'card_scan_request'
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
    
    payload = {'message': json.dumps(request_json)}
    files = {'file': file_bytes}

    try:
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
            print(f"[Error Message] {response.text}")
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
