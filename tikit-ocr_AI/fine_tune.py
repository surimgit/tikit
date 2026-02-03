import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from torch.nn.utils.rnn import pad_sequence
from core.model import BusinessCardClassifier 
from core.dataset import BusinessCardDataset
from core.preprocessor import DataPreprocessor
import json
import os
from tqdm import tqdm

# 1. 하이퍼파라미터 세팅
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
PRETRAINED_PATH = "weights/business_card_final.pth" 
TRAIN_JSON = "dataset/ft_train.json"            
VAL_JSON = "dataset/ft_val.json"                
IMG_DIR = "dataset/real_images"

# [고도화 반영] 학습률과 배치 사이즈 최적화
LEARNING_RATE = 1e-4  # 스케줄러가 있으므로 조금 높게 시작합니다.
BATCH_SIZE = 4        # 안정적인 그래디언트 계산을 위해 상향
EPOCHS = 100          # 충분한 학습 시간 확보
NUM_CLASSES = 11

# 2. 지능형 패딩 및 None 방어
def collate_fn(batch):
    batch = [item for item in batch if item is not None]
    if len(batch) == 0:
        return None
    
    imgs, spatials, targets = zip(*batch)
    imgs = torch.stack(imgs, 0)
    spatials_padded = pad_sequence(spatials, batch_first=True, padding_value=0.0)
    targets_padded = pad_sequence(targets, batch_first=True, padding_value=-1)
    return imgs, spatials_padded, targets_padded

def train():
    print(f"[*] 실전 고도화 파인튜닝 가동! 대상 장치: {DEVICE}")

    # 3. 데이터 로드 및 준비
    preprocessor = DataPreprocessor()
    
    with open(TRAIN_JSON, 'r', encoding='utf-8') as f:
        train_meta = json.load(f)
    with open(VAL_JSON, 'r', encoding='utf-8') as f:
        val_meta = json.load(f)

    train_ds = BusinessCardDataset(train_meta, IMG_DIR, preprocessor, is_train=True)
    val_ds = BusinessCardDataset(val_meta, IMG_DIR, preprocessor, is_train=False)

    train_loader = DataLoader(train_ds, batch_size=BATCH_SIZE, shuffle=True, collate_fn=collate_fn)
    val_loader = DataLoader(val_ds, batch_size=BATCH_SIZE, shuffle=False, collate_fn=collate_fn)

    # 4. 모델 로드 및 가중치 주입
    model = BusinessCardClassifier(num_classes=NUM_CLASSES).to(DEVICE)
    
    if os.path.exists(PRETRAINED_PATH):
        print(f"[*] 기존 지식(Weights) 이식 중: {PRETRAINED_PATH}")
        checkpoint = torch.load(PRETRAINED_PATH, map_location=DEVICE)
        try:
            model.load_state_dict(checkpoint, strict=True)
            print(f"✅ 가중치 구조가 100% 일치합니다.")
        except RuntimeError as e:
            print(f"❌ 구조 불일치 에러 발생! 상세내용: {e}")
            return
    else:
        print("⚠️ 기존 가중치 없이 처음부터 학습을 시작합니다.")

    # --- [추가] 5. 고도화된 손실 함수 및 최적화 설정 ---
    # 데이터가 적은 클래스(이름, 번호, 이메일)에 높은 가중치 부여, '기타'는 낮춤
    class_weights = torch.tensor([3.0, 3.0, 2.0, 1.0, 1.0, 2.0, 1.0, 3.0, 1.0, 1.0, 0.3]).to(DEVICE)
    criterion = nn.CrossEntropyLoss(weight=class_weights, ignore_index=-1)
    
    optimizer = optim.AdamW(model.parameters(), lr=LEARNING_RATE, weight_decay=0.01)
    
    # 정확도(val_acc)가 5회 정체되면 학습률을 절반(0.5)으로 감소시키는 스케줄러
    scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode='max', factor=0.5, patience=5)

    best_val_acc = 0.0

    # 6. 학습 루프
    for epoch in range(EPOCHS):
        model.train()
        train_loss = 0
        
        pbar = tqdm(train_loader, desc=f"Epoch {epoch+1}/{EPOCHS}")
        for batch in pbar:
            if batch is None: continue
                
            imgs, spatials, targets = batch
            imgs, spatials, targets = imgs.to(DEVICE), spatials.to(DEVICE), targets.to(DEVICE)
            
            optimizer.zero_grad()
            outputs = model(imgs, spatials)
            loss = criterion(outputs.view(-1, NUM_CLASSES), targets.view(-1))
            
            loss.backward()
            optimizer.step()
            
            train_loss += loss.item()
            # 현재 학습률 실시간 확인을 위해 postfix 추가
            curr_lr = optimizer.param_groups[0]['lr']
            pbar.set_postfix({'loss': f"{loss.item():.4f}", 'lr': f"{curr_lr:.2e}"})

        # 7. 검증 루프
        model.eval()
        correct, total = 0, 0
        with torch.no_grad():
            for batch in val_loader:
                if batch is None: continue
                imgs, spatials, targets = batch
                imgs, spatials, targets = imgs.to(DEVICE), spatials.to(DEVICE), targets.to(DEVICE)
                
                outputs = model(imgs, spatials)
                _, predicted = torch.max(outputs.data, 2)
                
                mask = targets != -1
                total += mask.sum().item()
                correct += ((predicted == targets) & mask).sum().item()

        if total > 0:
            val_acc = 100 * correct / total
            print(f"📊 [Epoch {epoch+1}] 검증 정확도: {val_acc:.2f}% (Best: {best_val_acc:.2f}%)")

            # --- [추가] 스케줄러 가동 ---
            scheduler.step(val_acc)

            if val_acc > best_val_acc:
                best_val_acc = val_acc
                os.makedirs("weights", exist_ok=True)
                save_path = "weights/business_card_final_pro.pth"
                torch.save(model.state_dict(), save_path)
                print(f"🌟 신기록 달성! 모델 저장 완료")
        else:
            print(f"⚠️ 검증 가능한 이미지가 없습니다.")

    print("\n" + "="*50)
    print(f"🎉 고도화 학습 종료! 최종 최고 정확도: {best_val_acc:.2f}%")
    print("="*50)

if __name__ == "__main__":
    train()