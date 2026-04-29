import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Tag, Plus } from 'lucide-react';

export default function AdminPayments() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCoupon, setNewCoupon] = useState({ code: '', discount_type: 'percentage', discount_value: '' });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const res = await api.get('/admin/coupons');
      if (res.data.success) {
        setCoupons(res.data.coupons);
      }
    } catch (error) {
      toast.error('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/coupons', newCoupon);
      toast.success('Coupon created successfully!');
      setNewCoupon({ code: '', discount_type: 'percentage', discount_value: '' });
      fetchCoupons();
    } catch (error) {
      toast.error('Failed to create coupon');
    }
  };

  if (loading) return <div style={{ padding: 40 }}>Loading data...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700 }}>Coupons & Discounts</h2>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: 8 }}>Create promotional codes for your courses.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24 }}>
        
        {/* Create Coupon Form */}
        <div className="card" style={{ height: 'fit-content' }}>
          <h3 style={{ fontSize: 18, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plus size={20} /> Create New Coupon
          </h3>
          <form onSubmit={handleCreateCoupon} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Coupon Code (e.g. DIWALI50)</label>
              <input 
                required 
                type="text" 
                value={newCoupon.code} 
                onChange={e => setNewCoupon({...newCoupon, code: e.target.value.toUpperCase()})}
                style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-border)', borderRadius: 8, color: 'white' }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Type</label>
                <select 
                  value={newCoupon.discount_type} 
                  onChange={e => setNewCoupon({...newCoupon, discount_type: e.target.value})}
                  style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-border)', borderRadius: 8, color: 'white' }}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Value</label>
                <input 
                  required 
                  type="number" 
                  value={newCoupon.discount_value} 
                  onChange={e => setNewCoupon({...newCoupon, discount_value: e.target.value})}
                  style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-border)', borderRadius: 8, color: 'white' }}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: 8 }}>Create Coupon</button>
          </form>
        </div>

        {/* Active Coupons List */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', background: 'rgba(255,255,255,0.02)' }}>
                <th style={{ padding: '16px 24px', textAlign: 'left', color: 'var(--color-text-muted)' }}>Code</th>
                <th style={{ padding: '16px 24px', textAlign: 'left', color: 'var(--color-text-muted)' }}>Discount</th>
                <th style={{ padding: '16px 24px', textAlign: 'left', color: 'var(--color-text-muted)' }}>Status</th>
                <th style={{ padding: '16px 24px', textAlign: 'left', color: 'var(--color-text-muted)' }}>Uses</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '16px 24px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Tag size={16} color="var(--color-primary)" />
                    {c.code}
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    {c.discount_type === 'percentage' ? `${c.discount_value}% OFF` : `₹${c.discount_value} OFF`}
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <span className={`badge ${c.is_active ? 'badge-success' : 'badge-danger'}`}>
                      {c.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ padding: '16px 24px', color: 'var(--color-text-secondary)' }}>
                    {c.used_count} {c.max_uses > 0 ? `/ ${c.max_uses}` : ''}
                  </td>
                </tr>
              ))}
              {coupons.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>No coupons created yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
