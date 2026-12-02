import React from 'react';
import {
  Info,
  Target,
  AlertTriangle,
  Code2,
  Cpu,
  Layers,
  HeartHandshake,
  CheckCircle2,
  ShieldCheck
} from 'lucide-react';
import DisclaimerBanner from '../components/DisclaimerBanner';

const AboutPage = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Title */}
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight flex items-center space-x-3">
          <Info className="w-7 h-7 text-brand-600" />
          <span>About Edge AI Diabetic Retinopathy Screening</span>
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Background, clinical objectives, architecture stack, and research boundaries.
        </p>
      </div>

      <DisclaimerBanner />

      {/* Problem Statement & Project Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-3">
          <div className="flex items-center space-x-2.5 text-rose-600 font-bold text-base">
            <HeartHandshake className="w-5 h-5" />
            <h2>The Clinical Challenge</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Diabetic Retinopathy (DR) is one of the leading causes of preventable blindness among working-age adults globally. In its early non-proliferative stages, the disease frequently presents without perceptible visual symptoms, allowing insidious progression until irreversible retinal microvascular damage occurs. Early detection and regular screening significantly mitigate vision loss, but access to qualified retinal specialists remains severely limited in rural and underserved communities.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-3">
          <div className="flex items-center space-x-2.5 text-brand-600 font-bold text-base">
            <Target className="w-5 h-5" />
            <h2>The Edge AI Solution</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            This project investigates a decentralized Edge AI screening paradigm. Rather than sending confidential, high-resolution retinal images to distant cloud servers—which raises privacy concerns and requires continuous high-speed internet connectivity—we optimize deep learning architectures (MobileNetV3 and Custom CNNs) into lightweight ONNX Runtime models capable of running directly on local clinic computers and edge micro-workstations.
          </p>
        </div>
      </div>

      {/* Technology Stack Details */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex items-center space-x-2.5 text-slate-900 font-bold text-base pb-3 border-b border-slate-100">
          <Code2 className="w-5 h-5 text-brand-600" />
          <h2>Architectural & Engineering Stack</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-slate-800 block mb-1">Frontend Layer</span>
            <ul className="space-y-1 text-slate-600">
              <li>• React.js (v18) + Vite</li>
              <li>• Tailwind CSS (v3.4)</li>
              <li>• React Router DOM</li>
              <li>• Recharts & Lucide Icons</li>
            </ul>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-slate-800 block mb-1">Backend Microservice</span>
            <ul className="space-y-1 text-slate-600">
              <li>• FastAPI (High performance)</li>
              <li>• Uvicorn ASGI Server</li>
              <li>• Pydantic v2 validation</li>
              <li>• Python-multipart streaming</li>
            </ul>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-slate-800 block mb-1">Edge Inference Engine</span>
            <ul className="space-y-1 text-slate-600">
              <li>• ONNX & ONNX Runtime</li>
              <li>• INT8/UINT8 Dynamic Quantization</li>
              <li>• Local CPU Execution Provider</li>
              <li>• Sub-30ms latency pipeline</li>
            </ul>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-slate-800 block mb-1">Deep Learning & Storage</span>
            <ul className="space-y-1 text-slate-600">
              <li>• PyTorch 2.15 + Torchvision</li>
              <li>• MobileNetV3-Small & Custom CNN</li>
              <li>• SQLite + SQLAlchemy ORM</li>
              <li>• APTOS 2019 Dataset Pipeline</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Limitations & Ethical Disclaimer */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center space-x-2 text-amber-800 font-bold text-sm">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <h3>System Limitations & Clinical Boundaries</h3>
        </div>

        <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
          <li className="flex items-start space-x-2">
            <span className="text-amber-600 font-bold">•</span>
            <span>
              <strong>Research Prototype:</strong> This application is intended solely for academic research, engineering evaluation, and educational demonstrations. It has not received clearance or approval from regulatory medical bodies (FDA, CE, CDSCO).
            </span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-amber-600 font-bold">•</span>
            <span>
              <strong>Imaging Quality Dependence:</strong> Prediction accuracy is fundamentally contingent on image quality, illumination, focus, and field of view. Poor quality or non-fundus images will produce erratic classifications.
            </span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-amber-600 font-bold">•</span>
            <span>
              <strong>Not a Standalone Diagnostic Tool:</strong> Machine learning confidence scores do not equal clinical certainty. All findings must be reviewed by qualified ophthalmic personnel with direct ophthalmoscopy.
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default AboutPage;

