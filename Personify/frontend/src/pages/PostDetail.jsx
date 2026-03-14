import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState({ author: '', content: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchPost = () => {
    axios.get(`/api/posts/${id}`)
      .then(res => setPost(res.data))
      .catch(() => setError('Post not found.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPost(); }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    await axios.delete(`/api/posts/${id}`);
    navigate('/');
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.content.trim()) return;
    setSubmitting(true);
    try {
      await axios.post('/api/comments', { post_id: id, ...comment });
      setComment({ author: '', content: '' });
      fetchPost();
    } catch {
      setError('Failed to post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (cid) => {
    await axios.delete(`/api/comments/${cid}`);
    fetchPost();
  };

  if (loading) return <div className="spinner" />;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!post) return null;

  const date = new Date(post.created_at).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>← Back</button>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{post.emoji}</div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '0.75rem' }}>{post.title}</h1>
        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          <span style={{ color: 'var(--accent-light)', fontWeight: 700 }}>@{post.author}</span>
          <span>{date}</span>
        </div>
        {post.tags && post.tags.length > 0 && (
          <div className="tags" style={{ marginBottom: '1.5rem' }}>
            {post.tags.map(tag => <Link key={tag} to={`/tag/${tag}`} className="tag">#{tag}</Link>)}
          </div>
        )}
        <hr className="divider" />
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{post.content}</p>
        <hr className="divider" />
        <div className="actions">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/edit/${id}`)}>✏️ Edit</button>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>🗑️ Delete</button>
        </div>
      </div>

      {/* Comments */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>
          💬 Comments ({post.comments?.length || 0})
        </h2>
        {post.comments?.length === 0 && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No comments yet. Start the conversation!</p>
        )}
        {post.comments?.map(c => (
          <div key={c.id} className="comment">
            <div className="comment-author">@{c.author}</div>
            <div className="comment-content">{c.content}</div>
            <button className="btn btn-danger btn-sm" style={{ marginTop: '0.5rem' }} onClick={() => handleDeleteComment(c.id)}>Delete</button>
          </div>
        ))}
      </div>

      {/* Add Comment */}
      <div className="card">
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Add a Comment</h3>
        <form onSubmit={handleComment}>
          <div className="form-group">
            <label className="form-label">Your Name</label>
            <input className="form-input" placeholder="Anonymous" value={comment.author} onChange={e => setComment(p => ({ ...p, author: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Comment</label>
            <textarea className="form-textarea" style={{ minHeight: 100 }} placeholder="Share your thoughts..." value={comment.content} onChange={e => setComment(p => ({ ...p, content: e.target.value }))} required />
          </div>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Posting...' : 'Post Comment'}
          </button>
        </form>
      </div>
    </div>
  );
}
