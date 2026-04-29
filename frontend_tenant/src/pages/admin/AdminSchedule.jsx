import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Plus, Trash2, Calendar, Clock, User, BookOpen, Filter, X, ChevronDown } from 'lucide-react';
import api from '../../api/axios';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function AdminSchedule() {
  const queryClient = useQueryClient();
  const [filterTeacher, setFilterTeacher] = useState('all');
  const [filterCourse, setFilterCourse] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);

  const [form, setForm] = useState({
    instructor_id: '', course_id: '', day_of_week: [], start_time: '09:00', end_time: '10:00', room_name: ''
  });

  // Fetch Data
  const { data: coursesData } = useQuery({
    queryKey: ['admin-courses'],
    queryFn: () => api.get('/admin/courses').then(r => r.data)
  });

  const { data: instructorsData } = useQuery({
    queryKey: ['admin-instructors'],
    queryFn: () => api.get('/admin/users', { params: { role: 'instructor' } }).then(r => r.data)
  });

  const { data: schedulesData, isLoading } = useQuery({
    queryKey: ['all-schedules'],
    queryFn: () => api.get('/admin/courses/all/schedules').then(r => r.data)
  });

  const addMutation = useMutation({
    mutationFn: (data) => api.post(`/admin/courses/${data.course_id}/schedules`, data),
    onSuccess: () => {
      toast.success('Schedule Slots Added!');
      queryClient.invalidateQueries(['all-schedules']);
      setShowAddModal(false);
      setForm({ instructor_id: '', course_id: '', day_of_week: [], start_time: '09:00', end_time: '10:00', room_name: '' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/schedules/${id}`),
    onSuccess: () => { toast.success('Slot Deleted'); queryClient.invalidateQueries(['all-schedules']); }
  });

  const courses = coursesData?.courses || [];
  const instructors = instructorsData?.users || [];
  const allSchedules = schedulesData?.schedules || [];

  const toggleDay = (day) => {
    setForm(f => {
      const days = [...f.day_of_week];
      if (days.includes(day)) return { ...f, day_of_week: days.filter(d => d !== day) };
      return { ...f, day_of_week: [...days, day] };
    });
  };

  const filteredSchedules = allSchedules.filter(s => {
    const matchTeacher = filterTeacher === 'all' || s.instructor_id === filterTeacher;
    const matchCourse = filterCourse === 'all' || s.course_id === filterCourse;
    return matchTeacher && matchCourse;
  });

  return (
    <div style={{ padding: 40 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-0.02em' }}>Advanced Schedule Manager</h1>
          <p style={{ color: 'var(--color-text-dim)', marginTop: 4 }}>Organize your academy's weekly time-table and teacher availability.</p>
        </div>
        <button className="btn btn-primary" style={{ height: 48, padding: '0 24px' }} onClick={() => setShowAddModal(true)}>
          <Plus size={18} /> New Time Slot
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card" style={{ padding: 24, marginBottom: 32, display: 'flex', gap: 20, alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
           <Filter size={16} opacity={0.5} />
           <span style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', opacity: 0.5 }}>Filters:</span>
        </div>
        <select className="form-select" style={{ maxWidth: 200, marginBottom: 0 }} value={filterTeacher} onChange={e => setFilterTeacher(e.target.value)}>
          <option value="all">All Teachers</option>
          {instructors.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
        <select className="form-select" style={{ maxWidth: 250, marginBottom: 0 }} value={filterCourse} onChange={e => setFilterCourse(e.target.value)}>
          <option value="all">All Courses</option>
          {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </div>

      {/* Weekly Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 16 }}>
        {DAYS.map(day => (
          <div key={day} style={{ minWidth: 0 }}>
             <div style={{ 
               padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: 12, marginBottom: 16,
               textAlign: 'center', border: '1px solid rgba(255,255,255,0.05)'
             }}>
                <div style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-primary)' }}>{day}</div>
             </div>

             <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filteredSchedules.filter(s => s.day_of_week === day).length === 0 ? (
                  <div style={{ height: 100, border: '2px dashed rgba(255,255,255,0.03)', borderRadius: 16 }} />
                ) : (
                  filteredSchedules.filter(s => s.day_of_week === day).map(s => (
                    <motion.div key={s.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ padding: 16, borderRadius: 16, position: 'relative' }}>
                       <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>{s.start_time.substring(0,5)} - {s.end_time.substring(0,5)}</div>
                       <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--color-primary)', marginBottom: 8, lineHeight: 1.2 }}>{s.course?.title}</div>
                       <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--color-text-dim)' }}>
                          <User size={10} /> {s.instructor?.name}
                       </div>
                       <button onClick={() => { if(window.confirm('Delete slot?')) deleteMutation.mutate(s.id) }} 
                         style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', opacity: 0.3 }} onMouseOver={e => e.currentTarget.style.opacity = 1}>
                         <Trash2 size={12} />
                       </button>
                    </motion.div>
                  ))
                )}
             </div>
          </div>
        ))}
      </div>

      {/* Add Slot Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
             <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
               className="glass-card" style={{ width: '100%', maxWidth: 460, padding: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
                   <h2 style={{ fontSize: 20, fontWeight: 800 }}>Bulk Time Slot</h2>
                   <X onClick={() => setShowAddModal(false)} style={{ cursor: 'pointer', opacity: 0.5 }} />
                </div>

                <div className="form-group">
                  <label className="form-label">Course</label>
                  <select className="form-select" value={form.course_id} onChange={e => setForm(f => ({ ...f, course_id: e.target.value }))}>
                    <option value="">Select Course</option>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Teacher</label>
                  <select className="form-select" value={form.instructor_id} onChange={e => setForm(f => ({ ...f, instructor_id: e.target.value }))}>
                    <option value="">Select Teacher</option>
                    {instructors.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Select Days</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {DAYS.map(d => (
                      <button key={d} type="button" onClick={() => toggleDay(d)} style={{
                        padding: '6px 12px', borderRadius: 8, fontSize: 11, fontWeight: 700, textTransform: 'capitalize', cursor: 'pointer', transition: '0.2s',
                        background: form.day_of_week.includes(d) ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                        color: form.day_of_week.includes(d) ? 'white' : 'var(--color-text-dim)',
                        border: '1px solid ' + (form.day_of_week.includes(d) ? 'var(--color-primary)' : 'rgba(255,255,255,0.1)')
                      }}>
                        {d.substring(0,3)}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                   <div className="form-group">
                      <label className="form-label">Start Time</label>
                      <input type="time" className="form-input" value={form.start_time} onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))} />
                   </div>
                   <div className="form-group">
                      <label className="form-label">End Time</label>
                      <input type="time" className="form-input" value={form.end_time} onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))} />
                   </div>
                </div>

                <button className="btn btn-primary" style={{ width: '100%', height: 48, marginTop: 10 }}
                  onClick={() => addMutation.mutate(form)}
                  disabled={!form.course_id || !form.instructor_id || form.day_of_week.length === 0}>
                  Save Bulk Slots
                </button>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
