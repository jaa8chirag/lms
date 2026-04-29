import React, { useState } from 'react';
import { Outlet, Link, NavLink } from 'react-router-dom';
import { useTenantStore } from '../store/tenantStore';
import { useAuthStore } from '../store/authStore';
import { Menu, X, User, LogIn, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * PublicSiteLayout: The wrapper for all tenant public-facing pages.
 * Renders the dynamic header (based on tenant's nav pages) and footer.
 */
export default function PublicSiteLayout() {
  const { tenant, settings, navPages } = useTenantStore();
  const { isAuthenticated, user, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const fixedNavLinks = [
    { label: 'Home', path: '/' },
    { label: 'Courses', path: '/courses' },
    // Dynamic pages from Website Builder
    ...navPages.filter(p => !['home', 'courses'].includes(p.slug)).map(p => ({
      label: p.title, path: `/page/${p.slug}`,
    })),
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* ===== HEADER ===== */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(15, 14, 23, 0.9)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--color-border)',
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px var(--space-xl)' }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            {settings?.logo_url
              ? <img src={settings.logo_url} alt={tenant?.name} style={{ height: 38, objectFit: 'contain' }} />
              : <div style={{
                  background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                  padding: '6px 16px', borderRadius: 8, fontWeight: 800, fontSize: 18, color: 'white',
                  fontFamily: 'var(--font-heading)',
                }}>
                  {tenant?.name || 'Academy'}
                </div>
            }
          </Link>

          {/* Desktop Nav */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: 4 }} className="desktop-nav">
            {fixedNavLinks.map(link => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                style={({ isActive }) => ({
                  padding: '7px 14px', borderRadius: 8, fontSize: 14, fontWeight: 500,
                  textDecoration: 'none', transition: 'all 0.2s',
                  color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  background: isActive ? 'rgba(99,102,241,0.12)' : 'transparent',
                })}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Auth Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {isAuthenticated ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Link
                  to={user?.role === 'org_admin' ? '/admin' : '/dashboard'}
                  className="btn btn-primary btn-sm"
                >
                  <User size={14} /> My Dashboard
                </Link>
                <button
                  onClick={logout}
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <LogOut size={14} /> Logout
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-sm">Log In</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Start Free Trial</Link>
              </>
            )}
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileMenuOpen(s => !s)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', display: 'none' }}
              className="mobile-menu-btn"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              style={{ overflow: 'hidden', borderTop: '1px solid var(--color-border)', background: 'var(--color-surface)' }}
            >
              <div style={{ padding: '12px 24px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {fixedNavLinks.map(link => (
                  <Link key={link.path} to={link.path} onClick={() => setMobileMenuOpen(false)}
                    style={{ padding: '10px 14px', borderRadius: 8, color: 'var(--color-text-primary)', textDecoration: 'none', fontSize: 15 }}>
                    {link.label}
                  </Link>
                ))}
                {isAuthenticated && (
                  <button
                    onClick={() => { logout(); setMobileMenuOpen(false); }}
                    style={{
                      margin: '10px 14px', padding: '10px 14px', borderRadius: 8,
                      background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444',
                      border: 'none', cursor: 'pointer', textAlign: 'left',
                      fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 10
                    }}
                  >
                    <LogOut size={18} /> Logout
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ===== PAGE CONTENT ===== */}
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      {/* ===== FOOTER ===== */}
      <footer style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', padding: '48px 0 24px' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 40, marginBottom: 48 }}>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: 12, fontFamily: 'var(--font-heading)' }}>
                {tenant?.name}
              </div>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 14, lineHeight: 1.7, maxWidth: 280 }}>
                {settings?.meta_description || 'Empowering learners with quality education.'}
              </p>
              {/* Social Links */}
              {settings?.social_links && (
                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  {Object.entries(settings.social_links).filter(([, v]) => v).map(([platform, url]) => (
                    <a key={platform} href={url} target="_blank" rel="noopener noreferrer"
                      style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--color-surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-secondary)', fontSize: 12, fontWeight: 600, textDecoration: 'none', textTransform: 'capitalize' }}>
                      {platform[0].toUpperCase()}
                    </a>
                  ))}
                </div>
              )}
            </div>
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 14 }}>Learn</h4>
              {[{ l: 'All Courses', p: '/courses' }, { l: 'My Dashboard', p: '/dashboard' }].map(({ l, p }) => (
                <div key={p} style={{ marginBottom: 8 }}>
                  <Link to={p} style={{ color: 'var(--color-text-secondary)', fontSize: 14, textDecoration: 'none' }}>{l}</Link>
                </div>
              ))}
            </div>
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 14 }}>Company</h4>
              {navPages.slice(0, 3).map(p => (
                <div key={p.id} style={{ marginBottom: 8 }}>
                  <Link to={`/page/${p.slug}`} style={{ color: 'var(--color-text-secondary)', fontSize: 14, textDecoration: 'none' }}>{p.title}</Link>
                </div>
              ))}
            </div>
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 14 }}>Contact</h4>
              {settings?.contact_info?.email && <div style={{ color: 'var(--color-text-secondary)', fontSize: 14, marginBottom: 8 }}>{settings.contact_info.email}</div>}
              {settings?.contact_info?.phone && <div style={{ color: 'var(--color-text-secondary)', fontSize: 14 }}>{settings.contact_info.phone}</div>}
            </div>
          </div>
          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>
              &copy; {new Date().getFullYear()} {tenant?.name}. All rights reserved.
            </p>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>
              Powered by <a href="https://platform.com" style={{ color: 'var(--color-primary)' }}>LMS Platform</a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
