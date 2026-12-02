import os
import argparse
import json
import time
from pathlib import Path
import numpy as np
import torch
from torch.utils.data import DataLoader
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, f1_score, cohen_kappa_score

from ml.dataset import load_aptos_splits, DEFAULT_DATASET_DIR
from ml.models.custom_cnn import CustomDRCNN
from ml.models.mobilenet import get_mobilenet_v3_small

DR_CLASS_NAMES = ["No DR", "Mild DR", "Moderate DR", "Severe DR", "Proliferative DR"]

def evaluate_model(model, dataloader, device):
    model.eval()
    all_preds = []
    all_targets = []
    latencies = []

    with torch.no_grad():
        for images, targets in dataloader:
            images = images.to(device)

            start = time.perf_counter()
            outputs = model(images)
            if device.type == "cuda":
                torch.cuda.synchronize()
            end = time.perf_counter()

            latencies.append((end - start) * 1000 / images.size(0))  # latency per sample in ms
            preds = torch.argmax(outputs, dim=1).cpu().numpy()
            all_preds.extend(preds)
            all_targets.extend(targets.numpy())

    y_true = np.array(all_targets)
    y_pred = np.array(all_preds)

    acc = accuracy_score(y_true, y_pred)
    macro_f1 = f1_score(y_true, y_pred, average="macro", zero_division=0)
    qwk = cohen_kappa_score(y_true, y_pred, weights="quadratic")
    cm = confusion_matrix(y_true, y_pred, labels=[0, 1, 2, 3, 4]).tolist()
    report = classification_report(y_true, y_pred, target_names=DR_CLASS_NAMES, output_dict=True, zero_division=0)
    avg_latency = float(np.mean(latencies))

    return {
        "accuracy": round(float(acc), 4),
        "macro_f1": round(float(macro_f1), 4),
        "qwk": round(float(qwk), 4),
        "avg_latency_ms": round(avg_latency, 2),
        "confusion_matrix": cm,
        "classification_report": report
    }

def main():
    parser = argparse.ArgumentParser(description="Evaluate Trained DR Model")
    parser.add_argument("--model", type=str, default="mobilenet", choices=["mobilenet", "custom_cnn"])
    parser.add_argument("--weights", type=str, required=True, help="Path to checkpoint .pth")
    parser.add_argument("--dataset_dir", type=str, default=str(DEFAULT_DATASET_DIR))
    parser.add_argument("--batch_size", type=int, default=16)
    parser.add_argument("--output_file", type=str, default="artifacts/evaluation/eval_results.json")
    args = parser.parse_args()

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"[INFO] Evaluating on device: {device}")

    # Load test split
    _, _, test_ds = load_aptos_splits(Path(args.dataset_dir))
    test_loader = DataLoader(test_ds, batch_size=args.batch_size, shuffle=False)

    # Load model
    if args.model == "mobilenet":
        model = get_mobilenet_v3_small(num_classes=5, pretrained=False)
    else:
        model = CustomDRCNN(num_classes=5)

    checkpoint = torch.load(args.weights, map_location=device)
    if "model_state_dict" in checkpoint:
        model.load_state_dict(checkpoint["model_state_dict"])
    else:
        model.load_state_dict(checkpoint)

    model.to(device)

    # Model file size
    weights_path = Path(args.weights)
    file_size_mb = round(weights_path.stat().st_size / (1024 * 1024), 2)

    results = evaluate_model(model, test_loader, device)
    results["model_name"] = args.model
    results["model_size_mb"] = file_size_mb
    results["evaluated_samples"] = len(test_ds)

    print("\n========== EVALUATION REPORT ==========")
    print(f"Model: {args.model}")
    print(f"Accuracy: {results['accuracy']}")
    print(f"Macro-F1: {results['macro_f1']}")
    print(f"QWK (Quadratic Weighted Kappa): {results['qwk']}")
    print(f"Avg Latency per sample: {results['avg_latency_ms']} ms")
    print(f"Model Size: {file_size_mb} MB")
    print("=======================================\n")

    out_path = Path(args.output_file)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "w") as f:
        json.dump(results, f, indent=2)
    print(f"[INFO] Results saved to {out_path}")

if __name__ == "__main__":
    main()

