import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Clock, Wrench, Zap, Droplet, Hammer, Sparkles, Monitor, Wind, Shield, HelpCircle } from 'lucide-react';
import StatusPill from './StatusPill';

const PRIORITY_COLORS = {
  urgent: '#D9534F',
  high: '#E8A33D',
  medium: '#7C8BA8',
  low: '#2FA891',
};

const CATEGORY_ICONS = {
  electrical: Zap,
  plumbing: Droplet,
  carpentry: Hammer,
  housekeeping: Sparkles,
  IT: Monitor,
  HVAC: Wind,
  security: Shield,
  other: HelpCircle,
};

const timeAgo = (dateStr) => {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

// Signature element: a "ticket stub" card - left edge shows a perforation-style
// priority bar, echoing the paper work-order registers this app replaces.
const ComplaintTicket = ({ complaint }) => {
  const navigate = useNavigate();
  const color = PRIORITY_COLORS[complaint.priority] || PRIORITY_COLORS.medium;
  const CategoryIcon = CATEGORY_ICONS[complaint.category] || HelpCircle;

  return (
    <button
      onClick={() => navigate(`/complaints/${complaint._id}`)}
      className="card card-hover w-full text-left flex overflow-hidden group"
    >
      <div
        className="w-1.5 shrink-0 self-stretch"
        style={{
          background: `repeating-linear-gradient(180deg, ${color} 0 6px, transparent 6px 10px)`,
        }}
      />
      <div className="flex-1 p-4 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: `${color}15` }}
            >
              <CategoryIcon size={14} style={{ color }} />
            </div>
            <h3 className="font-display font-semibold text-ink-950 truncate group-hover:text-signal-amber transition-colors">
              {complaint.title}
            </h3>
          </div>
          <StatusPill status={complaint.status} />
        </div>
        <p className="text-sm text-ink-600 mt-2 line-clamp-2 pl-9">{complaint.description}</p>
        <div className="flex flex-wrap items-center gap-3 mt-3 pl-9 text-xs text-ink-500 font-mono">
          <span className="flex items-center gap-1">
            <MapPin size={13} /> {complaint.location}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={13} /> {timeAgo(complaint.createdAt)}
          </span>
          {complaint.assignedTechnician?.name && (
            <span className="flex items-center gap-1">
              <Wrench size={13} /> {complaint.assignedTechnician.name}
            </span>
          )}
          <span
            className="ml-auto uppercase tracking-wide font-semibold px-2 py-0.5 rounded-full"
            style={{ color, background: `${color}12` }}
          >
            {complaint.priority}
          </span>
        </div>
      </div>
    </button>
  );
};

export default ComplaintTicket;
