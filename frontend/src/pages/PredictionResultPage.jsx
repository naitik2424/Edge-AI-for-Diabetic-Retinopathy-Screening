import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  PlusCircle,
  History,
  Cpu,
  Clock,
  ShieldAlert,
  Info,
  Calendar,
  Layers
} from 'lucide-react';
import { getScreeningById, getImageUrl } from '../services/api';
import SeverityBadge from '../components/SeverityBadge';
import DisclaimerBanner from '../components/DisclaimerBanner';

const PROBABILITY_CLASSES = [
  { key: 'no_dr', classIdx: 0, label: '0: No DR', barColor: 'bg-emerald-500', textColor: 'text-emerald-700' },
  { key: 'mild_dr', classIdx: 1, label: '1: Mild DR', barColor: 'bg-blue-500', textColor: 'text-blue-700' },
  { key: 'moderate_dr', classIdx: 2, label: '2: Moderate DR', barColor: 'bg-amber-500', textColor: 'text-amber-700' },
  { key: 'severe_dr', classIdx: 3, label: '3: Severe DR', barColor: 'bg-orange-500', textColor: 'text-orange-700' },
  { key: 'proliferative_dr', classIdx: 4, label: '4: Proliferative DR', barColor: 'bg-rose-500', textColor: 'text-rose-700' },
];

const PredictionResultPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [screening, setScreening] = useState(location.state?.predictionData || null);
  const [loading, setLoading] = useState(!location.state?.predictionData);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!screening && id) {
      const fetchRecord = async () => {
        try {
          setLoading(true);
          const data = await getScreeningById(id);
          setScreening(data);
        } catch (err) {
          console.error('Failed to fetch screening record:', err);
          setError('Unable to load screening record from database.');
        } finally {
          setLoading(false);
        }
      };
      fetchRecord();
    }
  }, [id, screening]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm text-slate-500">Loading screening analysis results...</p>
      </div>
    );
  }

  if (error || !screening) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Record Not Found</h2>
        <p className="text-sm text-slate-600">{error || 'The requested screening ID does not exist.'}</p>
        <Link
          to="/dashboard"
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top navigation actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            title="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Screening Analysis Results
            </h1>
            <p className="text-xs text-slate-500">
              Screening ID #{screening.id} • Evaluated via Edge AI
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            to="/history"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            <History className="w-4 h-4 text-slate-500" />
            <span>History</span>
          </Link>

          <Link
            to="/screening/new"
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-sm transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Screening</span>
          </Link>
        </div>
      </div>

      <DisclaimerBanner />

      {/* Main Prediction Display Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Retinal Fundus Image Card */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Retinal Fundus Image
            </span>
            <span className="text-xs font-mono text-slate-400">
              {screening.image_reference}
            </span>
          </div>

          <div className="aspect-square rounded-xl overflow-hidden bg-slate-950 border border-slate-200 flex items-center justify-center relative shadow-inner">
            {screening.image_url ? (
              <img
                src={getImageUrl(screening.image_url)}
                alt="Retinal Fundus"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center text-slate-500 text-xs">
                <Eye className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <span>Image preview unavailable</span>
              </div>
            )}
          </div>

          <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1.5 text-slate-600">
            <div className="flex justify-between">
              <span className="text-slate-400">Inference Latency:</span>
              <span className="font-mono font-semibold text-slate-800">{screening.inference_time_ms} ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Model Version:</span>
              <span className="font-semibold text-brand-700">{screening.model_version}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Date Timestamp:</span>
              <span className="font-semibold text-slate-700">{new Date(screening.created_at).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Right: Classification Results & Probability Distribution */}
        <div className="lg:col-span-7 space-y-6">
          {/* Primary Result Banner */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Predicted Severity Classification
                </span>
                <div className="mt-1 flex items-center space-x-3">
                  <h2 className="text-2xl font-extrabold text-slate-900">
                    {screening.predicted_label}
                  </h2>
                  <SeverityBadge severityClass={screening.predicted_class} size="lg" />
                </div>
              </div>

              <div className="sm:text-right">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Model Confidence
                </span>
                <span className="text-2xl font-black text-brand-600">
                  {(screening.confidence * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            {/* Clinical stage description */}
            <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-700 leading-relaxed border border-slate-100">
              <span className="font-bold text-slate-900 block mb-1">Clinical Context:</span>
              {screening.notes || 'Stage diagnosis derived from APTOS 2019 retinal fundus classification scale.'}
            </div>
          </div>

          {/* 5-Class Probability Distribution */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Five-Class Probability Distribution
                </h3>
                <p className="text-xs text-slate-500">
                  Softmax output distribution across all clinical severity classes
                </p>
              </div>
              <Layers className="w-5 h-5 text-slate-400" />
            </div>

            <div className="space-y-3.5">
              {PROBABILITY_CLASSES.map((item) => {
                const prob = screening.probabilities ? screening.probabilities[item.key] ?? 0 : 0;
                const percentage = (prob * 100).toFixed(1);
                const isWinner = screening.predicted_class === item.classIdx;

                return (
                  <div key={item.key} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className={`font-semibold ${isWinner ? 'text-slate-900 font-bold' : 'text-slate-600'}`}>
                        {item.label} {isWinner && <span className="text-brand-600 ml-1">★ Selected</span>}
                      </span>
                      <span className={`font-mono ${isWinner ? 'font-bold text-slate-900' : 'text-slate-500'}`}>
                        {percentage}%
                      </span>
                    </div>

                    <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${item.barColor} ${
                          isWinner ? 'ring-2 ring-brand-400/40' : 'opacity-70'
                        }`}
                        style={{ width: `${Math.max(parseFloat(percentage), 1)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionResultPage;

