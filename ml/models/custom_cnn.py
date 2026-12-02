import torch
import torch.nn as nn
import torch.nn.functional as F

class CustomDRCNN(nn.Module):
    """
    Custom Convolutional Neural Network designed for Diabetic Retinopathy 5-class classification.
    Input: (B, 3, 224, 224)
    Output: (B, 5) raw logits
    """
    def __init__(self, num_classes: int = 5, dropout_rate: float = 0.4):
        super(CustomDRCNN, self).__init__()

        # Feature Extraction Block 1
        self.conv1 = nn.Conv2d(in_channels=3, out_channels=32, kernel_size=3, padding=1)
        self.bn1 = nn.BatchNorm2d(32)

        # Feature Extraction Block 2
        self.conv2 = nn.Conv2d(in_channels=32, out_channels=64, kernel_size=3, padding=1)
        self.bn2 = nn.BatchNorm2d(64)

        # Feature Extraction Block 3
        self.conv3 = nn.Conv2d(in_channels=64, out_channels=128, kernel_size=3, padding=1)
        self.bn3 = nn.BatchNorm2d(128)

        # Feature Extraction Block 4
        self.conv4 = nn.Conv2d(in_channels=128, out_channels=256, kernel_size=3, padding=1)
        self.bn4 = nn.BatchNorm2d(256)

        self.pool = nn.MaxPool2d(kernel_size=2, stride=2)
        self.adaptive_pool = nn.AdaptiveAvgPool2d((4, 4))

        # Classification Head
        self.classifier = nn.Sequential(
            nn.Linear(256 * 4 * 4, 512),
            nn.ReLU(inplace=True),
            nn.Dropout(p=dropout_rate),
            nn.Linear(512, 128),
            nn.ReLU(inplace=True),
            nn.Dropout(p=dropout_rate / 2),
            nn.Linear(128, num_classes)
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # Block 1: (3, 224, 224) -> (32, 112, 112)
        x = self.pool(F.relu(self.bn1(self.conv1(x))))

        # Block 2: (32, 112, 112) -> (64, 56, 56)
        x = self.pool(F.relu(self.bn2(self.conv2(x))))

        # Block 3: (64, 56, 56) -> (128, 28, 28)
        x = self.pool(F.relu(self.bn3(self.conv3(x))))

        # Block 4: (128, 28, 28) -> (256, 14, 14)
        x = self.pool(F.relu(self.bn4(self.conv4(x))))

        # Adaptive pool: -> (256, 4, 4)
        x = self.adaptive_pool(x)
        x = torch.flatten(x, 1)

        # Classifier logits: -> (num_classes)
        logits = self.classifier(x)
        return logits

