import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function RegisterPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)', padding: 20 }}>
      <motion.div className="glass-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%', maxWidth: 420, padding: 40, textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🎓</div>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Create Your Account</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 32, fontSize: 14 }}>
          Register to enroll in courses and track your progress.
        </p>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 14 }}>
          Contact the academy admin to get your student account created, or{' '}
          <Link to="/login" style={{ color: 'var(--color-primary)' }}>log in here</Link>.
        </p>
      </motion.div>
    </div>
  );
}
