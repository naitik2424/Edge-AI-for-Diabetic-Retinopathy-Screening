import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';

const DisclaimerBanner = ({ compact = false }) => {
  if (compact) {
    return (
      <div className="bg-amber-50/80 border border-amber-200/80 rounded-lg p-3 text-xs text-amber-800 flex items-start space-x-2">
        <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold">Research & Educational Screening Prototype:</span> Not a clinically certified diagnostic device. Model predictions must be evaluated by a certified ophthalmologist.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-5 shadow-xs">
      <div className="flex items-start space-x-3.5">
        <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0 text-amber-700">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-amber-900">
            Medical Disclaimer & Intended Use
          </h4>
          <p className="mt-1 text-xs text-amber-800 leading-relaxed">
            This application is an AI research and educational screening prototype developed on the APTOS 2019 Blindness Detection dataset. It is strictly intended to demonstrate edge-ready machine learning capabilities and is <strong className="font-semibold text-amber-950">not</strong> an FDA/CE-cleared diagnostic device. Predictions represent statistical pattern classifications and do not constitute clinical diagnoses. High-risk diabetic retinopathy can cause irreversible vision loss; clinical decisions must always rely on comprehensive examination by a licensed ophthalmologist.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DisclaimerBanner;

