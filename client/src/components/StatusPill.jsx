import React from 'react';

const STATUS_STYLES = {
  pending: 'bg-signal-slate/15 text-ink-700',
  assigned: 'bg-signal-amber/15 text-signal-amber',
  'in-progress': 'bg-blue-500/15 text-blue-700',
  resolved: 'bg-signal-teal/15 text-signal-teal',
  closed: 'bg-ink-950/10 text-ink-600',
  reopened: 'bg-signal-rose/15 text-signal-rose',
};

const DOT_COLORS = {
  pending: '#7C8BA8',
  assigned: '#E8A33D',
  'in-progress': '#3B82F6',
  resolved: '#2FA891',
  closed: '#111A2E',
  reopened: '#D9534F',
};

const StatusPill = ({ status }) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium font-mono uppercase tracking-wide whitespace-nowrap ${
      STATUS_STYLES[status] || 'bg-ink-950/10 text-ink-600'
    }`}
  >
    <span
      className="w-1.5 h-1.5 rounded-full shrink-0"
      style={{ background: DOT_COLORS[status] || '#7C8BA8' }}
    />
    {status?.replace('-', ' ')}
  </span>
);

export default StatusPill;
