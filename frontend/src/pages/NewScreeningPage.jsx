import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileImage,
  X,
  AlertCircle,
  Eye,
  CheckCircle2,
  RefreshCw,
  Info,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { predictScreening } from '../services/api';
import DisclaimerBanner from '../components/DisclaimerBanner';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/jpg'];
const MAX_FILE_SIZE_MB = 15;

const NewScreeningPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [imageMeta, setImageMeta] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const validateAndSetFile = (file) => {
    setErrorMessage(null);

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMessage('Invalid file format. Please upload a standard retinal fundus photograph (.jpg, .jpeg, .png).');
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setErrorMessage(`File size exceeds ${MAX_FILE_SIZE_MB}MB limit.`);
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    // Read dimensions
    const img = new Image();
    img.onload = () => {
      setImageMeta({
        width: img.naturalWidth,
        height: img.naturalHeight,
        sizeMb: (file.size / (1024 * 1024)).toFixed(2),
      });
    };
    img.src = objectUrl;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleRemove = () => {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setImageMeta(null);
    setErrorMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    try {
      setIsLoading(true);
      setErrorMessage(null);
      const result = await predictScreening(selectedFile);
      // Navigate to result page with returned ID
      navigate(`/screening/${result.id}`, { state: { predictionData: result } });
    } catch (err) {
      console.error('Screening failed:', err);
      const detail = err.response?.data?.detail || 'An unexpected error occurred during retinal analysis. Ensure the model is loaded.';
      setErrorMessage(detail);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title */}
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight flex items-center space-x-3">
          <Eye className="w-7 h-7 text-brand-600" />
          <span>New Retinal Fundus Screening</span>
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload a high-resolution retinal fundus photograph for on-device edge AI classification.
        </p>
      </div>

      <DisclaimerBanner compact />

      {/* Retinal Fundus Input Notice */}
      <div className="p-4 bg-sky-50 border border-sky-200 rounded-xl text-xs text-sky-900 flex items-start space-x-3">
        <Info className="w-5 h-5 text-sky-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-sky-950">Important Clinical Imaging Requirement:</span>
          <p className="mt-0.5 text-sky-800 leading-relaxed">
            Only genuine retinal fundus photographs captured via a fundus camera or ophthalmoscope are valid inputs. Ordinary smartphone selfies, facial photos, or external eye photos cannot be analyzed and will result in invalid predictions.
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Screening Error:</span>
            <p className="mt-0.5 text-rose-800">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Upload Zone */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        {!previewUrl ? (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 sm:p-12 text-center transition-all cursor-pointer ${
              isDragging
                ? 'border-brand-500 bg-brand-50/50 scale-[0.99]'
                : 'border-slate-300 hover:border-brand-400 bg-slate-50/50 hover:bg-slate-50'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              className="hidden"
            />

            <div className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-200 text-brand-600 mx-auto flex items-center justify-center mb-4 shadow-xs">
              <UploadCloud className="w-8 h-8" />
            </div>

            <h3 className="text-base font-bold text-slate-800">
              Drag and drop your retinal fundus image here
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              or <span className="text-brand-600 font-semibold underline">browse from your computer</span>
            </p>

            <div className="mt-6 flex items-center justify-center space-x-4 text-[11px] text-slate-400">
              <span>Supported formats: JPG, JPEG, PNG</span>
              <span>•</span>
              <span>Max size: 15MB</span>
              <span>•</span>
              <span>Optimized resolution: 224x224 RGB</span>
            </div>
          </div>
        ) : (
          /* Preview State */
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-center gap-6 p-4 bg-slate-50 border border-slate-200 rounded-xl">
              {/* Preview image */}
              <div className="relative w-48 h-48 rounded-xl overflow-hidden bg-slate-900 border border-slate-300 flex-shrink-0 shadow-xs">
                <img
                  src={previewUrl}
                  alt="Fundus preview"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Metadata */}
              <div className="flex-1 space-y-3 w-full">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 break-all">
                      {selectedFile?.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {imageMeta?.sizeMb} MB • {imageMeta?.width} × {imageMeta?.height} px
                    </p>
                  </div>
                  <button
                    onClick={handleRemove}
                    disabled={isLoading}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Remove image"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 bg-white rounded border border-slate-200">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Color Space</span>
                    <span className="font-medium text-slate-700">3-Channel RGB Fundus</span>
                  </div>
                  <div className="p-2 bg-white rounded border border-slate-200">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Model Pipeline</span>
                    <span className="font-medium text-brand-600">ONNX Dynamic INT8 Engine</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3 pt-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline"
                  >
                    Choose another file
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                    className="hidden"
                  />
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end space-x-4 pt-2">
              <button
                type="button"
                onClick={handleRemove}
                disabled={isLoading}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleAnalyze}
                disabled={isLoading}
                className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-600/30 transition-all disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Executing Edge Inference...</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    <span>Analyse Image</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewScreeningPage;

