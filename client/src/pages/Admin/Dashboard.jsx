import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileStack, AlarmClock, Timer, Star, PartyPopper } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import ComplaintTicket from '../../components/ComplaintTicket';
import StatCard from '../../components/StatCard';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';

const AdminOverview = () => {
  const [stats, setStats] = useState(null);
  const [pendingComplaints, setPendingComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/dashboard'),
      api.get('/complaints?status=pending&limit=6'),
    ])
      .then(([statsRes, complaintsRes]) => {
        setStats(statsRes.data);
        setPendingComplaints(complaintsRes.data.complaints);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats) {
    return (
      <DashboardLayout>
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-24 rounded-xl" />
          ))}
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 rounded-xl" />
          ))}
        </div>
      </DashboardLayout>
    );
  }

  const statusMap = Object.fromEntries(stats.statusBreakdown.map((s) => [s._id, s.count]));

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Operations overview</h1>
          <p className="text-ink-600 text-sm mt-1">Everything happening across the organization.</p>
        </div>
        <Link to="/admin/analytics" className="btn-secondary">
          View full analytics
        </Link>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard label="Total complaints" value={stats.totalComplaints} icon={FileStack} accent="#111A2E" />
        <StatCard
          label="Pending triage"
          value={statusMap.pending || 0}
          icon={AlarmClock}
          accent="#E8A33D"
        />
        <StatCard
          label="Avg resolution"
          value={stats.avgResolutionHours.toFixed(1)}
          suffix="hrs"
          icon={Timer}
          accent="#3B82F6"
        />
        <StatCard
          label="Avg rating"
          value={stats.avgFeedbackRating.toFixed(1)}
          suffix="/5"
          icon={Star}
          accent="#2FA891"
        />
      </div>

      <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
        Needs assignment
      </h2>
      {pendingComplaints.length === 0 ? (
        <EmptyState
          icon={PartyPopper}
          title="Nothing pending triage"
          message="Great work staying on top of it."
        />
      ) : (
        <div className="space-y-3">
          {pendingComplaints.map((c) => (
            <ComplaintTicket key={c._id} complaint={c} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminOverview;
