import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const EMOJIS = ['✍️','💡','🔥','🌙','🌊','🌸','⚡','🎯','🦋','🌿','🎭','🚀'];

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', content: '', emoji: '✍️' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`/api/posts/${id}`)
      .then(res => setForm({ title: res.data.title, content: res.data.content, emoji: res.data.emoji }))
      .catch(() => setError('Post not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put(`/api/posts/${id}`, form);
      navigate(`/post/${id}`);
    } catch {
      setError('Failed to update post.');
      setSaving(false);
    }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">✏️ Edit Post</h1>
        <p className="page-subtitle">Update your story.</p>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Vibe</label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {EMOJIS.map(e => (
                <button key={e} type="button"
                  onClick={() => setForm(p => ({ ...p, emoji: e }))}
                  style={{
                    fontSize: '1.5rem', padding: '0.4rem',
                    background: form.emoji === e ? 'var(--accent-glow)' : 'transparent',
                    border: `2px solid ${form.emoji === e ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: 8, cursor: 'pointer', transition: 'all 0.15s'
                  }}>{e}</button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-input" value={form.title}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Content *</label>
            <textarea className="form-textarea" value={form.content}
              onChange={e => setForm(p => ({ ...p, content: e.target.value }))} required />
          </div>
          <div className="actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : '💾 Save Changes'}
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => navigate(`/post/${id}`)}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
