import os
import json
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, random_split
from torch.optim.lr_scheduler import CosineAnnealingLR
from core.dataset import BusinessCardDataset
from core.model import BusinessCardClassifier
from core.preprocessor import DataPreprocessor
from tqdm import tqdm

# 1. 하이퍼파라미터 설정 (수치 안정성을 위해 보수적으로 설정)
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
EPOCHS = 30
BATCH_SIZE = 1 
BASE_LR = 1e-5       # 안정적인 학습을 위해 낮은 학습률 유지
WARMUP_EPOCHS = 3    # 예열 단계
NUM_CLASSES = 11

def train():
    print(f"[*] 장치 할당 완료: {DEVICE}")

    # 2. 데이터 준비
    preprocessor = DataPreprocessor()
    with open('dataset/train_data.json', 'r', encoding='utf-8') as f:
        full_data = json.load(f)
    
    train_size = int(0.9 * len(full_data))
    train_metadata = full_data[:train_size]
    val_metadata = full_data[train_size:]

    train_dataset = BusinessCardDataset(
        metadata=train_metadata, 
        img_dir='dataset/images', 
        preprocessor=preprocessor,
        is_train=True
    )
    
    val_dataset = BusinessCardDataset(
        metadata=val_metadata, 
        img_dir='dataset/images', 
        preprocessor=preprocessor,
        is_train=False
    )

    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False)

    # 3. 모델 초기화
    model = BusinessCardClassifier(num_classes=NUM_CLASSES).to(DEVICE)
    
    # 4. 손실 함수 및 최적화 도구
    criterion = nn.CrossEntropyLoss() 
    optimizer = optim.AdamW(model.parameters(), lr=BASE_LR, weight_decay=0.01)

    # 5. 스케줄러: Cosine Annealing
    scheduler = CosineAnnealingLR(optimizer, T_max=(EPOCHS - WARMUP_EPOCHS))

    print(f"\n[시작] {EPOCHS} 에폭 학습을 시작합니다. (Warmup: {WARMUP_EPOCHS} 에폭)")
    scaler = torch.cuda.amp.GradScaler()

    for epoch in range(EPOCHS):
        model.train()
        running_loss = 0.0
        
        # Warmup: 초기 학습률 조정
        if epoch < WARMUP_EPOCHS:
            lr = BASE_LR * (epoch + 1) / WARMUP_EPOCHS
            for param_group in optimizer.param_groups:
                param_group['lr'] = lr
        
        pbar = tqdm(train_loader, desc=f"Epoch {epoch+1}/{EPOCHS}")
        for imgs, spatials, targets in pbar:
            # 장치 이동
            imgs, spatials, targets = imgs.to(DEVICE), spatials.to(DEVICE), targets.to(DEVICE)

            # [핵심 방어] 데이터에 NaN이 있는지 체크하여 오염 방지
            if torch.isnan(imgs).any() or torch.isnan(spatials).any():
                print(f"\n[경고] 배치 제외: 입력 데이터에서 NaN 발견!")
                continue

            optimizer.zero_grad()
            with torch.cuda.amp.autocast():
                outputs = model(imgs, spatials)
                loss = criterion(outputs.view(-1, NUM_CLASSES), targets.view(-1))

            # Loss 자체가 NaN인 경우 (모델 붕괴 징후) 건너뛰기
            if torch.isnan(loss):
                print(f"\n[위험] 배치 제외: Loss값이 NaN입니다!")
                continue

            scaler.scale(loss).backward()

            # [안전장치] 기울기 폭주 방지 (Gradient Clipping)
            scaler.unscale_(optimizer)
            torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)

            scaler.step(optimizer)
            scaler.update()

            running_loss += loss.item()
            pbar.set_postfix({'loss': f"{loss.item():.4f}"})

        avg_train_loss = running_loss / len(train_loader)

        # 검증 루프 (Validation)
        model.eval()
        val_loss, correct, total = 0.0, 0, 0
        with torch.no_grad():
            for imgs, spatials, targets in val_loader:
                imgs, spatials, targets = imgs.to(DEVICE), spatials.to(DEVICE), targets.to(DEVICE)
                
                # 검증 데이터 NaN 체크
                if torch.isnan(imgs).any() or torch.isnan(spatials).any(): continue
                
                outputs = model(imgs, spatials)
                loss = criterion(outputs.view(-1, NUM_CLASSES), targets.view(-1))
                val_loss += loss.item()
                
                _, predicted = torch.max(outputs.data, 2)
                total += targets.size(1)
                correct += (predicted == targets).sum().item()

        avg_val_loss = val_loss / len(val_loader)
        accuracy = 100 * correct / (total + 1e-6)
        
        if epoch >= WARMUP_EPOCHS:
            scheduler.step()

        print(f"-> Train Loss: {avg_train_loss:.4f} | Val Loss: {avg_val_loss:.4f} | Val Acc: {accuracy:.2f}% | LR: {optimizer.param_groups[0]['lr']:.6f}")

        # Best 모델 저장 로직
        if (epoch + 1) % 5 == 0:
            os.makedirs("weights", exist_ok=True)
            torch.save(model.state_dict(), f"weights/custom_model_epoch_{epoch+1}.pth")

    # 최종 모델 저장
    os.makedirs("weights", exist_ok=True)
    torch.save(model.state_dict(), "weights/business_card_final.pth")
    print("\n[완료] 학습 종료 및 최종 모델 저장 완료!")

if __name__ == "__main__":
    train()