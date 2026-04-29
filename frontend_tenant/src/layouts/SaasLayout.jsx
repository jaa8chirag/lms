import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const SaasLayout = () => {
  const { logout } = useAuthStore();
  const location = useLocation();

  const links = [
    { name: 'Platform Overview', path: '/saas' },
    { name: 'Institutes (Tenants)', path: '/saas/tenants' },
    { name: 'Subscription Plans', path: '/saas/plans' },
    { name: 'Global Transactions', path: '/saas/transactions' },
    { name: 'Support Tickets', path: '/saas/tickets' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0f172a', color: '#f8fafc' }}>
      
      {/* Sidebar */}
      <aside style={{ width: 280, background: '#1e293b', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '24px', borderBottom: '1px solid #334155' }}>
          <h2 style={{ fontSize: 20, fontWeight: 'bold', color: '#38bdf8' }}>LMS Platform Admin</h2>
          <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>Super Admin Portal</p>
        </div>

        <nav style={{ flex: 1, padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {links.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link 
                key={link.path} 
                to={link.path}
                style={{
                  padding: '12px 16px',
                  borderRadius: 8,
                  background: isActive ? '#38bdf8' : 'transparent',
                  color: isActive ? '#0f172a' : '#cbd5e1',
                  fontWeight: isActive ? 600 : 500,
                  transition: 'all 0.2s'
                }}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: 24, borderTop: '1px solid #334155' }}>
          <button 
            onClick={logout}
            style={{ width: '100%', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}
          >
            Logout Securely
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ padding: '16px 32px', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'flex-end' }}>
          <span style={{ background: '#3b82f6', color: 'white', padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 'bold' }}>LIVE SYSTEM</span>
        </div>
        <Outlet />
      </main>

    </div>
  );
};

export default SaasLayout;
