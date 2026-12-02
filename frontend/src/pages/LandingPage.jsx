import React from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  ShieldCheck,
  Cpu,
  Layers,
  ArrowRight,
  Activity,
  CheckCircle2,
  Lock,
  Zap,
  HelpCircle,
  FileText
} from 'lucide-react';
import DisclaimerBanner from '../components/DisclaimerBanner';

const SEVERITY_CLASSES = [
  { level: 0, title: 'No DR', desc: 'No signs of microaneurysms or retinal vascular abnormalities. Annual screening recommended.', color: 'border-emerald-300 bg-emerald-50/60 text-emerald-800' },
  { level: 1, title: 'Mild DR', desc: 'Presence of microaneurysms only. Earliest stage detectable; lifestyle monitoring indicated.', color: 'border-blue-300 bg-blue-50/60 text-blue-800' },
  { level: 2, title: 'Moderate DR', desc: 'Microaneurysms, cotton wool spots, and hard exudates. Elevated risk requiring ophthalmology follow-up.', color: 'border-amber-300 bg-amber-50/60 text-amber-800' },
  { level: 3, title: 'Severe DR', desc: '>20 intraretinal hemorrhages in all 4 quadrants, venous beading, prominent IRMA. High risk of progression.', color: 'border-orange-300 bg-orange-50/60 text-orange-800' },
  { level: 4, title: 'Proliferative DR', desc: 'Neovascularization or vitreous hemorrhage. Critical clinical emergency requiring immediate retinal laser or anti-VEGF.', color: 'border-rose-300 bg-rose-50/60 text-rose-800' },
];

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Heading and CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
                <span>Edge AI Retinal Screening Prototype • APTOS 2019 Dataset</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
                AI-Powered Diabetic Retinopathy <span className="text-brand-600">Screening</span>
              </h1>

              <p className="text-lg text-slate-600 leading-relaxed max-w-2xl">
                An edge-ready deep learning system for rapid retinal fundus photograph classification into five standardized clinical severity stages. Designed for local, privacy-preserving inference without cloud transmission.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
                <Link
                  to="/screening/new"
                  className="inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl text-base font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-600/30 transition-all hover:shadow-lg hover:-translate-y-0.5"
                >
                  <Eye className="w-5 h-5" />
                  <span>Upload Retinal Image</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Link>

                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl text-base font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 shadow-xs transition-all hover:shadow hover:-translate-y-0.5"
                >
                  <Activity className="w-5 h-5 text-slate-500" />
                  <span>Open Clinical Dashboard</span>
                </Link>
              </div>

              {/* Safety badge list */}
              <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-slate-600">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-600 flex-shrink-0" />
                  <span>Local CPU Inference</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-600 flex-shrink-0" />
                  <span>5-Class Probabilities</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-600 flex-shrink-0" />
                  <span>SQLite Persistence</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Card Preview */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-brand-500 to-teal-500 opacity-20 blur-xl"></div>
                <div className="relative bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xl space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                      <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Fundus Screening Engine</span>
                    </div>
                    <span className="text-xs text-brand-700 bg-brand-50 px-2 py-0.5 rounded font-mono font-medium">ONNX Runtime</span>
                  </div>

                  {/* Fundus Preview Graphics */}
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center border border-slate-800">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.3)_0,rgba(180,83,9,0.1)_50%,rgba(15,23,42,1)_100%)]"></div>
                    <div className="relative text-center p-4">
                      <div className="w-16 h-16 rounded-full border-2 border-brand-400/80 mx-auto flex items-center justify-center bg-brand-950/40 mb-2">
                        <Eye className="w-8 h-8 text-brand-400" />
                      </div>
                      <p className="text-xs font-medium text-slate-300">Retinal Fundus Photograph</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Macula • Optic Disc • Vascular Arcade</p>
                    </div>
                  </div>

                  {/* Mini Class Bars preview */}
                  <div className="space-y-2 pt-1 text-xs">
                    <div className="flex justify-between text-slate-600 font-medium">
                      <span>Screening Severity Analysis</span>
                      <span className="text-brand-600 font-semibold">Ready</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 h-2">
                      <div className="bg-emerald-500 rounded-sm"></div>
                      <div className="bg-blue-400 rounded-sm"></div>
                      <div className="bg-amber-400 rounded-sm"></div>
                      <div className="bg-orange-400 rounded-sm"></div>
                      <div className="bg-rose-500 rounded-sm"></div>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 pt-1">
                      <span>0: None</span>
                      <span>1: Mild</span>
                      <span>2: Mod</span>
                      <span>3: Sev</span>
                      <span>4: PDR</span>
                    </div>
                  </div>

                  <Link
                    to="/screening/new"
                    className="block text-center w-full py-2.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold transition-colors"
                  >
                    Perform New Screening
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Architected for Real-World Edge Healthcare
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Combining state-of-the-art ophthalmic classification with quantized local CPU inference.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-6 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-brand-100 flex items-center justify-center text-brand-700 mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">Fast AI Analysis</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Inference completes in less than 30ms per retinal fundus image using quantized ONNX Runtime CPU graph optimizations.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-6 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700 mb-4">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">Five Severity Levels</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Evaluates international clinical scales: No DR (0), Mild (1), Moderate (2), Severe (3), and Proliferative DR (4) with softmax probabilities.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-6 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">Private and Secure</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Operates entirely offline on the host machine. Retinal scans are processed locally without transmission to third-party cloud APIs.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-6 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center text-purple-700 mb-4">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">Local Inference</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Designed for clinical workstations and edge hardware without requiring dedicated expensive high-end GPU accelerators.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">How Screening Works</h2>
            <p className="mt-2 text-sm text-slate-600">Three straightforward steps from fundus acquisition to screening insights.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white border border-slate-200 rounded-xl p-6 relative">
              <div className="w-8 h-8 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center text-sm mb-4">
                1
              </div>
              <h3 className="text-base font-semibold text-slate-900">Upload Fundus Scan</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Provide a standard digital retinal fundus photograph (.jpg, .jpeg, .png). Input validation confirms format and dimensions.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 relative">
              <div className="w-8 h-8 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center text-sm mb-4">
                2
              </div>
              <h3 className="text-base font-semibold text-slate-900">Edge AI Processing</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                The image is automatically preprocessed (224x224 RGB normalization) and evaluated through the ONNX-quantized deep neural network.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 relative">
              <div className="w-8 h-8 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center text-sm mb-4">
                3
              </div>
              <h3 className="text-base font-semibold text-slate-900">Review Clinical Probabilities</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Examine full 5-class distribution, confidence metrics, and clinical descriptions, with automatic recording in local SQLite history.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Five DR Severity Categories Details */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              The Five Diabetic Retinopathy Stages
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Aligned with the International Clinical Diabetic Retinopathy (ICDR) severity scale.
            </p>
          </div>

          <div className="space-y-3 max-w-4xl mx-auto">
            {SEVERITY_CLASSES.map((item) => (
              <div
                key={item.level}
                className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border ${item.color} transition-all`}
              >
                <div className="flex items-center space-x-3">
                  <span className="w-7 h-7 rounded-lg bg-white/80 border border-current flex items-center justify-center font-bold text-xs flex-shrink-0">
                    {item.level}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold">{item.title}</h4>
                    <p className="text-xs opacity-90 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Medical Disclaimer Banner */}
      <section className="py-10 bg-slate-50 border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <DisclaimerBanner />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-2">
            <Eye className="w-4 h-4 text-brand-600" />
            <span className="font-semibold text-slate-700">DR Screen • Edge AI Screening</span>
          </div>
          <div>
            Built with React, Vite, Tailwind CSS, FastAPI, PyTorch & ONNX Runtime
          </div>
          <div className="flex items-center space-x-4">
            <Link to="/about" className="hover:text-slate-900">About</Link>
            <Link to="/models" className="hover:text-slate-900">Model Docs</Link>
            <Link to="/history" className="hover:text-slate-900">History</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

