import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">✦ Personify</Link>
      <div className="navbar-links">
        <Link to="/" className="btn btn-ghost btn-sm">Home</Link>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/create')}>
          + New Post
        </button>
      </div>
    </nav>
  );
}
