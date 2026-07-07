import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, X } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';

const CATEGORIES = [
  'electrical',
  'plumbing',
  'carpentry',
  'housekeeping',
  'IT',
  'HVAC',
  'security',
  'other',
];

const NewComplaint = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'electrical',
    location: '',
    priority: 'medium',
  });
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleFiles = (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    setImages(files);
  };

  const removeImage = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title || !form.description || !form.location) {
      setError('Please fill in title, description and location.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, val]) => fd.append(key, val));
      images.forEach((file) => fd.append('images', file));

      const { data } = await api.post('/complaints', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/complaints/${data.complaint._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold mb-1">Submit a complaint</h1>
        <p className="text-ink-600 text-sm mb-6">
          Give as much detail as you can — it helps us route this to the right technician faster.
        </p>

        <form onSubmit={handleSubmit} className="card p-6 space-y-5">
          {error && (
            <div className="text-sm text-signal-rose bg-signal-rose/10 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-ink-700 block mb-1">Title</label>
            <input
              className="input-field"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Leaking pipe under sink"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-ink-700 block mb-1">Category</label>
              <select
                className="input-field"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-ink-700 block mb-1">Priority</label>
              <select
                className="input-field"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-ink-700 block mb-1">Location</label>
            <input
              className="input-field"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. Block C, Room 214"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-ink-700 block mb-1">Description</label>
            <textarea
              rows={4}
              className="input-field"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the issue in detail…"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-ink-700 block mb-1">
              Photos (optional, up to 5)
            </label>
            <label className="flex items-center gap-2 border border-dashed border-ink-950/20 rounded-lg px-4 py-6 justify-center cursor-pointer hover:border-signal-amber transition-colors">
              <UploadCloud size={18} className="text-ink-500" />
              <span className="text-sm text-ink-600">Click to upload images</span>
              <input type="file" accept="image/*" multiple hidden onChange={handleFiles} />
            </label>
            {images.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {images.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1 bg-ink-950/5 text-xs px-2 py-1 rounded-full"
                  >
                    {file.name}
                    <button type="button" onClick={() => removeImage(idx)}>
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Submitting…' : 'Submit complaint'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default NewComplaint;
