import { getTenantSettings } from '@/api/serverApi';

export default async function AboutPage({ params }) {
  const { tenant } = await params;
  const settingsResponse = await getTenantSettings(tenant);
  const settings = settingsResponse?.settings;

  return (
    <main className="container" style={{ padding: '100px 24px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
        <h1 style={{ fontSize: 48, fontWeight: 900, marginBottom: 24 }}>About {tenant.toUpperCase()}</h1>
        <p style={{ fontSize: 20, color: 'var(--color-text-dim)', lineHeight: 1.8, marginBottom: 48 }}>
          {settings?.about_text || `Welcome to ${tenant.toUpperCase()}, where we believe in the power of education to transform lives. Our mission is to provide high-quality, accessible learning experiences to students worldwide.`}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32, marginTop: 80 }}>
        {[
          { title: 'Our Mission', text: 'To empower learners with the tools and knowledge they need to succeed in the digital age.', icon: '🎯' },
          { title: 'Expert Led', text: 'Our courses are created and taught by industry professionals with real-world experience.', icon: '👨‍🏫' },
          { title: 'Global Community', text: 'Join a vibrant community of thousands of students from all around the world.', icon: '🌍' },
        ].map((item, i) => (
          <div key={i} className="card" style={{ padding: 40, textAlign: 'center', background: 'var(--color-surface)', borderRadius: 24, border: '1px solid var(--color-border)' }}>
            <div style={{ fontSize: 40, marginBottom: 20 }}>{item.icon}</div>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>{item.title}</h3>
            <p style={{ color: 'var(--color-text-dim)', fontSize: 14 }}>{item.text}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
