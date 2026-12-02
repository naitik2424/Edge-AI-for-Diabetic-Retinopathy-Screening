from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()

class Screening(Base):
    __tablename__ = "screenings"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    image_reference = Column(String(255), nullable=False)
    predicted_class = Column(Integer, nullable=False)
    confidence = Column(Float, nullable=False, default=0.0)
    model_version = Column(String(100), nullable=False, default="MobileNetV3-Small-v1.0")
    inference_time_ms = Column(Float, nullable=False, default=0.0)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    prediction_details = relationship("Prediction", back_populates="screening", uselist=False, cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Screening(id={self.id}, predicted_class={self.predicted_class}, confidence={self.confidence})>"


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    screening_id = Column(Integer, ForeignKey("screenings.id", ondelete="CASCADE"), nullable=False, unique=True)
    no_dr_probability = Column(Float, nullable=False, default=0.0)
    mild_dr_probability = Column(Float, nullable=False, default=0.0)
    moderate_dr_probability = Column(Float, nullable=False, default=0.0)
    severe_dr_probability = Column(Float, nullable=False, default=0.0)
    proliferative_dr_probability = Column(Float, nullable=False, default=0.0)

    # Relationships
    screening = relationship("Screening", back_populates="prediction_details")

    def __repr__(self):
        return f"<Prediction(id={self.id}, screening_id={self.screening_id})>"


class ModelVersion(Base):
    __tablename__ = "model_versions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    model_name = Column(String(100), nullable=False)
    version = Column(String(50), nullable=False)
    architecture = Column(String(100), nullable=False)
    artifact_reference = Column(String(255), nullable=True)
    metrics = Column(Text, nullable=True)  # JSON formatted metrics string
    is_active = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    def __repr__(self):
        return f"<ModelVersion(name={self.model_name}, version={self.version}, is_active={self.is_active})>"

