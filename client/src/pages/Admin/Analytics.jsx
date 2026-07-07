import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';

const CATEGORY_COLORS = ['#E8A33D', '#2FA891', '#7C8BA8', '#D9534F', '#334066', '#111A2E', '#5B7DB1', '#B78846'];

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const Analytics = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/analytics/dashboard').then(({ data }) => setStats(data));
  }, []);

  if (!stats) {
    return (
      <DashboardLayout>
        <p className="text-ink-500 text-sm">Loading…</p>
      </DashboardLayout>
    );
  }

  const monthlyData = stats.monthlyTrend.map((m) => ({
    name: `${MONTH_NAMES[m._id.month - 1]} ${m._id.year}`,
    complaints: m.count,
  }));

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold mb-1">Analytics</h1>
      <p className="text-ink-600 text-sm mb-8">
        Trends and technician performance across all complaints.
      </p>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-4">
            Complaints by status
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.statusBreakdown.map((s) => ({ name: s._id, count: s.count }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#0B122010" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fontFamily: 'IBM Plex Mono' }} />
              <YAxis tick={{ fontSize: 12, fontFamily: 'IBM Plex Mono' }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#E8A33D" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-4">
            Complaints by category
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={stats.categoryBreakdown.map((c) => ({ name: c._id, value: c.count }))}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label={({ name }) => name}
              >
                {stats.categoryBreakdown.map((_, i) => (
                  <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card p-6 mb-6">
        <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-4">
          Complaint volume, last 6 months
        </h2>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#0B122010" />
            <XAxis dataKey="name" tick={{ fontSize: 12, fontFamily: 'IBM Plex Mono' }} />
            <YAxis tick={{ fontSize: 12, fontFamily: 'IBM Plex Mono' }} allowDecimals={false} />
            <Tooltip />
            <Line type="monotone" dataKey="complaints" stroke="#111A2E" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-ink-950/5">
          <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide">
            Technician performance
          </h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-ink-950/5 text-left text-xs uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-4 py-3">Technician</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Assigned</th>
              <th className="px-4 py-3">Resolved</th>
              <th className="px-4 py-3">Resolution rate</th>
            </tr>
          </thead>
          <tbody>
            {stats.technicianPerformance.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-ink-500" colSpan={5}>
                  No assignments yet.
                </td>
              </tr>
            ) : (
              stats.technicianPerformance.map((t) => (
                <tr key={t.technicianId} className="border-t border-ink-950/5">
                  <td className="px-4 py-3 font-medium">{t.name}</td>
                  <td className="px-4 py-3 text-ink-600">{t.department || '—'}</td>
                  <td className="px-4 py-3 font-mono">{t.totalAssigned}</td>
                  <td className="px-4 py-3 font-mono">{t.resolved}</td>
                  <td className="px-4 py-3 font-mono text-signal-teal">
                    {t.totalAssigned > 0 ? Math.round((t.resolved / t.totalAssigned) * 100) : 0}%
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
