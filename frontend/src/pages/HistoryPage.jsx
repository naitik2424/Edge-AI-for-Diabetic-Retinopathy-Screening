import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  History as HistoryIcon,
  Search,
  Filter,
  Trash2,
  Eye,
  RefreshCw,
  PlusCircle,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { getHistory, deleteScreeningById, getImageUrl } from '../services/api';
import SeverityBadge from '../components/SeverityBadge';
import DisclaimerBanner from '../components/DisclaimerBanner';

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All Severities' },
  { value: '0', label: '0: No DR' },
  { value: '1', label: '1: Mild DR' },
  { value: '2', label: '2: Moderate DR' },
  { value: '3', label: '3: Severe DR' },
  { value: '4', label: '4: Proliferative DR' },
];

const HistoryPage = () => {
  const [screenings, setScreenings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (selectedCategory !== 'all') {
        params.category = parseInt(selectedCategory, 10);
      }
      const data = await getHistory(params);
      setScreenings(data);
    } catch (err) {
      console.error('Failed to load screening history:', err);
      setError('Unable to load history records from SQLite database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [selectedCategory]);

  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete screening record #${id}?`)) {
      return;
    }

    try {
      setDeletingId(id);
      await deleteScreeningById(id);
      setScreenings((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      alert('Failed to delete screening record.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredScreenings = screenings.filter((s) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const matchesId = s.id.toString().includes(query);
    const matchesLabel = s.predicted_label?.toLowerCase().includes(query);
    const matchesRef = s.image_reference?.toLowerCase().includes(query);
    return matchesId || matchesLabel || matchesRef;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight flex items-center space-x-3">
            <HistoryIcon className="w-7 h-7 text-brand-600" />
            <span>Screening History</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Search, filter, inspect, and manage past retinal fundus screenings.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchHistory}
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

      {/* Search and Filters Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ID or category..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
        </div>

        {/* Category Select Filter */}
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
          {error}
        </div>
      )}

      {/* History Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5 font-semibold">Screening ID</th>
                <th className="px-6 py-3.5 font-semibold">Thumbnail</th>
                <th className="px-6 py-3.5 font-semibold">Severity Category</th>
                <th className="px-6 py-3.5 font-semibold">Confidence</th>
                <th className="px-6 py-3.5 font-semibold">Inference Latency</th>
                <th className="px-6 py-3.5 font-semibold">Model Version</th>
                <th className="px-6 py-3.5 font-semibold">Date & Time</th>
                <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-brand-600" />
                    <span>Loading screenings...</span>
                  </td>
                </tr>
              ) : filteredScreenings.length > 0 ? (
                filteredScreenings.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-3.5 font-mono font-bold text-slate-900">
                      #{s.id}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center">
                        {s.image_url ? (
                          <img
                            src={getImageUrl(s.image_url)}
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
                      <SeverityBadge severityClass={s.predicted_class} />
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-slate-800">
                      {(s.confidence * 100).toFixed(1)}%
                    </td>
                    <td className="px-6 py-3.5 font-mono text-slate-500">
                      {s.inference_time_ms} ms
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">
                      {s.model_version}
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">
                      {new Date(s.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-3.5 text-right space-x-2">
                      <Link
                        to={`/screening/${s.id}`}
                        className="text-brand-600 hover:text-brand-800 font-semibold"
                      >
                        View
                      </Link>
                      <button
                        onClick={() => handleDelete(s.id)}
                        disabled={deletingId === s.id}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                        title="Delete screening"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    <HistoryIcon className="w-8 h-8 mx-auto mb-2 opacity-50 text-slate-300" />
                    <p>No screening records found matching your filters.</p>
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

export default HistoryPage;

