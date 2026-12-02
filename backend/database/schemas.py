from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class PredictionProbabilities(BaseModel):
    no_dr: float = Field(..., ge=0.0, le=1.0)
    mild_dr: float = Field(..., ge=0.0, le=1.0)
    moderate_dr: float = Field(..., ge=0.0, le=1.0)
    severe_dr: float = Field(..., ge=0.0, le=1.0)
    proliferative_dr: float = Field(..., ge=0.0, le=1.0)

class ScreeningCreate(BaseModel):
    image_reference: str
    predicted_class: int
    confidence: float
    model_version: str
    inference_time_ms: float
    probabilities: PredictionProbabilities
    notes: Optional[str] = None

class ScreeningResponse(BaseModel):
    id: int
    image_reference: str
    image_url: Optional[str] = None
    predicted_class: int
    predicted_label: str
    confidence: float
    model_version: str
    inference_time_ms: float
    probabilities: PredictionProbabilities
    created_at: datetime
    notes: Optional[str] = None

    class Config:
        from_attributes = True

class ScreeningSummary(BaseModel):
    id: int
    image_reference: str
    image_url: Optional[str] = None
    predicted_class: int
    predicted_label: str
    confidence: float
    model_version: str
    inference_time_ms: float
    created_at: datetime

    class Config:
        from_attributes = True

class ModelMetrics(BaseModel):
    accuracy: Optional[float] = None
    macro_f1: Optional[float] = None
    qwk: Optional[float] = None
    latency_ms: Optional[float] = None
    model_size_mb: Optional[float] = None
    status: str = "Not evaluated yet"
    per_class: Optional[Dict[str, Any]] = None

class ModelInfoResponse(BaseModel):
    id: Optional[int] = None
    model_name: str
    version: str
    architecture: str
    artifact_reference: Optional[str] = None
    status: str
    metrics: ModelMetrics
    is_active: bool
    input_dimensions: str = "224x224x3 (RGB)"
    output_classes: int = 5
    dataset: str = "APTOS 2019 Blindness Detection"

class DashboardStatistics(BaseModel):
    total_screenings: int
    no_dr_cases: int
    dr_detected: int
    screenings_this_week: int
    distribution: Dict[str, int]
    recent_screenings: List[ScreeningSummary]
