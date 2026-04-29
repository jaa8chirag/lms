import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Building2, Users, CreditCard, Activity, 
  MoreVertical, ShieldAlert, ShieldCheck, Trash2, 
  ExternalLink, User, Mail, Search, Filter,
  Eye, X, BookOpen, IndianRupee
} from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function TenantManager() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedTenantId, setSelectedTenantId] = useState(null);

  const { data: tenantsData, isLoading } = useQuery({
    queryKey: ['saas-tenants', searchTerm, statusFilter],
    queryFn: () => api.get('/saas/tenants', { params: { search: searchTerm, status: statusFilter } }).then(r => r.data),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => api.put(`/saas/tenants/${id}/status`, { status }),
    onSuccess: (data) => {
      toast.success(data.data.message);
      queryClient.invalidateQueries(['saas-tenants']);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/saas/tenants/${id}`),
    onSuccess: () => {
      toast.success('Academy deleted permanently.');
      queryClient.invalidateQueries(['saas-tenants']);
    }
  });

  if (isLoading) return <div style={{ padding: 40, color: 'var(--color-text-dim)' }}>Loading academies...</div>;

  const tenants = tenantsData?.tenants || [];

  return (
    <div style={{ padding: '60px 80px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 48 }}>
        <div>
          <h1 style={{ fontSize: 40, fontWeight: 900, letterSpacing: '-0.02em' }}>Manage Academies</h1>
          <p style={{ color: 'var(--color-text-dim)', fontSize: 16, marginTop: 8 }}>Control all coaching institutes and monitor their business growth.</p>
        </div>
        <div style={{ display: 'flex', gap: 20 }}>
           <div style={{ position: 'relative' }}>
              <Search style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} size={20} />
              <input 
                type="text" 
                placeholder="Search academy..." 
                className="form-input" 
                style={{ paddingLeft: 48, width: 300, height: 48 }}
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
           <select className="form-input" style={{ width: 180, height: 48 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="trial">Trial</option>
           </select>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden', borderRadius: 24 }}>
        <table className="table">
          <thead>
            <tr>
              <th style={{ padding: '24px 32px' }}>Academy & Subdomain</th>
              <th style={{ padding: '24px 32px' }}>Owner (Admin)</th>
              <th style={{ padding: '24px 32px' }}>Plan & Usage</th>
              <th style={{ padding: '24px 32px' }}>Status</th>
              <th style={{ padding: '24px 32px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tenants.map((tenant) => (
              <tr key={tenant.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '24px 32px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
                       <Building2 size={24} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{tenant.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--color-text-dim)', marginTop: 2 }}>{tenant.subdomain}.platform.com</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '24px 32px' }}>
                  {tenant.owner ? (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600 }}>
                        <User size={14} color="var(--color-primary)" /> {tenant.owner.name}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--color-text-dim)', marginTop: 4 }}>
                        <Mail size={12} /> {tenant.owner.email}
                      </div>
                    </div>
                  ) : <span style={{ color: 'var(--color-text-dim)', fontSize: 13 }}>No Admin Assigned</span>}
                </td>
                <td style={{ padding: '24px 32px' }}>
                   <div style={{ fontSize: 14 }}>
                      <strong style={{ color: 'white' }}>{tenant.plan?.name} Plan</strong> 
                      <div style={{ color: 'var(--color-text-dim)', fontSize: 12, marginTop: 4 }}>{tenant.user_count} Active Users</div>
                   </div>
                </td>
                <td style={{ padding: '24px 32px' }}>
                   <span style={{ 
                      padding: '6px 14px', borderRadius: 20, fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em',
                      background: tenant.status === 'active' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      color: tenant.status === 'active' ? '#10b981' : '#ef4444',
                      border: `1px solid ${tenant.status === 'active' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
                    }}>
                      {tenant.status}
                    </span>
                </td>
                <td style={{ padding: '24px 32px' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                    <button 
                      onClick={() => setSelectedTenantId(tenant.id)}
                      className="btn btn-secondary btn-sm" 
                      style={{ height: 38, padding: '0 16px', gap: 8 }}
                    >
                      <Eye size={16} /> Details
                    </button>

                    {tenant.status === 'active' ? (
                      <button 
                        onClick={() => updateStatusMutation.mutate({ id: tenant.id, status: 'suspended' })}
                        className="btn btn-secondary btn-sm" 
                        title="Suspend Academy"
                        style={{ color: '#ef4444' }}
                      >
                        <ShieldAlert size={16} />
                      </button>
                    ) : (
                      <button 
                        onClick={() => updateStatusMutation.mutate({ id: tenant.id, status: 'active' })}
                        className="btn btn-secondary btn-sm" 
                        title="Activate Academy"
                        style={{ color: '#10b981' }}
                      >
                        <ShieldCheck size={16} />
                      </button>
                    )}
                    
                    <button 
                      onClick={() => window.open(`http://${tenant.subdomain}.localhost:3001`, '_blank')}
                      className="btn btn-secondary btn-sm" 
                      title="Visit Site"
                    >
                      <ExternalLink size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {selectedTenantId && (
          <TenantDetailsModal id={selectedTenantId} onClose={() => setSelectedTenantId(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function TenantDetailsModal({ id, onClose }) {
  const { data: details, isLoading } = useQuery({
    queryKey: ['tenant-details', id],
    queryFn: () => api.get(`/saas/tenants/${id}/details`).then(r => r.data),
  });

  if (isLoading) return null;

  const { tenant, owner, stats } = details;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', padding: 20 }}>
       <motion.div 
         initial={{ opacity: 0, scale: 0.9, y: 20 }}
         animate={{ opacity: 1, scale: 1, y: 0 }}
         exit={{ opacity: 0, scale: 0.9, y: 20 }}
         style={{ background: '#1e293b', width: '100%', maxWidth: 800, borderRadius: 24, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}
       >
          <div style={{ padding: '40px 48px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <div style={{ width: 72, height: 72, borderRadius: 20, background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 8px 24px rgba(99,102,241,0.3)' }}>
                   <Building2 size={36} />
                </div>
                <div>
                   <h2 style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-0.02em' }}>{tenant.name}</h2>
                   <p style={{ color: 'var(--color-text-dim)', fontSize: 14, marginTop: 4 }}>{tenant.subdomain}.platform.com</p>
                </div>
             </div>
             <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', width: 44, height: 44, borderRadius: '50%', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: '0.2s' }} onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}>
                <X size={24} />
             </button>
          </div>

          <div style={{ padding: '48px' }}>
             {/* Stats Row */}
             <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32, marginBottom: 48 }}>
                <div style={{ padding: 32, background: 'rgba(255,255,255,0.03)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
                   <div style={{ color: 'var(--color-text-dim)', fontSize: 13, marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                      <Users size={16} /> Total Students
                   </div>
                   <div style={{ fontSize: 32, fontWeight: 900 }}>{stats.users.find(u => u.role === 'student')?.count || 0}</div>
                </div>
                <div style={{ padding: 32, background: 'rgba(255,255,255,0.03)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
                   <div style={{ color: 'var(--color-text-dim)', fontSize: 13, marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                      <BookOpen size={16} /> Courses
                   </div>
                   <div style={{ fontSize: 32, fontWeight: 900 }}>{stats.courses_count}</div>
                </div>
                <div style={{ padding: 32, background: 'rgba(255,255,255,0.03)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
                   <div style={{ color: 'var(--color-text-dim)', fontSize: 13, marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                      <IndianRupee size={16} /> Total Revenue
                   </div>
                   <div style={{ fontSize: 32, fontWeight: 900, color: '#10b981' }}>₹{stats.total_revenue.toLocaleString()}</div>
                </div>
             </div>

             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48 }}>
                <div>
                   <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                      <User size={18} color="var(--color-primary)" /> Academy Owner
                   </h3>
                   <div style={{ padding: 28, background: 'rgba(255,255,255,0.02)', borderRadius: 20, border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>{owner?.name}</div>
                      <div style={{ color: 'var(--color-text-dim)', fontSize: 15, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                         <Mail size={14} /> {owner?.email}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-dim)', background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: 8, display: 'inline-block' }}>
                        Registered on {new Date(owner?.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}
                      </div>
                   </div>
                </div>
                <div>
                   <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                      <ExternalLink size={18} color="var(--color-primary)" /> Quick Actions
                   </h3>
                   <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <button 
                        onClick={() => window.open(`http://${tenant.subdomain}.localhost:3001`, '_blank')}
                        className="btn btn-primary" style={{ width: '100%', height: 56, justifyContent: 'center', fontSize: 16, fontWeight: 700 }}
                      >
                         Visit Academy Site <ExternalLink size={18} style={{ marginLeft: 8 }} />
                      </button>
                      <button className="btn btn-secondary" style={{ width: '100%', height: 56, justifyContent: 'center', fontSize: 15, fontWeight: 600 }}>
                         View Full User List
                      </button>
                   </div>
                </div>
             </div>
          </div>
       </motion.div>
    </div>
  );
}
