import React, { useEffect, useState } from 'react';
import { FilterX } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import ComplaintTicket from '../../components/ComplaintTicket';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';

const STATUS_OPTIONS = ['all', 'pending', 'assigned', 'in-progress', 'resolved', 'closed'];

const MyComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const query = status === 'all' ? '' : `?status=${status}`;
    api
      .get(`/complaints${query}`)
      .then(({ data }) => setComplaints(data.complaints))
      .finally(() => setLoading(false));
  }, [status]);

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My complaints</h1>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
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

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 rounded-xl" />
          ))}
        </div>
      ) : complaints.length === 0 ? (
        <EmptyState icon={FilterX} title="No complaints match this filter" />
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

export default MyComplaints;
