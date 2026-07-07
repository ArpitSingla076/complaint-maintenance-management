import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(`/${user.role}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="card p-8 space-y-4 fade-in">
        <div className="mb-2">
          <h1 className="text-xl font-bold">Welcome back</h1>
          <p className="text-sm text-ink-500 mt-1">Sign in to your console.</p>
        </div>

        {error && (
          <div className="text-sm text-signal-rose bg-signal-rose/10 rounded-lg px-3 py-2 fade-in">
            {error}
          </div>
        )}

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
          <label className="text-xs font-medium text-ink-700 block mb-1.5">Password</label>
          <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500/50" />
            <input
              type="password"
              required
              className="input-field pl-9"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 !mt-6">
          <LogIn size={16} />
          {loading ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="text-sm text-ink-600 text-center pt-2">
          New here?{' '}
          <Link to="/register" className="text-signal-amber font-medium hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Login;
