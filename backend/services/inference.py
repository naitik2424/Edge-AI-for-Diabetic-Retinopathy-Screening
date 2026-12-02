import io
import time
from pathlib import Path
from typing import Dict, Any, Tuple
from PIL import Image, ImageOps
import numpy as np

from backend.core.config import MODELS_DIR, DR_CLASSES, DR_SEVERITY_DESCRIPTIONS

# Cache for ONNX Runtime session
_ort_session = None
_active_model_name = "MobileNetV3-Small-Quantized-Edge"
_active_model_version = "v1.0-onnx"

NORM_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
NORM_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)

def get_active_model_session():
    """Lazily loads and caches ONNX Runtime inference session."""
    global _ort_session
    if _ort_session is None:
        try:
            import onnxruntime as ort
        except ImportError:
            raise RuntimeError("onnxruntime is not installed. Please install onnxruntime to perform inference.")

        # Check for model candidates in priority order
        quantized_onnx = MODELS_DIR / "mobilenet_quantized.onnx"
        fp32_onnx = MODELS_DIR / "mobilenet_fp32.onnx"
        custom_onnx = MODELS_DIR / "custom_cnn_quantized.onnx"

        selected_model_path = None
        for p in [quantized_onnx, fp32_onnx, custom_onnx]:
            if p.exists():
                selected_model_path = p
                break

        if selected_model_path is None:
            # Check if any .onnx file exists in artifacts/models
            available = list(MODELS_DIR.glob("*.onnx"))
            if available:
                selected_model_path = available[0]

        if selected_model_path is None:
            raise FileNotFoundError(
                "No trained or exported ONNX model found in artifacts/models. "
                "Please run `python -m ml.export_onnx` or train the model first."
            )

        # Optimize for CPU inference on edge devices
        opts = ort.SessionOptions()
        opts.intra_op_num_threads = 4
        opts.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL
        opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL

        _ort_session = ort.InferenceSession(str(selected_model_path), sess_options=opts, providers=["CPUExecutionProvider"])
        print(f"[INFERENCE] Loaded ONNX model session from: {selected_model_path}")

    return _ort_session

def validate_and_preprocess_image(image_bytes: bytes, target_size: Tuple[int, int] = (224, 224)) -> Tuple[np.ndarray, Image.Image]:
    """
    Validates the uploaded file is a valid image, converts to RGB, and prepares NCHW float32 tensor.
    """
    try:
        img = Image.open(io.BytesIO(image_bytes))
        img.verify()
        # Re-open after verify()
        img = Image.open(io.BytesIO(image_bytes))
    except Exception as e:
        raise ValueError(f"Uploaded file is not a valid or readable image: {str(e)}")

    # Ensure RGB
    img = ImageOps.exif_transpose(img)
    img_rgb = img.convert("RGB")

    # Resize to 224x224
    img_resized = img_rgb.resize(target_size, Image.Resampling.BILINEAR)

    # Convert to float numpy array [0, 1]
    img_np = np.array(img_resized, dtype=np.float32) / 255.0

    # Normalize with ImageNet mean and std
    img_normalized = (img_np - NORM_MEAN) / NORM_STD

    # Transpose HWC -> CHW and add Batch dimension: (1, 3, 224, 224)
    input_tensor = np.transpose(img_normalized, (2, 0, 1))
    input_tensor = np.expand_dims(input_tensor, axis=0).astype(np.float32)

    return input_tensor, img_rgb

def softmax(x: np.ndarray) -> np.ndarray:
    """Stable softmax computation."""
    e_x = np.exp(x - np.max(x, axis=-1, keepdims=True))
    return e_x / e_x.sum(axis=-1, keepdims=True)

def run_retinal_inference(image_bytes: bytes) -> Dict[str, Any]:
    """
    Executes full edge AI inference pipeline on fundus image bytes.
    """
    session = get_active_model_session()
    input_tensor, raw_image = validate_and_preprocess_image(image_bytes)

    input_name = session.get_inputs()[0].name

    t0 = time.perf_counter()
    logits = session.run(None, {input_name: input_tensor})[0]
    inference_time_ms = round((time.perf_counter() - t0) * 1000.0, 2)

    probabilities = softmax(logits[0])
    predicted_class = int(np.argmax(probabilities))
    confidence = float(probabilities[predicted_class])

    prob_dict = {
        "no_dr": round(float(probabilities[0]), 4),
        "mild_dr": round(float(probabilities[1]), 4),
        "moderate_dr": round(float(probabilities[2]), 4),
        "severe_dr": round(float(probabilities[3]), 4),
        "proliferative_dr": round(float(probabilities[4]), 4),
    }

    return {
        "predicted_class": predicted_class,
        "predicted_label": DR_CLASSES[predicted_class],
        "description": DR_SEVERITY_DESCRIPTIONS[predicted_class],
        "confidence": round(confidence, 4),
        "inference_time_ms": inference_time_ms,
        "probabilities": prob_dict,
        "model_version": _active_model_version,
        "model_name": _active_model_name,
        "raw_image": raw_image
    }

