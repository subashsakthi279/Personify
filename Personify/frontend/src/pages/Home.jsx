import React, { useEffect, useState } from 'react';
import axios from 'axios';
import PostCard from '../components/PostCard';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    axios.get('/api/posts')
      .then(res => setPosts(res.data))
      .catch(() => setError('Could not load posts. Is the backend running?'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = posts.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.author.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">✦ Your Stories</h1>
        <p className="page-subtitle">A personal space to share thoughts, ideas, and moments.</p>
      </div>

      <div className="form-group">
        <input
          className="form-input"
          placeholder="🔍 Search posts or authors..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading && <div className="spinner" />}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <p>{search ? 'No posts match your search.' : 'No posts yet. Be the first to write!'}</p>
        </div>
      )}

      {filtered.map(post => <PostCard key={post.id} post={post} />)}
    </div>
  );
}
