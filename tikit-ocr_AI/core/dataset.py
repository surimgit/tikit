import os
import json
import torch
import numpy as np
import albumentations as A
from PIL import Image
from torch.utils.data import Dataset

class BusinessCardDataset(Dataset):
    def __init__(self, metadata, img_dir, preprocessor, is_train=True):
        self.metadata = metadata
        self.img_dir = img_dir
        self.preprocessor = preprocessor
        self.is_train = is_train

        # 라벨 매핑 (문자열이 들어올 경우를 대비한 보험)
        self.label_map = {
            "이름": 0, "휴대폰 번호": 1, "유선 번호": 2, "회사명": 3, "소속": 4,
            "직함/직책": 5, "주소": 6, "이메일": 7, "FAX 주소": 8, "웹 주소": 9, "기타": 10
        }

        self.aug = A.Compose([
            A.GaussNoise(p=0.2),
            A.RandomBrightnessContrast(p=0.2),
            A.Rotate(limit=5, p=0.5),
        ])

    def __len__(self):
        return len(self.metadata)

    def __getitem__(self, idx):
        item = self.metadata[idx]
        image_path = os.path.join(self.img_dir, item['image_name'])
        
        # 1. 이미지 로드
        try:
            image = Image.open(image_path).convert("RGB")
        except Exception as e:
            print(f"⚠️ 이미지 로드 실패: {image_path}")
            return None

        # 2. 증강 (학습 시에만)
        if self.is_train:
            image_np = np.array(image)
            augmented = self.aug(image=image_np)
            image = Image.fromarray(augmented['image'])

        img_tensor = self.preprocessor.img_transform(image)
        
        # 3. 공간 특징 및 라벨 추출
        spatial_features = []
        target_labels = []
        width, height = image.size 
        
        # ocr_info와 labels 리스트를 동시에 순회 (enumerate 사용)
        for i, field in enumerate(item.get('ocr_info', [])):
            v = field['vertices']
            
            # 좌표 정규화 (0~1)
            x_coords = [point['x'] / width for point in v]
            y_coords = [point['y'] / height for point in v]
            
            xmin, xmax, ymin, ymax = min(x_coords), max(x_coords), min(y_coords), max(y_coords)
            w, h = xmax - xmin, ymax - ymin
            cx, cy = xmin + (w / 2), ymin + (h / 2)
            ratio = w / (h + 1e-6)
            area = w * h 
            
            # 공간 특징: [CX, CY, W, H, Ratio, Area, Confidence]
            spatial_features.append([cx, cy, w, h, ratio, area, field.get('confidence', 1.0)])
            
            # [핵심 수정] labels 리스트에서 i번째 라벨을 가져옴
            if 'labels' in item and i < len(item['labels']):
                raw_label = item['labels'][i]
                # 라벨이 문자열이면 숫자로 변환, 숫자면 그대로 사용
                if isinstance(raw_label, str):
                    label_id = self.label_map.get(raw_label, 10)
                else:
                    label_id = int(raw_label)
                target_labels.append(label_id)
            else:
                target_labels.append(10) # 라벨 없으면 '기타' 처리

        # 4. 데이터가 없는 경우 방어
        if not spatial_features:
            return None

        # 5. 텐서 변환
        spatial_tensor = torch.tensor(spatial_features, dtype=torch.float32)
        target_tensor = torch.tensor(target_labels, dtype=torch.long)

        # [핵심 수정] 세 가지 텐서를 튜플로 반환
        return img_tensor, spatial_tensor, target_tensor