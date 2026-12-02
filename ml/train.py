import os
import argparse
import json
import time
from pathlib import Path
import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from sklearn.metrics import f1_score, cohen_kappa_score, accuracy_score

from ml.dataset import load_aptos_splits, DEFAULT_DATASET_DIR
from ml.models.custom_cnn import CustomDRCNN
from ml.models.mobilenet import get_mobilenet_v3_small

def calculate_class_weights(train_dataset, num_classes=5):
    """Calculates inverse class frequencies to mitigate class imbalance."""
    labels = train_dataset.df['diagnosis'].values
    counts = np.bincount(labels, minlength=num_classes)
    total = len(labels)
    weights = total / (num_classes * np.maximum(counts, 1).astype(float))
    return torch.tensor(weights, dtype=torch.float32)

def train_epoch(model, dataloader, criterion, optimizer, device):
    model.train()
    running_loss = 0.0
    all_preds, all_targets = [], []

    for images, targets in dataloader:
        images = images.to(device)
        targets = targets.to(device)

        optimizer.zero_grad()
        outputs = model(images)
        loss = criterion(outputs, targets)
        loss.backward()
        optimizer.step()

        running_loss += loss.item() * images.size(0)
        preds = torch.argmax(outputs, dim=1).cpu().numpy()
        all_preds.extend(preds)
        all_targets.extend(targets.cpu().numpy())

    epoch_loss = running_loss / len(dataloader.dataset)
    epoch_acc = accuracy_score(all_targets, all_preds)
    epoch_f1 = f1_score(all_targets, all_preds, average='macro', zero_division=0)
    epoch_qwk = cohen_kappa_score(all_targets, all_preds, weights='quadratic')

    return epoch_loss, epoch_acc, epoch_f1, epoch_qwk

def evaluate(model, dataloader, criterion, device):
    model.eval()
    running_loss = 0.0
    all_preds, all_targets = [], []

    with torch.no_grad():
        for images, targets in dataloader:
            images = images.to(device)
            targets = targets.to(device)

            outputs = model(images)
            loss = criterion(outputs, targets)

            running_loss += loss.item() * images.size(0)
            preds = torch.argmax(outputs, dim=1).cpu().numpy()
            all_preds.extend(preds)
            all_targets.extend(targets.cpu().numpy())

    epoch_loss = running_loss / len(dataloader.dataset)
    epoch_acc = accuracy_score(all_targets, all_preds)
    epoch_f1 = f1_score(all_targets, all_preds, average='macro', zero_division=0)
    epoch_qwk = cohen_kappa_score(all_targets, all_preds, weights='quadratic')

    return epoch_loss, epoch_acc, epoch_f1, epoch_qwk, all_preds, all_targets

def main():
    parser = argparse.ArgumentParser(description="Train Diabetic Retinopathy Detection Model")
    parser.add_argument("--model", type=str, default="mobilenet", choices=["mobilenet", "custom_cnn"])
    parser.add_argument("--dataset_dir", type=str, default=str(DEFAULT_DATASET_DIR))
    parser.add_argument("--batch_size", type=int, default=16)
    parser.add_argument("--lr", type=float, default=0.0001)
    parser.add_argument("--epochs", type=int, default=25)
    parser.add_argument("--patience", type=int, default=5, help="Early stopping patience")
    parser.add_argument("--use_class_weights", action="store_true", help="Apply class-weighted CrossEntropyLoss")
    parser.add_argument("--output_dir", type=str, default="artifacts/models")
    args = parser.parse_args()

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"[INFO] Using device: {device}")

    # Load dataset splits
    print(f"[INFO] Loading datasets from: {args.dataset_dir}")
    train_ds, val_ds, test_ds = load_aptos_splits(Path(args.dataset_dir))
    print(f"[INFO] Train samples: {len(train_ds)}, Val: {len(val_ds)}, Test: {len(test_ds)}")

    train_loader = DataLoader(train_ds, batch_size=args.batch_size, shuffle=True, num_workers=0)
    val_loader = DataLoader(val_ds, batch_size=args.batch_size, shuffle=False, num_workers=0)

    # Initialize model
    if args.model == "mobilenet":
        model = get_mobilenet_v3_small(num_classes=5, pretrained=True)
    else:
        model = CustomDRCNN(num_classes=5)
    model.to(device)

    # Loss criterion
    if args.use_class_weights:
        weights = calculate_class_weights(train_ds).to(device)
        print(f"[INFO] Using class weights: {weights.tolist()}")
        criterion = nn.CrossEntropyLoss(weight=weights)
    else:
        criterion = nn.CrossEntropyLoss()

    optimizer = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=1e-4)

    output_path = Path(args.output_dir)
    output_path.mkdir(parents=True, exist_ok=True)
    best_checkpoint_path = output_path / f"best_{args.model}.pth"

    best_val_f1 = -1.0
    patience_counter = 0
    history = []

    print(f"[INFO] Starting training for {args.epochs} epochs...")
    for epoch in range(1, args.epochs + 1):
        t0 = time.time()
        train_loss, train_acc, train_f1, train_qwk = train_epoch(model, train_loader, criterion, optimizer, device)
        val_loss, val_acc, val_f1, val_qwk, _, _ = evaluate(model, val_loader, criterion, device)
        elapsed = time.time() - t0

        log_entry = {
            "epoch": epoch,
            "train_loss": round(train_loss, 4),
            "train_acc": round(train_acc, 4),
            "train_macro_f1": round(train_f1, 4),
            "train_qwk": round(train_qwk, 4),
            "val_loss": round(val_loss, 4),
            "val_acc": round(val_acc, 4),
            "val_macro_f1": round(val_f1, 4),
            "val_qwk": round(val_qwk, 4),
            "epoch_time_sec": round(elapsed, 2)
        }
        history.append(log_entry)
        print(f"Epoch {epoch:02d}/{args.epochs:02d} [{elapsed:.1f}s] - Train F1: {train_f1:.4f}, Val F1: {val_f1:.4f}, Val QWK: {val_qwk:.4f}, Val Loss: {val_loss:.4f}")

        # Checkpoint based on Validation Macro-F1
        if val_f1 > best_val_f1:
            best_val_f1 = val_f1
            patience_counter = 0
            torch.save({
                "epoch": epoch,
                "model_state_dict": model.state_dict(),
                "optimizer_state_dict": optimizer.state_dict(),
                "val_macro_f1": val_f1,
                "val_qwk": val_qwk,
                "val_accuracy": val_acc,
                "model_name": args.model
            }, best_checkpoint_path)
            print(f"  >>> Best model saved to {best_checkpoint_path} (Val F1: {best_val_f1:.4f})")
        else:
            patience_counter += 1
            if patience_counter >= args.patience:
                print(f"[INFO] Early stopping triggered at epoch {epoch}")
                break

    # Save training history JSON
    history_file = output_path / f"{args.model}_training_history.json"
    with open(history_file, "w") as f:
        json.dump(history, f, indent=2)
    print(f"[INFO] Training history written to {history_file}")

if __name__ == "__main__":
    main()

