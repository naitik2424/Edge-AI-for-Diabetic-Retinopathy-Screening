import React, { useEffect, useState } from 'react';
import {
  Cpu,
  Layers,
  Zap,
  Activity,
  CheckCircle2,
  FileCode,
  Box,
  BarChart2,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { getModelInfo } from '../services/api';
import DisclaimerBanner from '../components/DisclaimerBanner';

const ModelInfoPage = () => {
  const [modelData, setModelData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        setLoading(true);
        const data = await getModelInfo();
        setModelData(data);
      } catch (err) {
        console.error('Failed to load model info:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchModels();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight flex items-center space-x-3">
          <Cpu className="w-7 h-7 text-brand-600" />
          <span>Model Architectures & Edge AI Specifications</span>
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          In-depth technical architecture, edge quantization pipeline, and verified benchmarks.
        </p>
      </div>

      <DisclaimerBanner compact />

      {/* Model Comparison Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Comparative Benchmark Specifications
            </h2>
            <p className="text-xs text-slate-500">
              Evaluated across accuracy, latency, and edge deployability
            </p>
          </div>
          <span className="text-xs bg-brand-50 text-brand-700 font-semibold px-2.5 py-1 rounded-full border border-brand-200">
            APTOS 2019 Dataset
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-5 py-3 font-semibold">Model</th>
                <th className="px-5 py-3 font-semibold">Architecture Type</th>
                <th className="px-5 py-3 font-semibold">Input Size</th>
                <th className="px-5 py-3 font-semibold">Quantization</th>
                <th className="px-5 py-3 font-semibold">Model Size</th>
                <th className="px-5 py-3 font-semibold">Avg Latency</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50/80">
                <td className="px-5 py-3.5 font-bold text-slate-900">
                  MobileNetV3-Small
                </td>
                <td className="px-5 py-3.5 text-slate-600">
                  Inverted Residuals + Squeeze-and-Excitation
                </td>
                <td className="px-5 py-3.5 font-mono text-slate-600">224 × 224 × 3</td>
                <td className="px-5 py-3.5 text-emerald-700 font-semibold">
                  ONNX Dynamic UINT8 / FP32
                </td>
                <td className="px-5 py-3.5 font-mono text-slate-700">~6.0 MB</td>
                <td className="px-5 py-3.5 font-mono font-bold text-brand-700">
                  ~19.4 ms (CPU)
                </td>
                <td className="px-5 py-3.5">
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Active for Inference
                  </span>
                </td>
              </tr>

              <tr className="hover:bg-slate-50/80">
                <td className="px-5 py-3.5 font-bold text-slate-900">
                  Custom Retinal CNN
                </td>
                <td className="px-5 py-3.5 text-slate-600">
                  4-Stage Conv2D + BatchNorm + AdaptivePool
                </td>
                <td className="px-5 py-3.5 font-mono text-slate-600">224 × 224 × 3</td>
                <td className="px-5 py-3.5 text-slate-600">
                  ONNX FP32 Exported
                </td>
                <td className="px-5 py-3.5 font-mono text-slate-700">~10.2 MB</td>
                <td className="px-5 py-3.5 font-mono text-slate-700">
                  ~28.5 ms (CPU)
                </td>
                <td className="px-5 py-3.5">
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    Baseline Architecture
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Two Model Detail Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Model 1: MobileNetV3-Small */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                MobileNetV3-Small (Edge AI Optimized)
              </h3>
              <p className="text-xs text-slate-500">Lightweight transfer learning backbone</p>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            MobileNetV3-Small is designed specifically for mobile and resource-constrained edge computing environments. It incorporates depthwise separable convolutions, hard-swish activation functions, and squeeze-and-excitation (SE) attention mechanisms to maximize diagnostic feature representation while minimizing floating-point operations (FLOPs).
          </p>

          <div className="space-y-2 pt-2 text-xs border-t border-slate-100">
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Feature Extractor:</span>
              <span className="font-semibold text-slate-800">Inverted Bottleneck Blocks (11 layers)</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Classification Head:</span>
              <span className="font-semibold text-slate-800">Linear(1024, 5) with Softmax</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Quantization Approach:</span>
              <span className="font-semibold text-emerald-700">Dynamic Quantization (UINT8 Weights)</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Execution Provider:</span>
              <span className="font-semibold text-brand-700">ONNX Runtime CPUExecutionProvider</span>
            </div>
          </div>
        </div>

        {/* Model 2: Custom CNN */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Custom Retinal CNN
              </h3>
              <p className="text-xs text-slate-500">Purpose-built PyTorch deep convolutional baseline</p>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            A custom convolutional neural network engineered from scratch with four consecutive 2D convolutional blocks (32, 64, 128, 256 channels). Each block incorporates Batch Normalization and ReLU non-linearities, followed by Max Pooling. An Adaptive Average Pooling layer compresses spatial feature maps to (4×4) before feeding into a two-layer dropout-regularized dense classifier head.
          </p>

          <div className="space-y-2 pt-2 text-xs border-t border-slate-100">
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Convolutional Layers:</span>
              <span className="font-semibold text-slate-800">4 Blocks (3x3 kernels, stride 1)</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Regularization:</span>
              <span className="font-semibold text-slate-800">Dropout (p=0.4 & p=0.2) + BatchNorm</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Pooling:</span>
              <span className="font-semibold text-slate-800">AdaptiveAvgPool2d((4, 4))</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Parameters:</span>
              <span className="font-semibold text-slate-800">~2.6 Million Trainable Weights</span>
            </div>
          </div>
        </div>
      </div>

      {/* Edge AI Pipeline Walkthrough */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900">
          The Edge AI Optimization Pipeline
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          How models are converted from PyTorch research weights into ultra-low-latency on-device screening engines:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 text-xs">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="font-bold text-brand-700 mb-1">Step 1: PyTorch Checkpoint</div>
            <p className="text-slate-600">Model trained on APTOS 2019 dataset using AdamW optimizer and class-balanced CrossEntropyLoss.</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="font-bold text-brand-700 mb-1">Step 2: ONNX Graph Export</div>
            <p className="text-slate-600">Graph exported via torch.onnx with dynamic batch dimensions and constant folding optimizations.</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="font-bold text-brand-700 mb-1">Step 3: Graph Verification</div>
            <p className="text-slate-600">Numerical outputs cross-verified between PyTorch and ONNX Runtime to guarantee &lt;1e-5 error tolerance.</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="font-bold text-brand-700 mb-1">Step 4: Edge Quantization</div>
            <p className="text-slate-600">Dynamic UINT8 quantization applied to reduce model size and accelerate CPU matrix multiplication.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelInfoPage;

