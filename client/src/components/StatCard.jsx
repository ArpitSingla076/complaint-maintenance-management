import React from 'react';

const StatCard = ({ label, value, icon: Icon, accent = '#111A2E', suffix }) => (
  <div className="card p-5 card-hover relative overflow-hidden">
    <div
      className="absolute -right-4 -top-4 w-20 h-20 rounded-full opacity-[0.07]"
      style={{ background: accent }}
    />
    <div className="flex items-center justify-between relative">
      <p className="text-xs font-mono text-ink-500 uppercase tracking-wide">{label}</p>
      {Icon && (
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: `${accent}15` }}
        >
          <Icon size={15} style={{ color: accent }} />
        </div>
      )}
    </div>
    <p className="text-3xl font-display font-bold mt-2 relative" style={{ color: accent }}>
      {value}
      {suffix && <span className="text-sm font-body text-ink-500 ml-1">{suffix}</span>}
    </p>
  </div>
);

export default StatCard;
