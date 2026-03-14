import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const EMOJIS = ['✍️','💡','🔥','🌙','🌊','🌸','⚡','🎯','🦋','🌿','🎭','🚀'];

export default function CreatePost() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', content: '', author: '', emoji: '✍️', tags: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      const res = await axios.post('/api/posts', { ...form, tags });
      navigate(`/post/${res.data.id}`);
    } catch {
      setError('Failed to create post. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">✦ New Post</h1>
        <p className="page-subtitle">Share your thoughts with the world.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Pick a Vibe</label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {EMOJIS.map(e => (
                <button key={e} type="button"
                  onClick={() => setForm(p => ({ ...p, emoji: e }))}
                  style={{
                    fontSize: '1.5rem', padding: '0.4rem', background: form.emoji === e ? 'var(--accent-glow)' : 'transparent',
                    border: `2px solid ${form.emoji === e ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: 8, cursor: 'pointer', transition: 'all 0.15s'
                  }}>{e}</button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-input" placeholder="Give your post a title..." value={form.title}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required />
          </div>

          <div className="form-group">
            <label className="form-label">Your Name</label>
            <input className="form-input" placeholder="Anonymous" value={form.author}
              onChange={e => setForm(p => ({ ...p, author: e.target.value }))} />
          </div>

          <div className="form-group">
            <label className="form-label">Content *</label>
            <textarea className="form-textarea" placeholder="What's on your mind?" value={form.content}
              onChange={e => setForm(p => ({ ...p, content: e.target.value }))} required />
          </div>

          <div className="form-group">
            <label className="form-label">Tags (comma separated)</label>
            <input className="form-input" placeholder="devops, life, tech" value={form.tags}
              onChange={e => setForm(p => ({ ...p, tags: e.target.value }))} />
          </div>

          <div className="actions">
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Publishing...' : '🚀 Publish'}
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => navigate('/')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
