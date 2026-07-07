import React from 'react';
import { Link } from 'react-router-dom';
import { Inbox } from 'lucide-react';

const EmptyState = ({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  message,
  ctaLabel,
  ctaTo,
}) => (
  <div className="card p-12 text-center fade-in">
    <div className="w-12 h-12 rounded-full bg-ink-950/[0.04] flex items-center justify-center mx-auto mb-4">
      <Icon size={22} className="text-ink-950/25" />
    </div>
    <p className="text-ink-800 font-medium">{title}</p>
    {message && <p className="text-ink-500 text-sm mt-1 max-w-xs mx-auto">{message}</p>}
    {ctaLabel && ctaTo && (
      <Link to={ctaTo} className="btn-primary inline-block mt-5">
        {ctaLabel}
      </Link>
    )}
  </div>
);

export default EmptyState;
