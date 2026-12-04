# DR Screen — Edge AI for Diabetic Retinopathy Screening

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React%2018-61DAFB.svg)](https://react.dev/)
[![ONNX Runtime](https://img.shields.io/badge/Edge%20AI-ONNX%20Runtime-blue.svg)](https://onnxruntime.ai/)
[![PyTorch](https://img.shields.io/badge/ML-PyTorch%202.15-EE4C2C.svg)](https://pytorch.org/)

An offline-first, privacy-preserving deep learning screening platform that classifies color retinal fundus photographs into **five International Clinical Diabetic Retinopathy (ICDR) severity stages** directly on local CPU hardware via **ONNX Runtime**, with zero external cloud transmission.

**Institution:** School of Computer Science & Engineering, IILM University, Greater Noida (Session 2026–27)  
**Supervisor:** Ms. Jyoti Kataria (Assistant Professor)  
**Team:** Ritik Kumar (`2410030884`), Satyam Kumar (`2410030878`), Naitik Kumar (`2410030859`), Pushkar Kumar (`2410030818`)

---
## 🌐 Live Demo

**Try DR Screen:** https://edge-ai-for-diabetic-retinopathy-sc.vercel.app/

Explore the screening interface, prediction workflow, dashboard, screening history, and model information.

## 🩺 Five Retinal Severity Classes (ICDR Scale)

| Class ID | Severity Label | Clinical Description |
| :---: | :--- | :--- |
| **0** | **No DR** | No clinical signs of diabetic retinopathy. Normal retinal fundus. |
| **1** | **Mild DR** | Microaneurysms only. Earliest stage of diabetic retinopathy. |
| **2** | **Moderate DR** | More than microaneurysms, less than severe NPDR (cotton wool spots, hard exudates). |
| **3** | **Severe DR** | >20 intraretinal hemorrhages in 4 quadrants, venous beading in 2+ quadrants, or prominent IRMA. |
| **4** | **Proliferative DR** | Neovascularization or vitreous/preretinal hemorrhage requiring urgent ophthalmological care. |

---

## ⚡ Key Highlights

- **100% Local Offline Inference:** Runs entirely on local workstation CPUs via `onnxruntime` (`CPUExecutionProvider`, 4 intra-op threads, `ORT_ENABLE_ALL`).
- **Real-Time Edge Latency:** Pure ONNX CPU kernel inference averages **~1.3 ms** (MobileNetV3-Small) with end-to-end API latencies in the **2.5–23 ms** range.
- **Lightweight Model Footprint:** `MobileNetV3-Small` (~1.52M parameters, `6.09 MB` ONNX artifact) vs. `CustomDRCNN` (~2.55M parameters, `9.77 MB` ONNX artifact).
- **SQLite Audit Persistence:** Stores screening records, 5-class Softmax probabilities, inference latency, and model version metadata in `backend/dr_screening.db`.
- **Modern Medical UI:** Built with React 18, Vite 5, Tailwind CSS, Recharts, and Lucide React across 7 routes (`/`, `/dashboard`, `/screening/new`, `/screening/:id`, `/history`, `/models`, `/about`).

---

## 📁 Project Structure

```text
D:\Major project\
├── APTOS dataset\              # APTOS 2019 dataset (2,930 train / 366 val / 366 test = 3,662 images)
├── artifacts\
│   └── models\                 # Exported ONNX models (mobilenet_fp32/quantized, custom_cnn_fp32)
├── backend\                    # FastAPI microservice
│   ├── core\config.py          # Paths, DB URL, ICDR class labels & descriptions
│   ├── database\               # SQLAlchemy models (Screening, Prediction, ModelVersion), CRUD, schemas
│   ├── routes\screenings.py    # REST endpoints (/api/health, /predict, /history, /statistics, /model-info)
│   ├── services\inference.py   # Pillow preprocessing & cached ONNX Runtime session
│   ├── uploads\                # Local storage for uploaded fundus scans
│   ├── dr_screening.db         # Embedded SQLite database
│   ├── main.py                 # FastAPI app entrypoint & CORS/static mount
│   └── requirements.txt        # Backend Python dependencies
├── frontend\                   # React 18 + Vite + Tailwind CSS SPA
│   ├── src\components\         # Navbar, SeverityBadge, DisclaimerBanner
│   ├── src\pages\              # Landing, Dashboard, NewScreening, PredictionResult, History, ModelInfo, About
│   ├── src\services\api.js     # Axios REST API client (http://localhost:8000)
│   ├── package.json
│   └── vite.config.js          # Dev server configured on port 5173
├── ml\                         # PyTorch training, evaluation & ONNX export pipeline
│   ├── models\                 # CustomDRCNN & MobileNetV3-Small model definitions
│   ├── dataset.py              # APTOSDataset loader, ImageNet normalization & training augmentations
│   ├── train.py                # AdamW training loop with inverse class weights & early stopping
│   ├── evaluate.py             # Accuracy, Macro-F1, QWK & Confusion Matrix evaluation
│   ├── export_onnx.py          # PyTorch -> ONNX (opset 18) -> dynamic QUInt8 quantization & benchmark
│   └── requirements.txt        # ML training Python dependencies
├── run_project.bat             # One-click Windows Batch launcher
├── run_project.ps1             # One-click PowerShell launcher
├── .gitignore
└── README.md
```

---

## 🛠️ First-Time Setup

1. **Install Backend Dependencies:**
   ```powershell
   pip install -r backend/requirements.txt
   ```
2. **Install ML Training Dependencies (optional, for retraining/exporting):**
   ```powershell
   pip install -r ml/requirements.txt
   ```
3. **Install Frontend Dependencies:**
   ```powershell
   npm --prefix frontend install
   ```

---

## 🚀 Quick Start Guide

### Option A: One-Click Startup (Recommended)
Double-click `run_project.bat` in Windows Explorer, or run the PowerShell launcher from `D:\Major project`:
```powershell
.\run_project.ps1
```
This launches both the FastAPI backend (`http://127.0.0.1:8000`) and React frontend (`http://127.0.0.1:5173`) and opens your default browser.

### Option B: Manual Terminal Startup

#### Terminal 1 — FastAPI Backend:
```powershell
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```
- **API Health:** `http://127.0.0.1:8000/api/health`
- **Swagger UI:** `http://127.0.0.1:8000/docs`

#### Terminal 2 — React Frontend:
```powershell
npm --prefix frontend run dev
```
- **Web App:** `http://127.0.0.1:5173` (or `http://localhost:5173`)

---

## 🔌 Backend REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns backend health status, active runtime, and class mapping |
| `POST` | `/api/predict` | Accepts `.jpg`/`.jpeg`/`.png` (max 15 MB), runs ONNX inference, saves to SQLite |
| `GET` | `/api/history` | Lists paginated screening history with optional `?category=0..4` filter |
| `GET` | `/api/history/{screening_id}` | Returns full 5-class probability breakdown for a specific screening |
| `DELETE` | `/api/history/{screening_id}` | Deletes screening record and associated uploaded image file |
| `GET` | `/api/statistics` | Computes live SQLite counts (`total_screenings`, `no_dr_cases`, `dr_detected`, distribution) |
| `GET` | `/api/model-info` | Returns registered model versions, architectures, and reference metrics |

---

## 🧠 ML Training, Evaluation & ONNX Export

> **Note on Current Weights:** The exported ONNX files in `artifacts/models/` use the ImageNet-pretrained `MobileNetV3-Small` backbone with an un-fine-tuned 5-class linear classification head, which can produce near-uniform confidence scores (~20–30%) until full training is completed on GPU.

Run the full pipeline from `D:\Major project`:

1. **Train with Inverse Class Weighting:**
   ```powershell
   python -m ml.train --model mobilenet --epochs 25 --batch_size 16 --lr 0.0001 --patience 5 --use_class_weights
   ```
2. **Evaluate on the Independent Test Split (366 images):**
   ```powershell
   python -m ml.evaluate --model mobilenet --weights artifacts/models/best_mobilenet.pth
   ```
3. **Export to ONNX, Quantize & Benchmark:**
   ```powershell
   python -m ml.export_onnx --model mobilenet --weights artifacts/models/best_mobilenet.pth
   ```

---

## ⚠️ Medical Disclaimer

This software is an academic and educational research prototype developed on the APTOS 2019 dataset. It is **not** an FDA/CE-cleared diagnostic medical device. Model predictions and confidence scores must not replace clinical evaluation by a licensed ophthalmologist.
