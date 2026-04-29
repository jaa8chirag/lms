import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Users, BookOpen, CreditCard, TrendingUp } from 'lucide-react';
import api from '../../api/axios';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => api.get('/admin/dashboard').then(r => r.data),
  });

  if (isLoading) return (
    <div>
      <div className="skeleton" style={{ height: 32, width: 200, borderRadius: 8, marginBottom: 24 }} />
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 16 }} />)}
      </div>
    </div>
  );

  const stats = data?.stats || {};

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 8 }}>Dashboard</h1>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: 32 }}>Welcome back! Here's what's happening.</p>

      {/* ---- Stats ---- */}
      <div className="stats-grid" style={{ marginBottom: 32 }}>
        {[
          { icon: Users, label: 'Total Students', value: stats.total_students || 0, color: '#6366f1', change: '' },
          { icon: Users, label: 'Instructors', value: stats.total_instructors || 0, color: '#0ea5e9', change: '' },
          { icon: BookOpen, label: 'Total Courses', value: stats.total_courses || 0, color: '#f59e0b', change: '' },
          { icon: CreditCard, label: 'Total Revenue', value: `₹${(stats.total_revenue || 0).toLocaleString()}`, color: '#10b981', change: '' },
        ].map(({ icon: Icon, label, value, color, change }) => (
          <div key={label} className="stat-card">
            <div className="stat-icon" style={{ background: `${color}22`, color }}>
              <Icon size={20} />
            </div>
            <div className="stat-value">{value}</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="stat-label">{label}</div>
              <span style={{ fontSize: 12, color: 'var(--color-success)' }}>↑ {change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ---- Revenue Chart ---- */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Revenue Over Time</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={data?.monthly_revenue || []}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="#475569" tick={{ fill: '#475569', fontSize: 12 }} />
              <YAxis stroke="#475569" tick={{ fill: '#475569', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#1a1929', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, color: '#f1f5f9' }} />
              <Area type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2} fill="url(#revenueGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Enrollments by Course</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data?.top_courses || []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" stroke="#475569" tick={{ fill: '#475569', fontSize: 12 }} />
              <YAxis type="category" dataKey="title" stroke="#475569" tick={{ fill: '#475569', fontSize: 11 }} width={100} />
              <Tooltip contentStyle={{ background: '#1a1929', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, color: '#f1f5f9' }} />
              <Bar dataKey="enrollments" fill="#6366f1" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ---- Recent Enrollments ---- */}
      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Recent Enrollments</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
              {['Student', 'Course', 'Type', 'Progress', 'Date'].map(h => (
                <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(data?.recent_enrollments || []).map((e) => (
              <tr key={e.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <td style={{ padding: '12px', fontSize: 14 }}>{e.student?.name}</td>
                <td style={{ padding: '12px', fontSize: 14, color: 'var(--color-text-secondary)' }}>{e.course?.title}</td>
                <td style={{ padding: '12px' }}><span className={`badge badge-info`}>{e.enrollment_type}</span></td>
                <td style={{ padding: '12px', fontSize: 14 }}>{e.progress_percentage}%</td>
                <td style={{ padding: '12px', fontSize: 13, color: 'var(--color-text-muted)' }}>{new Date(e.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!data?.recent_enrollments?.length) && (
          <div style={{ textAlign: 'center', padding: 32, color: 'var(--color-text-muted)' }}>No enrollments yet.</div>
        )}
      </div>
    </div>
  );
}
