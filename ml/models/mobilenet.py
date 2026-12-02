import torch
import torch.nn as nn
from torchvision.models import mobilenet_v3_small, MobileNet_V3_Small_Weights

def get_mobilenet_v3_small(num_classes: int = 5, pretrained: bool = True, freeze_features: bool = False):
    """
    Constructs MobileNetV3-Small architecture for 5-class Diabetic Retinopathy classification.
    Supports transfer learning with pretrained ImageNet weights.
    """
    if pretrained:
        weights = MobileNet_V3_Small_Weights.DEFAULT
        model = mobilenet_v3_small(weights=weights)
    else:
        model = mobilenet_v3_small(weights=None)

    # Freeze feature extractor layers if requested
    if freeze_features:
        for param in model.features.parameters():
            param.requires_grad = False

    # MobileNetV3 classifier head structure:
    # Linear(1024, 1024), Hardswish(), Dropout(p=0.2), Linear(1024, 1000)
    in_features = model.classifier[3].in_features
    model.classifier[3] = nn.Linear(in_features, num_classes)

    return model

