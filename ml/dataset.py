import os
from pathlib import Path
from typing import Optional, Callable, Tuple
import pandas as pd
from PIL import Image
import torch
from torch.utils.data import Dataset
from torchvision import transforms

# Default path points to APTOS dataset in project root, configurable via env var
DEFAULT_DATASET_DIR = Path(os.getenv("APTOS_DATASET_DIR", Path(__file__).resolve().parent.parent / "APTOS dataset"))

# Standard ImageNet mean and std for transfer learning normalization
NORM_MEAN = [0.485, 0.456, 0.406]
NORM_STD = [0.229, 0.224, 0.225]

def get_transforms(is_train: bool = False, image_size: int = 224) -> transforms.Compose:
    """
    Returns data transforms for train or val/test.
    Train: RandomHorizontalFlip, RandomRotation(15), ColorJitter, Resize, ToTensor, Normalize
    Val/Test: Resize, ToTensor, Normalize (NO random augmentations!)
    """
    if is_train:
        return transforms.Compose([
            transforms.Resize((image_size, image_size)),
            transforms.RandomHorizontalFlip(p=0.5),
            transforms.RandomVerticalFlip(p=0.5),
            transforms.RandomRotation(degrees=15),
            transforms.ColorJitter(brightness=0.15, contrast=0.15, saturation=0.1),
            transforms.ToTensor(),
            transforms.Normalize(mean=NORM_MEAN, std=NORM_STD)
        ])
    else:
        return transforms.Compose([
            transforms.Resize((image_size, image_size)),
            transforms.ToTensor(),
            transforms.Normalize(mean=NORM_MEAN, std=NORM_STD)
        ])

class APTOSDataset(Dataset):
    """
    PyTorch Dataset for APTOS 2019 Blindness Detection Retinal Fundus Images.
    Safely locates images in both nested and flat folder layouts.
    """
    def __init__(
        self,
        csv_file: Path,
        image_dir: Path,
        transform: Optional[Callable] = None,
        is_test: bool = False
    ):
        self.df = pd.read_csv(csv_file)
        self.image_dir = Path(image_dir)
        self.transform = transform
        self.is_test = is_test

        # Verify image directory structure (handles nested subfolder if present)
        nested_dir = self.image_dir / self.image_dir.name
        if nested_dir.exists() and nested_dir.is_dir():
            self.actual_image_dir = nested_dir
        else:
            self.actual_image_dir = self.image_dir

    def __len__(self) -> int:
        return len(self.df)

    def __getitem__(self, idx: int) -> Tuple[torch.Tensor, int]:
        row = self.df.iloc[idx]
        image_id = str(row['id_code']).strip()

        # Find image file with common retinal formats
        image_path = None
        for ext in ['.png', '.jpg', '.jpeg', '.PNG', '.JPG', '.JPEG']:
            candidate = self.actual_image_dir / f"{image_id}{ext}"
            if candidate.exists():
                image_path = candidate
                break

        if image_path is None or not image_path.exists():
            raise FileNotFoundError(f"Retinal fundus image not found for id '{image_id}' in {self.actual_image_dir}")

        # Open and ensure 3-channel RGB fundus photograph
        with Image.open(image_path) as img:
            image = img.convert('RGB')

        if self.transform:
            image = self.transform(image)

        # Label
        label = int(row['diagnosis']) if 'diagnosis' in row else -1
        return image, label

def load_aptos_splits(dataset_dir: Optional[Path] = None, image_size: int = 224):
    """
    Helper to load train, val, and test datasets with proper transforms.
    """
    base_dir = Path(dataset_dir) if dataset_dir else DEFAULT_DATASET_DIR

    train_csv = base_dir / "train_1.csv"
    val_csv = base_dir / "valid.csv"
    test_csv = base_dir / "test.csv"

    train_img_dir = base_dir / "train_images"
    val_img_dir = base_dir / "val_images"
    test_img_dir = base_dir / "test_images"

    train_dataset = APTOSDataset(train_csv, train_img_dir, transform=get_transforms(is_train=True, image_size=image_size))
    val_dataset = APTOSDataset(val_csv, val_img_dir, transform=get_transforms(is_train=False, image_size=image_size))
    test_dataset = APTOSDataset(test_csv, test_img_dir, transform=get_transforms(is_train=False, image_size=image_size))

    return train_dataset, val_dataset, test_dataset

