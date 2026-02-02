import torch
import torch.nn as nn
import torch.nn.functional as F

class ResidualBlock(nn.Module):
    def __init__(self, in_channels, out_channels, stride=1):
        super(ResidualBlock, self).__init__()
        self.conv1 = nn.Conv2d(in_channels, out_channels, kernel_size=3, stride=stride, padding=1, bias=False)
        self.gn1 = nn.GroupNorm(min(4, out_channels), out_channels)
        self.conv2 = nn.Conv2d(out_channels, out_channels, kernel_size=3, stride=1, padding=1, bias=False)
        self.gn2 = nn.GroupNorm(min(4, out_channels), out_channels)
        
        self.shortcut = nn.Sequential()
        if stride != 1 or in_channels != out_channels:
            self.shortcut = nn.Sequential(
                nn.Conv2d(in_channels, out_channels, kernel_size=1, stride=stride, bias=False),
                nn.GroupNorm(min(4, out_channels), out_channels)
            )

    def forward(self, x):
        identity = self.shortcut(x)
        out = F.relu(self.gn1(self.conv1(x)))
        out = self.gn2(self.conv2(out))
        out += identity
        out = F.relu(out)
        return out

class BusinessCardClassifier(nn.Module):
    def __init__(self, num_classes=11):
        super(BusinessCardClassifier, self).__init__()
        
        self.initial_layer = nn.Sequential(
            nn.Conv2d(3, 16, kernel_size=3, stride=1, padding=1, bias=False),
            nn.GroupNorm(4, 16),
            nn.ReLU()
        )
        
        self.layer1 = ResidualBlock(16, 32, stride=2)
        self.layer2 = ResidualBlock(32, 64, stride=2)
        self.layer3 = ResidualBlock(64, 128, stride=2)
        self.layer4 = ResidualBlock(128, 256, stride=2)
        
        self.avg_pool = nn.AdaptiveAvgPool2d((1, 1))
        # [안전장치] 출력 범위를 제한하기 위해 LayerNorm 추가
        self.cnn_fc = nn.Sequential(
            nn.Linear(256, 256),
            nn.LayerNorm(256), 
            nn.ReLU()
        )
        
        self.spatial_mlp = nn.Sequential(
            nn.Linear(7, 64),
            nn.LayerNorm(64),
            nn.ReLU(),
            nn.Linear(64, 128),
            nn.LayerNorm(128),
            nn.ReLU(),
            nn.Linear(128, 256),
            nn.LayerNorm(256),
            nn.ReLU()
        )
        
        self.classifier = nn.Sequential(
            nn.Linear(512, 128),
            nn.LayerNorm(128),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(128, num_classes)
        )

        self.apply(self._init_weights)

    def _init_weights(self, m):
        if isinstance(m, (nn.Conv2d, nn.Linear)):
            nn.init.kaiming_normal_(m.weight, mode='fan_out', nonlinearity='relu')
        elif isinstance(m, (nn.GroupNorm, nn.LayerNorm)):
            nn.init.constant_(m.weight, 1)
            nn.init.constant_(m.bias, 0)

    def forward(self, img_tensor, spatial_tensor):
        x = self.initial_layer(img_tensor)
        x = self.layer1(x)
        x = self.layer2(x)
        x = self.layer3(x)
        x = self.layer4(x)
        
        visual_feat = torch.flatten(self.avg_pool(x), 1)
        visual_feat = self.cnn_fc(visual_feat) # [Batch, 256]
        
        spatial_feat = self.spatial_mlp(spatial_tensor) # [Batch, N, 256]
        
        # 특징 결합
        batch_size, num_boxes, _ = spatial_feat.shape
        visual_feat_expanded = visual_feat.unsqueeze(1).expand(-1, num_boxes, -1)
        combined_feat = torch.cat((visual_feat_expanded, spatial_feat), dim=2) # [Batch, N, 512]
        
        logits = self.classifier(combined_feat)
        
        # [수치 안정화 치트키] logits가 너무 커지지 않도록 강제 클리핑
        logits = torch.clamp(logits, min=-100, max=100)
        
        return logits