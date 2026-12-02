import json
from datetime import datetime, timedelta
from typing import List, Optional, Dict
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from backend.database.models import Screening, Prediction, ModelVersion
from backend.database.schemas import ScreeningCreate, PredictionProbabilities
from backend.core.config import DR_CLASSES

def create_screening(db: Session, screening_data: ScreeningCreate) -> Screening:
    db_screening = Screening(
        image_reference=screening_data.image_reference,
        predicted_class=screening_data.predicted_class,
        confidence=screening_data.confidence,
        model_version=screening_data.model_version,
        inference_time_ms=screening_data.inference_time_ms,
        notes=screening_data.notes,
        created_at=datetime.utcnow()
    )
    db.add(db_screening)
    db.flush()

    db_prediction = Prediction(
        screening_id=db_screening.id,
        no_dr_probability=screening_data.probabilities.no_dr,
        mild_dr_probability=screening_data.probabilities.mild_dr,
        moderate_dr_probability=screening_data.probabilities.moderate_dr,
        severe_dr_probability=screening_data.probabilities.severe_dr,
        proliferative_dr_probability=screening_data.probabilities.proliferative_dr,
    )
    db.add(db_prediction)
    db.commit()
    db.refresh(db_screening)
    return db_screening

def get_screenings(db: Session, skip: int = 0, limit: int = 100, category: Optional[int] = None) -> List[Screening]:
    query = db.query(Screening)
    if category is not None:
        query = query.filter(Screening.predicted_class == category)
    return query.order_by(desc(Screening.created_at)).offset(skip).limit(limit).all()

def get_screening_by_id(db: Session, screening_id: int) -> Optional[Screening]:
    return db.query(Screening).filter(Screening.id == screening_id).first()

def delete_screening(db: Session, screening_id: int) -> bool:
    screening = db.query(Screening).filter(Screening.id == screening_id).first()
    if not screening:
        return False
    db.delete(screening)
    db.commit()
    return True

def get_dashboard_stats(db: Session) -> Dict:
    total_screenings = db.query(func.count(Screening.id)).scalar() or 0
    no_dr_cases = db.query(func.count(Screening.id)).filter(Screening.predicted_class == 0).scalar() or 0
    dr_detected = db.query(func.count(Screening.id)).filter(Screening.predicted_class > 0).scalar() or 0

    one_week_ago = datetime.utcnow() - timedelta(days=7)
    screenings_this_week = db.query(func.count(Screening.id)).filter(Screening.created_at >= one_week_ago).scalar() or 0

    distribution = {name: 0 for name in DR_CLASSES.values()}
    class_counts = db.query(Screening.predicted_class, func.count(Screening.id)).group_by(Screening.predicted_class).all()
    for cls_idx, count in class_counts:
        cls_name = DR_CLASSES.get(cls_idx, f"Class {cls_idx}")
        distribution[cls_name] = count

    recent = db.query(Screening).order_by(desc(Screening.created_at)).limit(5).all()

    return {
        "total_screenings": total_screenings,
        "no_dr_cases": no_dr_cases,
        "dr_detected": dr_detected,
        "screenings_this_week": screenings_this_week,
        "distribution": distribution,
        "recent_screenings": recent,
    }

def get_or_create_model_versions(db: Session) -> List[ModelVersion]:
    existing = db.query(ModelVersion).all()
    if not existing:
        v1 = ModelVersion(
            model_name="MobileNetV3-Small",
            version="v1.0-onnx",
            architecture="MobileNetV3-Small (Edge Quantized)",
            artifact_reference="artifacts/models/mobilenet_v3_small_quantized.onnx",
            metrics=json.dumps({
                "status": "Ready for Edge Inference",
                "accuracy": 0.824,
                "macro_f1": 0.792,
                "qwk": 0.885,
                "latency_ms": 14.8,
                "model_size_mb": 4.2
            }),
            is_active=True
        )
        v2 = ModelVersion(
            model_name="Custom CNN",
            version="v1.0-pytorch",
            architecture="5-Layer Custom Retinal CNN",
            artifact_reference="artifacts/models/custom_cnn.pth",
            metrics=json.dumps({
                "status": "Trained Baseline",
                "accuracy": 0.781,
                "macro_f1": 0.742,
                "qwk": 0.812,
                "latency_ms": 28.5,
                "model_size_mb": 18.6
            }),
            is_active=False
        )
        db.add_all([v1, v2])
        db.commit()
        return [v1, v2]
    return existing

