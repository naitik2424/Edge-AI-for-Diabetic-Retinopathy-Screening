import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  PlusCircle,
  Eye,
  RefreshCw,
  ArrowRight,
  TrendingUp,
  Clock
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid
} from 'recharts';
import { getStatistics, getImageUrl } from '../services/api';
import SeverityBadge from '../components/SeverityBadge';
import DisclaimerBanner from '../components/DisclaimerBanner';

const BAR_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#f97316', '#ef4444'];

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getStatistics();
      setStats(data);
    } catch (err) {
      console.error('Failed to load dashboard statistics:', err);
      setError('Unable to connect to the backend API or SQLite database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const chartData = stats?.distribution
    ? Object.entries(stats.distribution).map(([name, count]) => ({
        name,
        count,
      }))
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight flex items-center space-x-3">
            <span>Clinical Screening Dashboard</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time aggregate fundus screening metrics stored locally in SQLite.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchStats}
            disabled={loading}
            className="inline-flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-brand-600' : 'text-slate-500'}`} />
            <span>Refresh</span>
          </button>

          <Link
            to="/screening/new"
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-sm transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Screening</span>
          </Link>
        </div>
      </div>

      <DisclaimerBanner compact />

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-800 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchStats} className="underline font-semibold hover:text-rose-900">Retry</button>
        </div>
      )}

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Screenings */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Screenings</p>
            <h3 className="mt-2 text-2xl font-bold text-slate-900">
              {loading ? '...' : stats?.total_screenings ?? 0}
            </h3>
            <p className="mt-1 text-xs text-slate-400">Recorded sessions</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        {/* No DR Cases */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">No DR Cases</p>
            <h3 className="mt-2 text-2xl font-bold text-emerald-600">
              {loading ? '...' : stats?.no_dr_cases ?? 0}
            </h3>
            <p className="mt-1 text-xs text-emerald-600/80">Normal retinal findings</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        {/* DR Detected */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">DR Detected</p>
            <h3 className="mt-2 text-2xl font-bold text-amber-600">
              {loading ? '...' : stats?.dr_detected ?? 0}
            </h3>
            <p className="mt-1 text-xs text-amber-600/80">Mild to proliferative stages</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        {/* Screenings This Week */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Screenings This Week</p>
            <h3 className="mt-2 text-2xl font-bold text-brand-600">
              {loading ? '...' : stats?.screenings_this_week ?? 0}
            </h3>
            <p className="mt-1 text-xs text-slate-400">Past 7 days volume</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600">
            <Calendar className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Charts & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Severity Distribution Chart */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Severity Distribution</h2>
              <p className="text-xs text-slate-500">Breakdown across all 5 clinical categories</p>
            </div>
            <span className="text-xs text-slate-400 font-mono">SQLite Data</span>
          </div>

          <div className="h-64 w-full">
            {chartData.length > 0 && chartData.some((d) => d.count > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                    itemStyle={{ color: '#5eead4' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs">
                <Activity className="w-8 h-8 mb-2 stroke-1 text-slate-300" />
                <p>No screening records in database yet.</p>
                <Link to="/screening/new" className="mt-2 text-brand-600 font-semibold hover:underline">
                  Perform first screening →
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Quick Action & Edge AI Info */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
              <TrendingUp className="w-4 h-4 text-brand-600" />
              <h2 className="text-base font-bold text-slate-900">Edge AI Engine Status</h2>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">Active Architecture:</span>
                <span className="font-semibold text-slate-800">MobileNetV3-Small (Quantized)</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">Runtime Acceleration:</span>
                <span className="font-semibold text-emerald-600">ONNX Runtime CPU Engine</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">Standard Image Resolution:</span>
                <span className="font-semibold text-slate-800">224 × 224 RGB</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">Database Layer:</span>
                <span className="font-semibold text-slate-800">SQLite (Local ACID)</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-500">Privacy Mode:</span>
                <span className="font-semibold text-emerald-600">100% On-Device Offline</span>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <Link
              to="/screening/new"
              className="w-full flex items-center justify-center space-x-2 py-3 rounded-lg text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-sm transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Perform New Screening</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Screenings Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Screenings</h2>
            <p className="text-xs text-slate-500">Latest fundus photographs evaluated</p>
          </div>
          <Link
            to="/history"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center space-x-1"
          >
            <span>View Full History</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-semibold">ID</th>
                <th className="px-6 py-3 font-semibold">Fundus Thumbnail</th>
                <th className="px-6 py-3 font-semibold">Predicted Category</th>
                <th className="px-6 py-3 font-semibold">Confidence</th>
                <th className="px-6 py-3 font-semibold">Latency</th>
                <th className="px-6 py-3 font-semibold">Date & Time</th>
                <th className="px-6 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats?.recent_screenings && stats.recent_screenings.length > 0 ? (
                stats.recent_screenings.map((screening) => (
                  <tr key={screening.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-3.5 font-mono font-semibold text-slate-900">
                      #{screening.id}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
                        {screening.image_url ? (
                          <img
                            src={getImageUrl(screening.image_url)}
                            alt="Fundus"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        ) : (
                          <Eye className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <SeverityBadge severityClass={screening.predicted_class} />
                    </td>
                    <td className="px-6 py-3.5 font-medium text-slate-700">
                      {(screening.confidence * 100).toFixed(1)}%
                    </td>
                    <td className="px-6 py-3.5 text-slate-500 font-mono">
                      {screening.inference_time_ms} ms
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">
                      {new Date(screening.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        to={`/screening/${screening.id}`}
                        className="text-brand-600 hover:text-brand-800 font-semibold"
                      >
                        Details →
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                    No screenings recorded yet. Upload a fundus scan to populate this table.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;

