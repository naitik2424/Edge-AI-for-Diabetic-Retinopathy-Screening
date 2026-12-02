import os
from pathlib import Path

# Paths
ROOT_DIR = Path(__file__).resolve().parent.parent.parent
BACKEND_DIR = ROOT_DIR / "backend"
UPLOAD_DIR = BACKEND_DIR / "uploads"
ARTIFACTS_DIR = ROOT_DIR / "artifacts"
MODELS_DIR = ARTIFACTS_DIR / "models"
EVAL_DIR = ARTIFACTS_DIR / "evaluation"

# APTOS Dataset Path (configurable via environment variable or default)
DATASET_DIR = Path(os.getenv("APTOS_DATASET_DIR", str(ROOT_DIR / "APTOS dataset")))

# Database
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{BACKEND_DIR / 'dr_screening.db'}")

# Class definitions for Diabetic Retinopathy
DR_CLASSES = {
    0: "No DR",
    1: "Mild DR",
    2: "Moderate DR",
    3: "Severe DR",
    4: "Proliferative DR"
}

DR_SEVERITY_DESCRIPTIONS = {
    0: "No clinical signs of diabetic retinopathy. Normal retinal fundus.",
    1: "Microaneurysms only. Earliest stage of diabetic retinopathy.",
    2: "More than just microaneurysms, but less than severe NPDR (cotton wool spots, hard exudates).",
    3: "Severe non-proliferative retinopathy (any of: >20 intraretinal hemorrhages in 4 quadrants, venous beading in 2+ quadrants, prominent IRMA in 1+ quadrant). High risk of vision loss.",
    4: "Neovascularization or vitreous/preretinal hemorrhage. Critical stage requiring urgent ophthalmological intervention."
}

# Ensure folders exist
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
MODELS_DIR.mkdir(parents=True, exist_ok=True)
EVAL_DIR.mkdir(parents=True, exist_ok=True)

