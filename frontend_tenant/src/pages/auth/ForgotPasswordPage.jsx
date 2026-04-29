import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../api/axios';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const mutation = useMutation({
    mutationFn: () => api.post('/auth/forgot-password', { email }),
    onSuccess: () => setSent(true),
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to send email.'),
  });

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)', padding: 20 }}>
      <motion.div className="glass-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%', maxWidth: 420, padding: 40 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Reset Password</h1>
        {sent ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>📧</div>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: 20 }}>
              If this email exists in our system, a reset link has been sent.
            </p>
            <Link to="/login" className="btn btn-primary">Back to Login</Link>
          </div>
        ) : (
          <>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: 24, fontSize: 14 }}>
              Enter your email and we'll send you a reset link.
            </p>
            <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-input" placeholder="you@example.com" required
                  value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}
                disabled={mutation.isPending}>
                {mutation.isPending ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
            <div style={{ textAlign: 'center', marginTop: 20 }}>
              <Link to="/login" style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>← Back to Login</Link>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
