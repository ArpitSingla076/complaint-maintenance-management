import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import Logo from './Logo';

const FEATURES = [
  'Track every complaint status in real time',
  'Photo proof at submission and on resolution',
  'Technicians notified the moment work is assigned',
];

const AuthLayout = ({ children }) => (
  <div className="min-h-screen flex bg-ink-950">
    {/* Left brand panel - hidden on small screens */}
    <div className="hidden lg:flex lg:w-[46%] relative overflow-hidden flex-col justify-between p-12">
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />
      <div
        className="absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-20"
        style={{ background: 'radial-gradient(circle, #E8A33D, transparent 70%)' }}
      />

      <div className="relative flex items-center gap-3">
        <Logo size={36} />
        <span className="font-display font-extrabold text-2xl text-white tracking-tight">
          UpKeep
        </span>
      </div>

      <div className="relative">
        <h1 className="font-display text-3xl font-bold text-white leading-tight mb-6">
          Maintenance, tracked end to end — not lost in a chat thread.
        </h1>
        <div className="space-y-3">
          {FEATURES.map((f) => (
            <div key={f} className="flex items-start gap-3 text-white/70 text-sm">
              <CheckCircle2 size={18} className="text-signal-amber shrink-0 mt-0.5" />
              {f}
            </div>
          ))}
        </div>
      </div>

      <p className="relative text-white/30 text-xs font-mono">
        Built for colleges, hostels, offices, and apartment societies.
      </p>
    </div>

    {/* Right form panel */}
    <div className="flex-1 flex items-center justify-center px-4 py-10 bg-paper lg:rounded-l-[2rem]">
      <div className="w-full max-w-sm">
        <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
          <Logo size={32} />
          <span className="font-display font-extrabold text-xl tracking-tight">UpKeep</span>
        </div>
        {children}
      </div>
    </div>
  </div>
);

export default AuthLayout;
