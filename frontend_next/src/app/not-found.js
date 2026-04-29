'use client';

import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0f', color: '#f8fafc', padding: 24, textAlign: 'center' }}>
      <div style={{ maxWidth: 500 }}>
        <h1 style={{ fontSize: 120, fontWeight: 900, background: 'linear-gradient(to right, #6366f1, #a855f7)', WebkitBackgroundClip: 'text', color: 'transparent', margin: 0, lineHeight: 1 }}>
          404
        </h1>
        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Page Not Found</h2>
        <p style={{ color: '#94a3b8', fontSize: 16, marginBottom: 32, lineHeight: 1.6 }}>
          Oops! The course or page you are looking for doesn't exist. It might have been moved or deleted by the instructor.
        </p>
        <Link href="/" style={{ display: 'inline-block', padding: '12px 24px', background: '#6366f1', color: 'white', textDecoration: 'none', borderRadius: 8, fontWeight: 600, transition: '0.2s', boxShadow: '0 4px 14px rgba(99,102,241,0.4)' }}>
          Return Home
        </Link>
      </div>
    </div>
  );
}
