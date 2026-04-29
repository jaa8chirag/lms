import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash, Check, X } from 'lucide-react';

export default function PlanManager() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    price_monthly: 0,
    price_yearly: 0,
    max_students: 100,
    max_courses: 10,
    features: {}
  });

  const { data: plansData, isLoading } = useQuery({
    queryKey: ['saas-plans'],
    queryFn: () => api.get('/saas/plans').then(r => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/saas/plans', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['saas-plans']);
      setIsModalOpen(false);
      toast.success('Plan created!');
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data) => api.put(`/saas/plans/${editingPlan.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['saas-plans']);
      setIsModalOpen(false);
      toast.success('Plan updated!');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingPlan) {
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  const openEdit = (plan) => {
    setEditingPlan(plan);
    setFormData(plan);
    setIsModalOpen(true);
  };

  const openCreate = () => {
    setEditingPlan(null);
    setFormData({ name: '', slug: '', price_monthly: 0, price_yearly: 0, max_students: 100, max_courses: 10, features: {} });
    setIsModalOpen(true);
  };

  return (
    <div style={{ padding: 40 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800 }}>Subscription Plans</h1>
          <p style={{ color: 'var(--color-text-dim)' }}>Manage tiers and pricing for coaching institutes.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} /> Create Plan
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
        {isLoading ? (
          Array(3).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 200, borderRadius: 16 }} />)
        ) : (
          plansData?.plans?.map(plan => (
            <div key={plan.id} className="card" style={{ position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <h3 style={{ fontSize: 20, fontWeight: 700 }}>{plan.name}</h3>
                <button onClick={() => openEdit(plan)} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer' }}>
                  <Edit size={16} />
                </button>
              </div>
              <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>₹{plan.price_monthly} <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--color-text-dim)' }}>/ month</span></div>
              <div style={{ fontSize: 14, color: 'var(--color-text-dim)', marginBottom: 20 }}>₹{plan.price_yearly} / year</div>
              
              <ul style={{ listStyle: 'none', padding: 0, fontSize: 13, display: 'grid', gap: 8 }}>
                <li>✅ {plan.max_students === -1 ? 'Unlimited' : plan.max_students} Students</li>
                <li>✅ {plan.max_courses === -1 ? 'Unlimited' : plan.max_courses} Courses</li>
                {Object.entries(plan.features || {}).map(([key, val]) => (
                  <li key={key}>{val ? '✅' : '❌'} {key.replace('_', ' ')}</li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: 500, padding: 32 }}>
            <h2 style={{ marginBottom: 24 }}>{editingPlan ? 'Edit Plan' : 'New Plan'}</h2>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Plan Name</label>
                <input type="text" className="form-input" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Slug</label>
                <input type="text" className="form-input" value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Price (Monthly)</label>
                  <input type="number" className="form-input" value={formData.price_monthly} onChange={e => setFormData({...formData, price_monthly: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Price (Yearly)</label>
                  <input type="number" className="form-input" value={formData.price_yearly} onChange={e => setFormData({...formData, price_yearly: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Max Students (-1 for unlimited)</label>
                  <input type="number" className="form-input" value={formData.max_students} onChange={e => setFormData({...formData, max_students: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Max Courses</label>
                  <input type="number" className="form-input" value={formData.max_courses} onChange={e => setFormData({...formData, max_courses: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Plan</button>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
