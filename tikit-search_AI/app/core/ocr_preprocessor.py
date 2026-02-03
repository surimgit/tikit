import torch
import torchvision.transforms as transforms
from PIL import Image

class DataPreprocessor:
    def __init__(self, img_size=(224, 224)):
        self.img_size = img_size
        # [전략] CNN 입력을 위한 표준 정규화 (ImageNet 기준)
        self.img_transform = transforms.Compose([
            transforms.Resize(self.img_size),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])

    def process_for_model(self, img: Image.Image, ocr_fields: list):
        """
        img: PIL Image object
        ocr_fields: List of dictionaries containing text, vertices, confidence
        """
        img = img.convert('RGB')
        width, height = img.size
        
        # 1. 시각 특징 전처리 (CNN용)
        img_tensor = self.img_transform(img)

        # 2. 공간 특징 추출 (MLP용 7개 지표)
        spatial_features = []
        for field in ocr_fields:
            vertices = field['vertices']
            
            # 좌표 정규화 (0~1 범위)
            x_coords = [v['x'] / width for v in vertices]
            y_coords = [v['y'] / height for v in vertices]
            
            xmin, xmax = min(x_coords), max(x_coords)
            ymin, ymax = min(y_coords), max(y_coords)
            
            # 기본 4개 특징 (CX, CY, W, H)
            w = max(1e-6, xmax - xmin) # 0이 되지 않도록 최소값 보장
            h = max(1e-6, ymax - ymin) # 0이 되지 않도록 최소값 보장
            
            cx = (xmin + xmax) / 2
            cy = (ymin + ymax) / 2
            
            # [수정] ratio가 너무 커지지 않도록 최대 20으로 제한 (Clipping)
            ratio = min(20.0, w / (h + 1e-8))
            area = w * h
            
            # 0~1 범위를 벗어나지 않도록 강제 제한 (Clipping)
            cx, cy, w, h = [max(0.0, min(1.0, v)) for v in [cx, cy, w, h]]

            # [최종] 7개 특징 패키징 (순서 엄수)
            # CX, CY, W, H, Ratio, Area, Confidence
            feature = [
                cx, cy, w, h, 
                ratio, 
                area,
                field.get('confidence', 1.0)
            ]
            spatial_features.append(feature)

        if not spatial_features:
             # 빈 경우 처리 (예외 방지용 더미 데이터)
            spatial_tensor = torch.zeros((1, 7), dtype=torch.float32)
        else:
            # 모델이 요구하는 [N, 7] 형태의 텐서로 변환
            spatial_tensor = torch.tensor(spatial_features, dtype=torch.float32)
        
        return img_tensor, spatial_tensor
