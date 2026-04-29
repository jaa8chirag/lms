import { getTenantSettings } from '@/api/serverApi';
import Link from 'next/link';
import '@/app/globals.css';

export default async function TenantLayout({ children, params }) {
  const { tenant } = await params;
  const settingsResponse = await getTenantSettings(tenant);
  const settings = settingsResponse?.settings;

  const primaryColor = settings?.primary_color || '#6366f1';

  return (
    <div style={{ '--color-primary': primaryColor }}>
      {/* Header */}
      <header className="header">
        <div className="container header-inner">
          <Link href={`/`} className="logo">
            {settings?.logo_url ? (
              <img src={settings.logo_url} alt={tenant} height={32} />
            ) : (
              <span className="logo-text">{tenant.toUpperCase()}</span>
            )}
          </Link>

          <nav className="nav">
            <Link href={`/courses`}>Courses</Link>
            <Link href={`/about`}>About</Link>
            <Link href={`/contact`}>Contact</Link>
          </nav>

          <div className="auth-buttons">
            <a href={`http://localhost:5173/login`} className="btn-secondary">Login</a>
            <a href={`http://localhost:5173/register`} className="btn-primary">Get Started</a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="min-h-screen">
        {children}
      </div>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <h3>{tenant.toUpperCase()}</h3>
            <p>Empowering learners worldwide with quality education and expert-led courses.</p>
          </div>
          <div>
            <h4>Learn</h4>
            <Link href={`/courses`}>All Courses</Link>
            <Link href={`/`}>Free Resources</Link>
          </div>
          <div>
            <h4>Support</h4>
            <Link href={`/contact`}>Contact Us</Link>
            <Link href={`/faq`}>FAQs</Link>
          </div>
          <div>
            <h4>Legal</h4>
            <Link href={`/terms`}>Terms of Service</Link>
            <Link href={`/privacy`}>Privacy Policy</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="container">
            <p>&copy; {new Date().getFullYear()} {tenant.toUpperCase()}. Powered by AcademySaaS.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
