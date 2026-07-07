import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Star, UploadCloud } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatusPill from '../components/StatusPill';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../services/socket';

const PRIORITY_COLORS = { urgent: '#D9534F', high: '#E8A33D', medium: '#7C8BA8', low: '#2FA891' };

const ComplaintDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Admin-only: technician list for assignment
  const [technicians, setTechnicians] = useState([]);
  const [selectedTech, setSelectedTech] = useState('');

  // Technician-only: progress note + resolve form state
  const [progressNote, setProgressNote] = useState('');
  const [resolveNote, setResolveNote] = useState('');
  const [resolveImages, setResolveImages] = useState([]);

  // User-only: feedback form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const fetchComplaint = useCallback(async () => {
    try {
      const { data } = await api.get(`/complaints/${id}`);
      setComplaint(data.complaint);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load complaint.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchComplaint();
  }, [fetchComplaint]);

  useEffect(() => {
    if (user.role === 'admin') {
      api.get('/users?role=technician').then(({ data }) => setTechnicians(data.users));
    }
  }, [user.role]);

  // Live-update this complaint if a status change comes through the socket
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const handler = (updated) => {
      if (updated._id === id) fetchComplaint();
    };
    socket.on('complaint:statusUpdate', handler);
    return () => socket.off('complaint:statusUpdate', handler);
  }, [id, fetchComplaint]);

  const handleAssign = async () => {
    if (!selectedTech) return;
    setActionLoading(true);
    try {
      await api.put(`/complaints/${id}/assign`, { technicianId: selectedTech });
      await fetchComplaint();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign technician.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAccept = async () => {
    setActionLoading(true);
    try {
      await api.put(`/technician/complaints/${id}/accept`);
      await fetchComplaint();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to accept task.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleProgress = async () => {
    if (!progressNote.trim()) return;
    setActionLoading(true);
    try {
      await api.put(`/technician/complaints/${id}/progress`, { note: progressNote });
      setProgressNote('');
      await fetchComplaint();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post update.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolve = async () => {
    setActionLoading(true);
    try {
      const fd = new FormData();
      fd.append('note', resolveNote);
      resolveImages.forEach((f) => fd.append('images', f));
      await api.put(`/technician/complaints/${id}/resolve`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await fetchComplaint();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark resolved.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleFeedback = async () => {
    setActionLoading(true);
    try {
      await api.post(`/complaints/${id}/feedback`, { rating, comment });
      await fetchComplaint();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit feedback.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <p className="text-ink-500 text-sm">Loading…</p>
      </DashboardLayout>
    );
  }

  if (!complaint) {
    return (
      <DashboardLayout>
        <p className="text-signal-rose text-sm">{error || 'Complaint not found.'}</p>
      </DashboardLayout>
    );
  }

  const color = PRIORITY_COLORS[complaint.priority] || PRIORITY_COLORS.medium;
  const isOwner = user.role === 'user' && complaint.createdBy?._id === user._id;
  const isAssignedTech =
    user.role === 'technician' && complaint.assignedTechnician?._id === user._id;

  return (
    <DashboardLayout>
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-ink-600 hover:text-ink-900 mb-4"
      >
        <ArrowLeft size={15} /> Back
      </button>

      {error && (
        <div className="text-sm text-signal-rose bg-signal-rose/10 rounded-lg px-3 py-2 mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-3 gap-6">
        {/* Main column */}
        <div className="col-span-2 space-y-6">
          <div className="card overflow-hidden">
            <div className="h-1.5" style={{ background: color }} />
            <div className="p-6">
              <div className="flex items-start justify-between gap-3">
                <h1 className="text-xl font-bold">{complaint.title}</h1>
                <StatusPill status={complaint.status} />
              </div>
              <p className="text-ink-700 mt-3 whitespace-pre-wrap">{complaint.description}</p>

              <div className="flex flex-wrap gap-4 mt-4 text-sm text-ink-600 font-mono">
                <span className="flex items-center gap-1">
                  <MapPin size={14} /> {complaint.location}
                </span>
                <span className="uppercase">{complaint.category}</span>
                <span style={{ color }} className="uppercase font-medium">
                  {complaint.priority} priority
                </span>
              </div>

              {complaint.images?.length > 0 && (
                <div className="flex gap-2 mt-4 flex-wrap">
                  {complaint.images.map((img, i) => (
                    <img
                      key={i}
                      src={img.url}
                      alt={`Complaint attachment ${i + 1}`}
                      className="w-24 h-24 object-cover rounded-lg border border-ink-950/10"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Timeline */}
          <div className="card p-6">
            <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-4">
              Timeline
            </h2>
            <div className="space-y-4">
              {complaint.timeline?.slice().reverse().map((entry, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-ink-950 mt-1.5 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusPill status={entry.status} />
                      <span className="text-xs text-ink-500 font-mono">
                        {new Date(entry.createdAt).toLocaleString()}
                      </span>
                    </div>
                    {entry.note && <p className="text-sm text-ink-700 mt-1">{entry.note}</p>}
                    {entry.updatedBy?.name && (
                      <p className="text-xs text-ink-500 mt-0.5">by {entry.updatedBy.name}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {complaint.completionImages?.length > 0 && (
            <div className="card p-6">
              <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-4">
                Completion proof
              </h2>
              <div className="flex gap-2 flex-wrap">
                {complaint.completionImages.map((img, i) => (
                  <img
                    key={i}
                    src={img.url}
                    alt={`Completion proof ${i + 1}`}
                    className="w-24 h-24 object-cover rounded-lg border border-ink-950/10"
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: role-specific actions */}
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
              People
            </h2>
            <div className="text-sm space-y-2">
              <div>
                <span className="text-ink-500">Reported by</span>
                <p className="font-medium">{complaint.createdBy?.name}</p>
              </div>
              <div>
                <span className="text-ink-500">Technician</span>
                <p className="font-medium">
                  {complaint.assignedTechnician?.name || 'Unassigned'}
                </p>
              </div>
            </div>
          </div>

          {/* Admin: assign technician */}
          {user.role === 'admin' && (
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
                Assign technician
              </h2>
              <select
                className="input-field mb-3"
                value={selectedTech}
                onChange={(e) => setSelectedTech(e.target.value)}
              >
                <option value="">Select technician…</option>
                {technicians.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name} {t.department ? `(${t.department})` : ''}
                  </option>
                ))}
              </select>
              <button
                onClick={handleAssign}
                disabled={!selectedTech || actionLoading}
                className="btn-primary w-full"
              >
                {complaint.assignedTechnician ? 'Reassign' : 'Assign'}
              </button>
            </div>
          )}

          {/* Technician actions */}
          {isAssignedTech && complaint.status === 'assigned' && (
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
                Accept task
              </h2>
              <button onClick={handleAccept} disabled={actionLoading} className="btn-primary w-full">
                Accept & start work
              </button>
            </div>
          )}

          {isAssignedTech && complaint.status === 'in-progress' && (
            <>
              <div className="card p-5">
                <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
                  Post progress update
                </h2>
                <textarea
                  className="input-field mb-3"
                  rows={3}
                  value={progressNote}
                  onChange={(e) => setProgressNote(e.target.value)}
                  placeholder="e.g. Parts ordered, ETA tomorrow"
                />
                <button
                  onClick={handleProgress}
                  disabled={!progressNote.trim() || actionLoading}
                  className="btn-secondary w-full"
                >
                  Post update
                </button>
              </div>

              <div className="card p-5">
                <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
                  Mark resolved
                </h2>
                <textarea
                  className="input-field mb-3"
                  rows={2}
                  value={resolveNote}
                  onChange={(e) => setResolveNote(e.target.value)}
                  placeholder="Resolution summary (optional)"
                />
                <label className="flex items-center gap-2 border border-dashed border-ink-950/20 rounded-lg px-3 py-4 justify-center cursor-pointer hover:border-signal-amber transition-colors mb-3">
                  <UploadCloud size={16} className="text-ink-500" />
                  <span className="text-xs text-ink-600">Upload completion photos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={(e) => setResolveImages(Array.from(e.target.files).slice(0, 5))}
                  />
                </label>
                {resolveImages.length > 0 && (
                  <p className="text-xs text-ink-500 mb-3">{resolveImages.length} file(s) selected</p>
                )}
                <button onClick={handleResolve} disabled={actionLoading} className="btn-primary w-full">
                  Mark as resolved
                </button>
              </div>
            </>
          )}

          {/* User: feedback form */}
          {isOwner && complaint.status === 'resolved' && !complaint.feedback && (
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
                Rate the resolution
              </h2>
              <div className="flex gap-1 mb-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} onClick={() => setRating(n)}>
                    <Star
                      size={22}
                      className={n <= rating ? 'fill-signal-amber text-signal-amber' : 'text-ink-950/20'}
                    />
                  </button>
                ))}
              </div>
              <textarea
                className="input-field mb-3"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Any comments? (optional)"
              />
              <button onClick={handleFeedback} disabled={actionLoading} className="btn-primary w-full">
                Submit feedback
              </button>
            </div>
          )}

          {complaint.feedback && (
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
                Feedback
              </h2>
              <div className="flex gap-0.5 mb-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={16}
                    className={
                      n <= complaint.feedback.rating
                        ? 'fill-signal-amber text-signal-amber'
                        : 'text-ink-950/20'
                    }
                  />
                ))}
              </div>
              {complaint.feedback.comment && (
                <p className="text-sm text-ink-700">{complaint.feedback.comment}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ComplaintDetail;
