import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const SaasDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/saas/dashboard');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (error) {
      toast.error('Failed to load SaaS dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#fff' }}>Loading Platform Data...</div>;

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto', color: '#f1f5f9' }}>
      <h1 style={{ fontSize: 28, marginBottom: 24 }}>Platform Overview</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24, marginBottom: 40 }}>
        <StatCard title="Total Platform Revenue" value={`₹${data.stats.total_revenue.toLocaleString()}`} color="#10b981" />
        <StatCard title="Total Active Academies" value={data.stats.active_tenants} color="#3b82f6" />
        <StatCard title="Total Trial Academies" value={data.stats.trial_tenants} color="#f59e0b" />
        <StatCard title="Total Platform Users" value={data.stats.total_users} color="#8b5cf6" />
      </div>

      <h2 style={{ fontSize: 20, marginBottom: 16 }}>Academy Admins & Owners</h2>
      <div style={{ background: '#1e293b', borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
              <th style={{ padding: 16 }}>Academy Name</th>
              <th style={{ padding: 16 }}>Owner (Admin)</th>
              <th style={{ padding: 16 }}>Subdomain</th>
              <th style={{ padding: 16 }}>Status</th>
              <th style={{ padding: 16 }}>Joined On</th>
            </tr>
          </thead>
          <tbody>
            {data.recent_tenants.map(tenant => (
              <tr key={tenant.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: 16 }}>
                  <div style={{ fontWeight: 700 }}>{tenant.name}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>{tenant.plan?.name} Plan</div>
                </td>
                <td style={{ padding: 16 }}>
                  <div style={{ fontSize: 14 }}>{tenant.owner?.name || 'N/A'}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>{tenant.owner?.email}</div>
                </td>
                <td style={{ padding: 16 }}>{tenant.subdomain}.platform.com</td>
                <td style={{ padding: 16 }}>
                  <span style={{ 
                    padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                    background: tenant.status === 'active' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: tenant.status === 'active' ? '#10b981' : '#ef4444'
                  }}>
                    {tenant.status.toUpperCase()}
                  </span>
                </td>
                <td style={{ padding: 16 }}>{new Date(tenant.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, color }) => (
  <div style={{ background: '#1e293b', padding: 24, borderRadius: 16, borderLeft: `4px solid ${color}`, boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
    <h3 style={{ fontSize: 14, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>{title}</h3>
    <p style={{ fontSize: 32, fontWeight: 'bold', color: '#fff' }}>{value}</p>
  </div>
);

export default SaasDashboard;
