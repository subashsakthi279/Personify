import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function PostCard({ post }) {
  const navigate = useNavigate();
  const excerpt = post.content.length > 120 ? post.content.slice(0, 120) + '...' : post.content;
  const date = new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="card post-card" onClick={() => navigate(`/post/${post.id}`)}>
      <div className="post-card-emoji">{post.emoji || '✍️'}</div>
      <div className="post-card-title">{post.title}</div>
      <div className="post-card-excerpt">{excerpt}</div>
      <div className="post-card-meta">
        <span className="post-card-author">@{post.author}</span>
        <span>{date}</span>
      </div>
      {post.tags && post.tags.length > 0 && (
        <div className="tags">
          {post.tags.map(tag => (
            <Link key={tag} to={`/tag/${tag}`} className="tag" onClick={e => e.stopPropagation()}>
              #{tag}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
