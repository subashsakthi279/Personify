import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import PostCard from '../components/PostCard';

export default function TagPage() {
  const { tag } = useParams();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`/api/tags/${tag}/posts`)
      .then(res => setPosts(res.data))
      .finally(() => setLoading(false));
  }, [tag]);

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>← Back</button>
      </div>
      <div className="page-header">
        <h1 className="page-title">🏷️ #{tag}</h1>
        <p className="page-subtitle">{posts.length} post{posts.length !== 1 ? 's' : ''} tagged with #{tag}</p>
      </div>
      {loading && <div className="spinner" />}
      {!loading && posts.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <p>No posts found for #{tag}</p>
        </div>
      )}
      {posts.map(post => <PostCard key={post.id} post={post} />)}
    </div>
  );
}
