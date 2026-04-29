import React, { useState } from 'react';
import { Outlet, Link, NavLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';
import { useTenantStore } from '../store/tenantStore';
import { BookOpen, User, LogOut, Home, Bell, X, BarChart3 } from 'lucide-react';
import api from '../api/axios';

export default function DashboardLayout() {
  const { user, logout } = useAuthStore();
  const { tenant, settings } = useTenantStore();
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get('/student/notifications').then(r => r.data),
    refetchInterval: 30000, // Refresh every 30s
  });

  const unreadCount = notifData?.notifications?.filter(n => !n.is_read).length || 0;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg)' }}>
      {/* ---- Student Sidebar ---- */}
      <aside className="sidebar" style={{ width: 240, flexShrink: 0, position: 'relative', borderRight: '1px solid var(--color-border)' }}>
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid var(--color-border)' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
            {settings?.logo_url
              ? <img src={settings.logo_url} alt={tenant?.name} style={{ height: 32, objectFit: 'contain' }} />
              : <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--color-primary)' }}>{tenant?.name}</span>
            }
          </Link>
        </div>

        <nav style={{ padding: '16px 12px' }}>
          {[
            { label: 'My Courses', icon: BookOpen, path: '/dashboard' },
            { label: 'My Progress', icon: BarChart3, path: '/dashboard/progress' },
            { label: 'Profile', icon: User, path: '/dashboard/profile' },
          ].map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 14px', borderRadius: 10, marginBottom: 4,
                fontSize: 14, fontWeight: 500, textDecoration: 'none',
                background: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              })}
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User + Logout */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '16px 20px', borderTop: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: 'white', flexShrink: 0 }}>
            {user?.name?.[0] || 'S'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>{user?.role}</div>
          </div>
          <button onClick={logout} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: '4px' }}>
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Top Header */}
        <header style={{ height: 64, borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 40px', background: 'rgba(15,14,23,0.5)', backdropFilter: 'blur(10px)' }}>
          <div style={{ position: 'relative' }}>
            <button onClick={() => setIsNotifOpen(!isNotifOpen)} style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', position: 'relative', padding: 8 }}>
              <Bell size={20} />
              {unreadCount > 0 && (
                <span style={{ position: 'absolute', top: 4, right: 4, width: 16, height: 16, background: '#ef4444', color: 'white', fontSize: 10, fontWeight: 800, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #0f0e17' }}>
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {isNotifOpen && (
              <div style={{ position: 'absolute', top: '100%', right: 0, width: 320, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 12, boxShadow: '0 20px 40px rgba(0,0,0,0.4)', zIndex: 1000, marginTop: 12 }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ fontSize: 14, fontWeight: 700 }}>Notifications</h4>
                  <button onClick={() => setIsNotifOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}><X size={14} /></button>
                </div>
                <div style={{ maxHeight: 400, overflow: 'auto' }}>
                  {notifData?.notifications?.length === 0 && <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>No notifications yet.</div>}
                  {notifData?.notifications?.map(n => (
                    <div key={n.id} style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', opacity: n.is_read ? 0.6 : 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{n.title}</div>
                      <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>{n.message}</p>
                      <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginTop: 8 }}>{new Date(n.createdAt).toLocaleDateString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </header>

        <main style={{ flex: 1, padding: 40, overflow: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
