import json
import os
import sys

# 1. 라벨 메뉴판
LABEL_MENU = {
    '0': "이름", '1': "휴대폰 번호", '2': "유선 번호", '3': "회사명", '4': "소속",
    '5': "직함/직책", '6': "주소", '7': "이메일", '8': "FAX 주소", '9': "웹 주소", '10': "기타"
}

def terminal_labeling(json_path, output_path):
    # [체크 1] 파일이 존재하는가?
    if not os.path.exists(json_path):
        print(f"\n❌ 에러: '{json_path}' 파일이 없습니다!")
        print("💡 먼저 auto_labeling 스크립트를 돌려 파일을 생성해야 합니다.")
        return

    with open(json_path, 'r', encoding='utf-8') as f:
        try:
            data = json.load(f)
        except json.JSONDecodeError:
            print(f"\n❌ 에러: '{json_path}' 파일이 깨져있거나 비어있습니다.")
            return

    # [체크 2] 데이터가 들어있는가?
    if not data:
        print(f"\n❌ 에러: '{json_path}' 안에 라벨링할 데이터가 하나도 없습니다.")
        return

    print("\n" + "="*50)
    print(f"🚀 라벨러 가동! (대상: {len(data)}장의 명함)")
    print("="*50)
    
    for entry_idx, entry in enumerate(data):
        print(f"\n📂 [{entry_idx+1}/{len(data)}] 이미지: {entry['image_name']}")
        new_labels = []

        for box_idx, (info, current_label) in enumerate(zip(entry['ocr_info'], entry['labels'])):
            # 현재 텍스트를 아주 잘 보이게 출력
            print(f"\n   👉 텍스트: [ {info['text']} ]")
            print(f"      (현재 예측: {current_label})")
            
            prompt = "      번호(0~10) 입력 / 엔터=유지 / q=종료: "
            user_input = input(prompt).strip().lower()
            
            if user_input == 'q':
                print("\n[*] 작업을 중단하고 지금까지의 내용을 저장합니다.")
                save_data(data, output_path)
                sys.exit()
            
            if user_input in LABEL_MENU:
                final_label = LABEL_MENU[user_input]
                print(f"      ✅ {final_label}")
            else:
                final_label = current_label
                print(f"      ⏩ {final_label} 유지")
            
            new_labels.append(final_label)
        
        entry['labels'] = new_labels
        save_data(data, output_path) # 한 장 끝날 때마다 자동 저장

    print("\n" + "="*50)
    print(f"🎉 모든 라벨링 완료! 최종 저장: {output_path}")

def save_data(data, path):
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=4)

if __name__ == "__main__":
    # 경로가 정확한지 다시 한번 확인하세요!
    INPUT_FILE = 'dataset/labeling_work.json'
    OUTPUT_FILE = 'dataset/final_train_data.json'
    
    terminal_labeling(INPUT_FILE, OUTPUT_FILE)