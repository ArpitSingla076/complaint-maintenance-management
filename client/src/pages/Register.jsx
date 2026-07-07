import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, User, Mail, Phone, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await register(form);
      navigate(`/${user.role}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="card p-8 space-y-4 fade-in">
        <div className="mb-2">
          <h1 className="text-xl font-bold">Create your account</h1>
          <p className="text-sm text-ink-500 mt-1">Log an issue in under a minute.</p>
        </div>

        {error && (
          <div className="text-sm text-signal-rose bg-signal-rose/10 rounded-lg px-3 py-2 fade-in">
            {error}
          </div>
        )}

        <div>
          <label className="text-xs font-medium text-ink-700 block mb-1.5">Full name</label>
          <div className="relative">
            <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500/50" />
            <input
              required
              className="input-field pl-9"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Jordan Lee"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-ink-700 block mb-1.5">Email</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500/50" />
            <input
              type="email"
              required
              className="input-field pl-9"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@organization.com"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-ink-700 block mb-1.5">Phone (optional)</label>
          <div className="relative">
            <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500/50" />
            <input
              className="input-field pl-9"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+1 555 000 0000"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-ink-700 block mb-1.5">Password</label>
          <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500/50" />
            <input
              type="password"
              required
              minLength={6}
              className="input-field pl-9"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 6 characters"
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 !mt-6">
          <UserPlus size={16} />
          {loading ? 'Creating account…' : 'Create account'}
        </button>

        <p className="text-sm text-ink-600 text-center pt-2">
          Already have an account?{' '}
          <Link to="/login" className="text-signal-amber font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Register;
