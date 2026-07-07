import React, { useEffect, useState } from 'react';
import { Hourglass, Activity, CheckCircle2, PartyPopper } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import ComplaintTicket from '../../components/ComplaintTicket';
import StatCard from '../../components/StatCard';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const TechnicianDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/technician/complaints')
      .then(({ data }) => setComplaints(data.complaints))
      .finally(() => setLoading(false));
  }, []);

  const pending = complaints.filter((c) => c.status === 'assigned');
  const active = complaints.filter((c) => c.status === 'in-progress');
  const done = complaints.filter((c) => ['resolved', 'closed'].includes(c.status));

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold mb-1">Welcome, {user.name.split(' ')[0]}</h1>
      <p className="text-ink-600 text-sm mb-8">Your assigned work orders, prioritized.</p>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard label="Awaiting acceptance" value={pending.length} icon={Hourglass} accent="#E8A33D" />
        <StatCard label="In progress" value={active.length} icon={Activity} accent="#3B82F6" />
        <StatCard label="Completed" value={done.length} icon={CheckCircle2} accent="#2FA891" />
      </div>

      <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
        Needs your attention
      </h2>
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 rounded-xl" />
          ))}
        </div>
      ) : [...pending, ...active].length === 0 ? (
        <EmptyState
          icon={PartyPopper}
          title="You're all caught up"
          message="No pending tasks right now — new assignments will show up here in real time."
        />
      ) : (
        <div className="space-y-3">
          {[...pending, ...active].map((c) => (
            <ComplaintTicket key={c._id} complaint={c} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default TechnicianDashboard;
