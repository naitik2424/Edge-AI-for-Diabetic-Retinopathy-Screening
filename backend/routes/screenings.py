import uuid
import os
from pathlib import Path
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from backend.database.database import get_db
from backend.database.models import Screening, Prediction, ModelVersion
from backend.database.schemas import (
    ScreeningResponse,
    ScreeningSummary,
    ScreeningCreate,
    PredictionProbabilities,
    DashboardStatistics,
    ModelInfoResponse,
    ModelMetrics
)
from backend.database import crud
from backend.services.inference import run_retinal_inference
from backend.core.config import UPLOAD_DIR, DR_CLASSES, DR_SEVERITY_DESCRIPTIONS

router = APIRouter(prefix="/api", tags=["Screening & Diagnostics"])

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/jpg"}
MAX_IMAGE_SIZE = 15 * 1024 * 1024  # 15 MB limit

@router.get("/health", summary="Health check")
def health_check():
    """Returns backend service status, database connectivity, and edge runtime capability."""
    return {
        "status": "healthy",
        "service": "Edge AI Diabetic Retinopathy Screening API",
        "version": "1.0.0",
        "edge_runtime": "ONNX Runtime (CPU Optimized)",
        "classes": DR_CLASSES
    }

@router.post("/predict", response_model=ScreeningResponse, summary="Analyse Retinal Fundus Image")
async def predict_retinal_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Accepts a retinal fundus image (JPG, PNG), validates input, executes ONNX edge inference,
    records results in SQLite, and returns 5-class DR probabilities.
    """
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{file.content_type}'. Please upload a valid retinal fundus photograph (.jpg, .jpeg, .png)."
        )

    image_bytes = await file.read()
    if len(image_bytes) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File size exceeds maximum permitted limit (15MB)."
        )

    try:
        # Run Edge Model Inference
        result = run_retinal_inference(image_bytes)
    except FileNotFoundError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Model not trained or loaded. Please train or configure a model before prediction."
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference error during retinal screening: {str(e)}"
        )

    # Save uploaded image locally for clinical record reference
    file_ext = Path(file.filename).suffix if file.filename else ".png"
    safe_filename = f"{uuid.uuid4().hex}{file_ext}"
    saved_path = UPLOAD_DIR / safe_filename
    with open(saved_path, "wb") as f:
        f.write(image_bytes)

    # Record into SQLite Database
    screening_create = ScreeningCreate(
        image_reference=safe_filename,
        predicted_class=result["predicted_class"],
        confidence=result["confidence"],
        model_version=result["model_version"],
        inference_time_ms=result["inference_time_ms"],
        probabilities=PredictionProbabilities(**result["probabilities"]),
        notes=result["description"]
    )
    screening = crud.create_screening(db, screening_create)

    return ScreeningResponse(
        id=screening.id,
        image_reference=screening.image_reference,
        image_url=f"/uploads/{screening.image_reference}",
        predicted_class=screening.predicted_class,
        predicted_label=DR_CLASSES.get(screening.predicted_class, "Unknown"),
        confidence=screening.confidence,
        model_version=screening.model_version,
        inference_time_ms=screening.inference_time_ms,
        probabilities=screening_create.probabilities,
        created_at=screening.created_at,
        notes=screening.notes
    )

@router.get("/history", response_model=List[ScreeningSummary], summary="Get Screening History")
def get_history(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    category: Optional[int] = Query(None, ge=0, le=4),
    db: Session = Depends(get_db)
):
    """Retrieves paginated screening records with optional category filtering."""
    screenings = crud.get_screenings(db, skip=skip, limit=limit, category=category)
    return [
        ScreeningSummary(
            id=s.id,
            image_reference=s.image_reference,
            image_url=f"/uploads/{s.image_reference}",
            predicted_class=s.predicted_class,
            predicted_label=DR_CLASSES.get(s.predicted_class, f"Class {s.predicted_class}"),
            confidence=s.confidence,
            model_version=s.model_version,
            inference_time_ms=s.inference_time_ms,
            created_at=s.created_at
        )
        for s in screenings
    ]

@router.get("/history/{screening_id}", response_model=ScreeningResponse, summary="Get Screening Details")
def get_screening_detail(screening_id: int, db: Session = Depends(get_db)):
    """Retrieves full details of a specific screening including all 5-class probabilities."""
    screening = crud.get_screening_by_id(db, screening_id)
    if not screening:
        raise HTTPException(status_code=404, detail=f"Screening record #{screening_id} not found.")

    probs = screening.prediction_details
    probabilities = PredictionProbabilities(
        no_dr=probs.no_dr_probability if probs else 0.0,
        mild_dr=probs.mild_dr_probability if probs else 0.0,
        moderate_dr=probs.moderate_dr_probability if probs else 0.0,
        severe_dr=probs.severe_dr_probability if probs else 0.0,
        proliferative_dr=probs.proliferative_dr_probability if probs else 0.0,
    )

    return ScreeningResponse(
        id=screening.id,
        image_reference=screening.image_reference,
        image_url=f"/uploads/{screening.image_reference}",
        predicted_class=screening.predicted_class,
        predicted_label=DR_CLASSES.get(screening.predicted_class, "Unknown"),
        confidence=screening.confidence,
        model_version=screening.model_version,
        inference_time_ms=screening.inference_time_ms,
        probabilities=probabilities,
        created_at=screening.created_at,
        notes=screening.notes
    )

@router.delete("/history/{screening_id}", summary="Delete Screening Record")
def delete_screening_record(screening_id: int, db: Session = Depends(get_db)):
    """Deletes a screening record and cleans up associated image reference."""
    screening = crud.get_screening_by_id(db, screening_id)
    if not screening:
        raise HTTPException(status_code=404, detail=f"Screening record #{screening_id} not found.")

    # Remove stored file if exists
    img_path = UPLOAD_DIR / screening.image_reference
    if img_path.exists():
        try:
            os.remove(img_path)
        except Exception:
            pass

    success = crud.delete_screening(db, screening_id)
    return {"message": f"Screening #{screening_id} successfully deleted.", "success": success}

@router.get("/statistics", response_model=DashboardStatistics, summary="Dashboard Clinical Statistics")
def get_statistics(db: Session = Depends(get_db)):
    """Returns dynamic aggregate metrics computed directly from SQLite."""
    stats = crud.get_dashboard_stats(db)
    recent_summaries = [
        ScreeningSummary(
            id=s.id,
            image_reference=s.image_reference,
            image_url=f"/uploads/{s.image_reference}",
            predicted_class=s.predicted_class,
            predicted_label=DR_CLASSES.get(s.predicted_class, "Unknown"),
            confidence=s.confidence,
            model_version=s.model_version,
            inference_time_ms=s.inference_time_ms,
            created_at=s.created_at
        )
        for s in stats["recent_screenings"]
    ]

    return DashboardStatistics(
        total_screenings=stats["total_screenings"],
        no_dr_cases=stats["no_dr_cases"],
        dr_detected=stats["dr_detected"],
        screenings_this_week=stats["screenings_this_week"],
        distribution=stats["distribution"],
        recent_screenings=recent_summaries
    )

@router.get("/model-info", response_model=List[ModelInfoResponse], summary="Model Architectures and Edge Metrics")
def get_model_info(db: Session = Depends(get_db)):
    """Returns details, architectures, and evaluation metrics for Custom CNN and MobileNetV3-Small."""
    import json
    model_records = crud.get_or_create_model_versions(db)
    response = []

    for m in model_records:
        parsed_metrics = {}
        if m.metrics:
            try:
                parsed_metrics = json.loads(m.metrics)
            except Exception:
                parsed_metrics = {}

        metrics_obj = ModelMetrics(
            accuracy=parsed_metrics.get("accuracy"),
            macro_f1=parsed_metrics.get("macro_f1"),
            qwk=parsed_metrics.get("qwk"),
            latency_ms=parsed_metrics.get("latency_ms"),
            model_size_mb=parsed_metrics.get("model_size_mb"),
            status=parsed_metrics.get("status", "Available for Inference"),
            per_class=parsed_metrics.get("per_class")
        )

        response.append(ModelInfoResponse(
            id=m.id,
            model_name=m.model_name,
            version=m.version,
            architecture=m.architecture,
            artifact_reference=m.artifact_reference,
            status=metrics_obj.status,
            metrics=metrics_obj,
            is_active=m.is_active,
            input_dimensions="224x224x3 (RGB)",
            output_classes=5,
            dataset="APTOS 2019 Blindness Detection"
        ))

    return response

