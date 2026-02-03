import json
import random
import os

def data_shaker(new_json_path, old_json_path, output_dir='dataset'):
    # 1. 파일 로드
    with open(new_json_path, 'r', encoding='utf-8') as f:
        new_data = json.load(f) # 160장
    with open(old_json_path, 'r', encoding='utf-8') as f:
        old_data = json.load(f) # 기존 데이터 (예: 1000장 이상)

    # 2. 새로운 실물 데이터 셔플 및 분할 (8:2)
    random.seed(42) # 결과 재현을 위해 시드 고정
    random.shuffle(new_data)
    
    split_idx = int(len(new_data) * 0.8)
    new_train = new_data[:split_idx] # 약 128장
    new_val = new_data[split_idx:]   # 약 32장

    # 3. 기존 데이터 믹스 (7:3 비율 맞추기)
    # 수식: 새 데이터(7) : 기존 데이터(3) = 128 : X -> X = 128 * 3 / 7
    old_sample_size = int(len(new_train) * 3 / 7)
    old_samples = random.sample(old_data, min(old_sample_size, len(old_data)))

    # 4. 최종 학습 세트 구성
    final_train = new_train + old_samples
    random.shuffle(final_train) # 골고루 섞기

    # 5. 결과 저장
    os.makedirs(output_dir, exist_ok=True)
    
    with open(f'{output_dir}/ft_train.json', 'w', encoding='utf-8') as f:
        json.dump(final_train, f, ensure_ascii=False, indent=4)
        
    with open(f'{output_dir}/ft_val.json', 'w', encoding='utf-8') as f:
        json.dump(new_val, f, ensure_ascii=False, indent=4)

    print("\n" + "="*50)
    print("✅ 데이터 셰이킹 완료!")
    print(f"   - 파인튜닝 학습용 (ft_train.json): {len(final_train)}장")
    print(f"     (실물: {len(new_train)}장 + 기존: {len(old_samples)}장)")
    print(f"   - 최종 검증용 (ft_val.json): {len(new_val)}장 (순수 실물)")
    print("="*50)

if __name__ == "__main__":
    # 파일 경로가 맞는지 확인하세요!
    data_shaker(
        new_json_path='dataset/final_train_data.json', # PM님이 라벨링한 파일
        old_json_path='dataset/train_data.json'        # 기존 88% 학습 시 쓴 파일
    )