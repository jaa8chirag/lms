import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';
import { User, Mail, Lock, Camera, LogOut } from 'lucide-react';

export default function StudentProfilePage() {
  const { user, logout } = useAuthStore();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate API update for now
    toast.success('Profile updated successfully!');
    setFormData({ ...formData, currentPassword: '', newPassword: '' });
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 0' }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>My Profile</h1>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: 32 }}>Manage your personal data and security preferences.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 32 }}>
        {/* Left: Avatar & Basic Info */}
        <div className="card" style={{ textAlign: 'center', height: 'fit-content' }}>
          <div style={{ position: 'relative', width: 120, height: 120, margin: '0 auto 20px' }}>
            <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: 'white' }}>
              {user?.name?.charAt(0)}
            </div>
            <button style={{ position: 'absolute', bottom: 0, right: 0, width: 36, height: 36, borderRadius: '50%', background: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <Camera size={16} />
            </button>
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>{user?.name}</h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 14 }}>{user?.email}</p>
          <div style={{ marginTop: 16 }}>
            <span className="badge badge-primary">{user?.role?.replace('_', ' ').toUpperCase()}</span>
          </div>

          <div style={{ marginTop: 32, borderTop: '1px solid var(--color-border)', paddingTop: 20 }}>
            <button 
              onClick={logout}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px', background: 'transparent', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 8, cursor: 'pointer', fontWeight: 600, transition: '0.2s' }}
              onMouseOver={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)'}
              onMouseOut={e => e.currentTarget.style.background = 'transparent'}
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>

        {/* Right: Edit Form */}
        <div className="card">
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24, borderBottom: '1px solid var(--color-border)', paddingBottom: 16 }}>Personal Information</h3>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 14, color: 'var(--color-text-secondary)' }}>
                <User size={16} /> Full Name
              </label>
              <input 
                type="text" 
                className="input-field" 
                style={{ width: '100%' }}
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 14, color: 'var(--color-text-secondary)' }}>
                <Mail size={16} /> Email Address
              </label>
              <input 
                type="email" 
                className="input-field" 
                style={{ width: '100%', opacity: 0.7 }}
                value={formData.email}
                disabled
              />
              <span style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4, display: 'block' }}>Email cannot be changed directly. Contact support.</span>
            </div>

            <h3 style={{ fontSize: 18, fontWeight: 700, marginTop: 16, marginBottom: 16, borderBottom: '1px solid var(--color-border)', paddingBottom: 16 }}>Security</h3>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 14, color: 'var(--color-text-secondary)' }}>
                <Lock size={16} /> Current Password
              </label>
              <input 
                type="password" 
                className="input-field" 
                style={{ width: '100%' }}
                placeholder="Enter current password to change it"
                value={formData.currentPassword}
                onChange={e => setFormData({...formData, currentPassword: e.target.value})}
              />
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 14, color: 'var(--color-text-secondary)' }}>
                <Lock size={16} /> New Password
              </label>
              <input 
                type="password" 
                className="input-field" 
                style={{ width: '100%' }}
                placeholder="Enter new password"
                value={formData.newPassword}
                onChange={e => setFormData({...formData, newPassword: e.target.value})}
              />
            </div>

            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px' }}>
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
