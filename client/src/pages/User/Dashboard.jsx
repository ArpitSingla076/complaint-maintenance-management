import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, ListTodo, CheckCircle2, Inbox as InboxIcon, FileStack } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import ComplaintTicket from '../../components/ComplaintTicket';
import StatCard from '../../components/StatCard';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const UserDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/complaints?limit=5')
      .then(({ data }) => setComplaints(data.complaints))
      .finally(() => setLoading(false));
  }, []);

  const openCount = complaints.filter((c) => !['resolved', 'closed'].includes(c.status)).length;
  const resolvedCount = complaints.filter((c) => ['resolved', 'closed'].includes(c.status)).length;

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {user.name.split(' ')[0]}</h1>
          <p className="text-ink-600 text-sm mt-1">Here's what's happening with your complaints.</p>
        </div>
        <Link to="/user/new" className="btn-primary flex items-center gap-2">
          <PlusCircle size={17} /> New Complaint
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard label="Open" value={openCount} icon={ListTodo} accent="#E8A33D" />
        <StatCard label="Resolved" value={resolvedCount} icon={CheckCircle2} accent="#2FA891" />
        <StatCard label="Total" value={complaints.length} icon={FileStack} accent="#111A2E" />
      </div>

      <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
        Recent complaints
      </h2>
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 rounded-xl" />
          ))}
        </div>
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={InboxIcon}
          title="No complaints yet"
          message="Submit your first maintenance request to get started."
          ctaLabel="Submit a complaint"
          ctaTo="/user/new"
        />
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

export default UserDashboard;
