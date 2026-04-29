import React from 'react';

/**
 * Full-screen loading screen shown while the tenant data is being fetched.
 */
export default function LoadingScreen() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: '#0f0e17', gap: 20,
    }}>
      {/* Pulsing logo */}
      <div style={{
        width: 64, height: 64, borderRadius: 16,
        background: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 28, animation: 'pulse 1.5s ease-in-out infinite',
      }}>
        🎓
      </div>
      <div style={{
        width: 200, height: 4, background: '#1a1929', borderRadius: 99, overflow: 'hidden',
      }}>
        <div style={{
          height: '100%', background: 'linear-gradient(90deg, #6366f1, #0ea5e9)',
          borderRadius: 99, animation: 'loading-bar 1.5s ease-in-out infinite',
        }} />
      </div>
      <style>{`
        @keyframes loading-bar {
          0% { width: 0%; margin-left: 0; }
          50% { width: 70%; margin-left: 15%; }
          100% { width: 0%; margin-left: 100%; }
        }
      `}</style>
    </div>
  );
}
