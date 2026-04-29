import React, { useState } from 'react';
import { Outlet, Link, useLocation, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTenantStore } from '../store/tenantStore';
import { useAuthStore } from '../store/authStore';
import {
  Home, BookOpen, Users, CreditCard, Layout, LogOut,
  Bell, Settings, ChevronDown, Menu, X, BarChart2, Globe, Calendar
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', icon: Home, path: '/admin' },
  { label: 'Courses', icon: BookOpen, path: '/admin/courses' },
  { label: 'Schedules', icon: Calendar, path: '/admin/schedule' },
  { label: 'Users', icon: Users, path: '/admin/users' },
  { label: 'Payments', icon: CreditCard, path: '/admin/payments' },
  { label: 'Website Builder', icon: Layout, path: '/admin/builder' },
  { label: 'Domain Manager', icon: Globe, path: '/admin/domains' },
  { label: 'Activity Logs', icon: BarChart2, path: '/admin/logs' },
];

export default function AdminLayout() {
  const { tenant, settings } = useTenantStore();
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="dashboard-layout" style={{ background: 'var(--color-bg)', minHeight: '100vh' }}>
      {/* ---- SIDEBAR ---- */}
      <motion.aside
        className="sidebar"
        initial={{ x: 0 }}
        animate={{ x: sidebarOpen ? 0 : -260 }}
        style={{ position: 'fixed', zIndex: 100, height: '100vh', width: 260 }}
      >
        {/* Logo */}
        <div style={{ padding: '0 24px 24px', borderBottom: '1px solid var(--color-border)' }}>
          <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {settings?.logo_url
              ? <img src={settings.logo_url} alt="Logo" style={{ height: 36, objectFit: 'contain' }} />
              : <div style={{
                  width: 36, height: 36, borderRadius: 8,
                  background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, fontWeight: 700, color: 'white',
                }}>
                  {tenant?.name?.[0] || 'A'}
                </div>
            }
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-primary)', lineHeight: 1 }}>
                {tenant?.name || 'Academy'}
              </div>
              <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginTop: 2 }}>Admin Panel</div>
            </div>
          </Link>
        </div>

        {/* Nav Items */}
        <nav style={{ padding: '16px 12px' }}>
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 14px', borderRadius: 10, marginBottom: 4,
                fontSize: 14, fontWeight: 500, textDecoration: 'none',
                transition: 'all 0.2s ease',
                background: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                borderLeft: isActive ? '3px solid var(--color-primary)' : '3px solid transparent',
              })}
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom user info */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          padding: '16px 20px', borderTop: '1px solid var(--color-border)',
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'var(--color-primary)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: 14, fontWeight: 700, color: 'white', flexShrink: 0,
          }}>
            {user?.name?.[0] || 'A'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Org Admin</div>
          </div>
          <button onClick={logout} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px', borderRadius: 4, transition: '0.2s' }} onMouseOver={e => e.currentTarget.style.color = 'var(--color-danger)'} onMouseOut={e => e.currentTarget.style.color = 'var(--color-text-muted)'}>
            <LogOut size={16} />
            <span style={{ fontSize: 13, fontWeight: 500 }}>Logout</span>
          </button>
        </div>
      </motion.aside>

      {/* ---- MAIN CONTENT ---- */}
      <div style={{ marginLeft: sidebarOpen ? 260 : 0, transition: 'margin 0.3s ease' }}>
        {/* Top Bar */}
        <header style={{
          position: 'sticky', top: 0, zIndex: 50,
          background: 'rgba(15, 14, 23, 0.85)', backdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--color-border)',
          padding: '12px 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <button onClick={() => setSidebarOpen(s => !s)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', padding: 4 }}>
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link to="/" target="_blank" className="btn btn-secondary btn-sm">View Website ↗</Link>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)' }}>
              <Bell size={20} />
            </button>
            <button 
              onClick={logout}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500 }}
              onMouseOver={e => e.currentTarget.style.color = 'var(--color-danger)'}
              onMouseOut={e => e.currentTarget.style.color = 'var(--color-text-secondary)'}
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </header>

        <main className="main-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
