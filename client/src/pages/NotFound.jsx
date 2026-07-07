import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-paper">
    <div className="text-center">
      <p className="font-mono text-signal-amber text-sm mb-2">404</p>
      <h1 className="text-2xl font-bold mb-3">Page not found</h1>
      <p className="text-ink-600 mb-6">The page you're looking for doesn't exist.</p>
      <Link to="/login" className="btn-primary inline-block">
        Back to sign in
      </Link>
    </div>
  </div>
);

export default NotFound;
