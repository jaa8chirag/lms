export default async function ContactPage({ params }) {
  const { tenant } = await params;

  return (
    <main className="container" style={{ padding: '100px 24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 48, fontWeight: 900, marginBottom: 24 }}>Get in Touch</h1>
          <p style={{ fontSize: 18, color: 'var(--color-text-dim)', lineHeight: 1.6, marginBottom: 40 }}>
            Have questions about our courses or platform? We're here to help. Send us a message and we'll get back to you as soon as possible.
          </p>
          
          <div style={{ display: 'grid', gap: 24 }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>📧</div>
              <div>
                <div style={{ fontWeight: 700 }}>Email Us</div>
                <div style={{ color: 'var(--color-text-dim)' }}>support@{tenant}.com</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>📍</div>
              <div>
                <div style={{ fontWeight: 700 }}>Our Office</div>
                <div style={{ color: 'var(--color-text-dim)' }}>123 Education St, Knowledge City</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: 48, background: 'var(--color-surface)', borderRadius: 32, border: '1px solid var(--color-border)' }}>
          <form style={{ display: 'grid', gap: 20 }}>
            <div className="form-group">
              <label style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Name</label>
              <input type="text" placeholder="Your Name" style={{ width: '100%', padding: '14px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--color-border)', borderRadius: 8, color: 'white' }} />
            </div>
            <div className="form-group">
              <label style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Email</label>
              <input type="email" placeholder="email@example.com" style={{ width: '100%', padding: '14px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--color-border)', borderRadius: 8, color: 'white' }} />
            </div>
            <div className="form-group">
              <label style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Message</label>
              <textarea rows={4} placeholder="How can we help?" style={{ width: '100%', padding: '14px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--color-border)', borderRadius: 8, color: 'white' }} />
            </div>
            <button type="submit" className="btn-primary" style={{ width: '100%', border: 'none', cursor: 'pointer' }}>Send Message</button>
          </form>
        </div>
      </div>
    </main>
  );
}
