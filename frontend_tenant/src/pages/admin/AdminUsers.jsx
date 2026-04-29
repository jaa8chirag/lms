import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { User, Shield, GraduationCap } from 'lucide-react';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ padding: 40 }}>Loading users...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700 }}>User Management</h2>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: 8 }}>View and manage all students and instructors in your institute.</p>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-border)', background: 'rgba(255,255,255,0.02)' }}>
              <th style={{ padding: '16px 24px', textAlign: 'left', color: 'var(--color-text-muted)' }}>Name</th>
              <th style={{ padding: '16px 24px', textAlign: 'left', color: 'var(--color-text-muted)' }}>Email</th>
              <th style={{ padding: '16px 24px', textAlign: 'left', color: 'var(--color-text-muted)' }}>Role</th>
              <th style={{ padding: '16px 24px', textAlign: 'left', color: 'var(--color-text-muted)' }}>Joined On</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <td style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <strong>{u.name}</strong>
                </td>
                <td style={{ padding: '16px 24px', color: 'var(--color-text-secondary)' }}>{u.email}</td>
                <td style={{ padding: '16px 24px' }}>
                  <span style={{ 
                    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                    background: u.role === 'org_admin' ? 'rgba(245, 158, 11, 0.15)' : u.role === 'instructor' ? 'rgba(14, 165, 233, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                    color: u.role === 'org_admin' ? '#f59e0b' : u.role === 'instructor' ? '#0ea5e9' : '#818cf8'
                  }}>
                    {u.role === 'org_admin' && <Shield size={14} />}
                    {u.role === 'instructor' && <GraduationCap size={14} />}
                    {u.role === 'student' && <User size={14} />}
                    {u.role.replace('_', ' ').toUpperCase()}
                  </span>
                </td>
                <td style={{ padding: '16px 24px', color: 'var(--color-text-muted)', fontSize: 14 }}>
                  {new Date(u.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
