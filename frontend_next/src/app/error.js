'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({ error, reset }) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Next.js Global Error:', error);
  }, [error]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0f', color: '#f8fafc', padding: 24, textAlign: 'center' }}>
      <div style={{ maxWidth: 500 }}>
        <div style={{ width: 80, height: 80, background: 'rgba(239, 68, 68, 0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', color: '#ef4444', fontSize: 40 }}>
          ⚠️
        </div>
        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Something went wrong!</h2>
        <p style={{ color: '#94a3b8', fontSize: 16, marginBottom: 32, lineHeight: 1.6 }}>
          We encountered an unexpected error while loading this page. Our team has been notified.
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
          <button 
            onClick={() => reset()}
            style={{ padding: '12px 24px', background: 'transparent', border: '1px solid #334155', color: 'white', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}
          >
            Try Again
          </button>
          <Link href="/" style={{ display: 'inline-block', padding: '12px 24px', background: '#6366f1', color: 'white', textDecoration: 'none', borderRadius: 8, fontWeight: 600 }}>
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
