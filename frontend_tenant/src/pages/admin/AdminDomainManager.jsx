import React, { useState } from 'react';
import { Globe, CheckCircle, AlertCircle, Copy } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDomainManager() {
  const [customDomain, setCustomDomain] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('none'); // none, pending, verified

  const handleAddDomain = (e) => {
    e.preventDefault();
    if (!customDomain.includes('.')) {
      return toast.error('Please enter a valid domain (e.g. mycoaching.com)');
    }
    setVerificationStatus('pending');
    toast.success('Domain added! Please configure your DNS settings.');
  };

  const handleVerify = () => {
    // Mock verification
    toast.loading('Checking DNS records...', { id: 'dns' });
    setTimeout(() => {
      setVerificationStatus('verified');
      toast.success('Domain verified successfully!', { id: 'dns' });
    }, 2500);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800 }}>Domain Manager</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: 8 }}>Connect your own custom domain (e.g. www.youracademy.com)</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 32 }}>
        <div>
          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Current Domain</h3>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border)', borderRadius: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Globe size={20} color="var(--color-primary)" />
                <span style={{ fontSize: 16, fontWeight: 500 }}>chirag.platform.com</span>
              </div>
              <span className="badge badge-success">Active Subdomain</span>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Add Custom Domain</h3>
            {verificationStatus === 'none' ? (
              <form onSubmit={handleAddDomain} style={{ display: 'flex', gap: 12 }}>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="e.g. academy.yourdomain.com" 
                  value={customDomain}
                  onChange={e => setCustomDomain(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button type="submit" className="btn btn-primary">Add Domain</button>
              </form>
            ) : (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 16, border: '1px solid var(--color-primary)', borderRadius: 8, background: 'rgba(99, 102, 241, 0.05)', marginBottom: 24 }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>{customDomain}</div>
                    <div style={{ fontSize: 13, color: verificationStatus === 'verified' ? '#10b981' : '#f59e0b', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                      {verificationStatus === 'verified' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                      {verificationStatus === 'verified' ? 'Connected and Secured (SSL Active)' : 'Pending DNS Verification'}
                    </div>
                  </div>
                  {verificationStatus === 'pending' && (
                    <button onClick={handleVerify} className="btn btn-primary btn-sm">Verify Now</button>
                  )}
                </div>

                {verificationStatus === 'pending' && (
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Required DNS Configuration</h4>
                    <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 16 }}>
                      Log into your domain registrar (GoDaddy, Namecheap, Route53) and add the following CNAME record. It may take up to 24 hours to propagate.
                    </p>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                      <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left' }}>
                          <th style={{ padding: '12px 16px' }}>Type</th>
                          <th style={{ padding: '12px 16px' }}>Name / Host</th>
                          <th style={{ padding: '12px 16px' }}>Value / Points To</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                          <td style={{ padding: '16px' }}>CNAME</td>
                          <td style={{ padding: '16px', fontFamily: 'monospace' }}>@</td>
                          <td style={{ padding: '16px', fontFamily: 'monospace', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            cname.platform.com
                            <button onClick={() => copyToClipboard('cname.platform.com')} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer' }}><Copy size={14} /></button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="card" style={{ height: 'fit-content', background: 'linear-gradient(180deg, var(--color-surface) 0%, rgba(99, 102, 241, 0.05) 100%)' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>Why use a custom domain?</h3>
          <ul style={{ paddingLeft: 20, fontSize: 13, color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', gap: 12, lineHeight: 1.5 }}>
            <li>Builds trust and authority with your students.</li>
            <li>Fully white-labeled experience—no mention of our platform.</li>
            <li>Better SEO ranking on Google.</li>
            <li>Free automatic SSL Certificates (HTTPS) included for all custom domains.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
