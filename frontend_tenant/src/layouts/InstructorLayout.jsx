import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { BookOpen, Video, Users, LogOut, Calendar } from 'lucide-react';

const InstructorLayout = () => {
  const { user, logout } = useAuthStore();
  const location = useLocation();

  const links = [
    { name: 'My Courses', path: '/instructor', icon: BookOpen },
    { name: 'Live Classes', path: '/instructor/live-classes', icon: Video },
    { name: 'Attendance', path: '/instructor/attendance', icon: Calendar },
    { name: 'Student Analytics', path: '/instructor/analytics', icon: Users },
  ];

  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--color-background)', color: 'var(--color-text)', overflow: 'hidden' }}>
      {/* Sidebar */}
      <aside style={{ 
        width: 280, 
        background: 'var(--color-surface)', 
        borderRight: '1px solid var(--color-border)', 
        display: 'flex', 
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
        flexShrink: 0
      }}>
        <div style={{ padding: '24px 20px', borderBottom: '1px solid var(--color-border)' }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-primary)' }}>Teacher Portal</h2>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}>Welcome, {user?.name}</p>
        </div>

        <nav style={{ flex: 1, padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {links.map((link) => {
            const isActive = location.pathname === link.path || location.pathname.startsWith(`${link.path}/`);
            const Icon = link.icon;
            return (
              <Link 
                key={link.path} 
                to={link.path}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 16px', borderRadius: 8,
                  background: isActive ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                  color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  fontWeight: isActive ? 600 : 500,
                  transition: 'all 0.2s'
                }}
              >
                <Icon size={18} />
                {link.name}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: 20, borderTop: '1px solid var(--color-border)' }}>
          <button 
            onClick={logout}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px', background: 'transparent', color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)', borderRadius: 8, cursor: 'pointer', fontWeight: 500, transition: '0.2s' }}
            onMouseOver={e => e.currentTarget.style.color = 'var(--color-danger)'}
            onMouseOut={e => e.currentTarget.style.color = 'var(--color-text-secondary)'}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ padding: '16px 32px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'flex-end', background: 'var(--color-surface)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{user?.name}</span>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'white' }}>
              {user?.name?.charAt(0)}
            </div>
          </div>
        </div>
        <div style={{ padding: '32px' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default InstructorLayout;
