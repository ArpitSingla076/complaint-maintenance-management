import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import ComplaintTicket from '../../components/ComplaintTicket';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';
import { Download, FilterX } from 'lucide-react';

const STATUS_OPTIONS = ['all', 'pending', 'assigned', 'in-progress', 'resolved', 'closed'];
const CATEGORY_OPTIONS = [
  'all',
  'electrical',
  'plumbing',
  'carpentry',
  'housekeeping',
  'IT',
  'HVAC',
  'security',
  'other',
];

const AllComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status !== 'all') params.set('status', status);
    if (category !== 'all') params.set('category', category);
    params.set('limit', '50');

    api
      .get(`/complaints?${params.toString()}`)
      .then(({ data }) => setComplaints(data.complaints))
      .finally(() => setLoading(false));
  }, [status, category]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const response = await api.get('/analytics/report', {
        params: status !== 'all' ? { status } : {},
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'complaints_report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed', err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">All complaints</h1>
        <button onClick={handleExport} disabled={exporting} className="btn-secondary flex items-center gap-2">
          <Download size={16} />
          {exporting ? 'Exporting…' : 'Export CSV report'}
        </button>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <div>
          <p className="text-xs text-ink-500 mb-1.5">Status</p>
          <div className="flex gap-2 flex-wrap">
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-wide transition-all duration-150 ${
                  status === s
                    ? 'bg-ink-950 text-white shadow-sm'
                    : 'bg-white text-ink-600 border border-ink-950/10 hover:border-ink-950/30'
                }`}
              >
                {s.replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-6">
        <p className="text-xs text-ink-500 mb-1.5">Category</p>
        <select
          className="input-field max-w-xs"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-24 rounded-xl" />
          ))}
        </div>
      ) : complaints.length === 0 ? (
        <EmptyState icon={FilterX} title="No complaints match these filters" />
      ) : (
        <div className="space-y-3">
          {complaints.map((c) => (
            <ComplaintTicket key={c._id} complaint={c} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default AllComplaints;
