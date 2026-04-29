import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Plus, Edit2, Eye, ToggleLeft, ToggleRight, Trash2, BookOpen, X, User, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function AdminCourses() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  
  const [form, setForm] = useState({
    title: '', short_description: '', price: '', is_free: false,
    level: 'beginner', language: 'en', category_id: '',
    status: 'published'
  });
  const [thumbnail, setThumbnail] = useState(null);

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    instructor_id: '', day_of_week: 'monday', start_time: '09:00', end_time: '10:00', room_name: ''
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-courses'],
    queryFn: () => api.get('/admin/courses').then(r => r.data),
  });

  const { data: schedulesData, refetch: refetchSchedules } = useQuery({
    queryKey: ['course-schedules', selectedCourse?.id],
    queryFn: () => api.get(`/admin/courses/${selectedCourse.id}/schedules`).then(r => r.data),
    enabled: !!selectedCourse && showScheduleModal,
  });

  const { data: instructorsData } = useQuery({
    queryKey: ['admin-instructors'],
    queryFn: () => api.get('/admin/users', { params: { role: 'instructor' } }).then(r => r.data),
    enabled: showAssignModal || showScheduleModal,
  });

  const addScheduleMutation = useMutation({
    mutationFn: (data) => api.post(`/admin/courses/${selectedCourse.id}/schedules`, data),
    onSuccess: () => {
      toast.success('Schedule added!');
      refetchSchedules();
      setScheduleForm({ instructor_id: '', day_of_week: 'monday', start_time: '09:00', end_time: '10:00', room_name: '' });
    }
  });

  const deleteScheduleMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/schedules/${id}`),
    onSuccess: () => { toast.success('Slot removed'); refetchSchedules(); }
  });

  const assignMutation = useMutation({
    mutationFn: (teacherId) => api.post('/admin/courses/assign-instructor', { courseId: selectedCourse.id, instructorId: teacherId }),
    onSuccess: () => {
      toast.success('Instructor assigned!');
      queryClient.invalidateQueries(['admin-courses']);
      setShowAssignModal(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/instructor/courses/${id}`),
    onSuccess: () => { toast.success('Course deleted!'); queryClient.invalidateQueries(['admin-courses']); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete course.'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/instructor/courses', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
    onSuccess: () => { toast.success('Course created!'); queryClient.invalidateQueries(['admin-courses']); setShowModal(false); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create course.'),
  });

  const publishMutation = useMutation({
    mutationFn: (id) => api.put(`/instructor/courses/${id}/publish`),
    onSuccess: () => { toast.success('Course status updated!'); queryClient.invalidateQueries(['admin-courses']); },
  });

  const handleCreate = (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (thumbnail) fd.append('thumbnail', thumbnail);
    createMutation.mutate(fd);
  };

  const resetForm = () => {
    setForm({ title: '', short_description: '', price: '', is_free: false, level: 'beginner', language: 'en', category_id: '', status: 'published' });
    setThumbnail(null);
  };

  const courses = data?.courses || [];
  const instructors = instructorsData?.users || [];
  const schedules = schedulesData?.schedules || [];

  return (
    <div style={{ padding: 40 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-0.02em' }}>Academy Courses</h1>
          <p style={{ color: 'var(--color-text-dim)', marginTop: 4 }}>Manage your curriculum and assign instructors.</p>
        </div>
        <button className="btn btn-primary" style={{ height: 48, padding: '0 24px' }} onClick={() => { resetForm(); setShowModal(true); }}>
          <Plus size={18} /> New Course
        </button>
      </div>

      {/* ---- Course List ---- */}
      {isLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 24 }}>
          {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 280, borderRadius: 20 }} />)}
        </div>
      ) : courses.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '100px 0', borderStyle: 'dashed' }}>
          <BookOpen size={64} strokeWidth={1} style={{ marginBottom: 20, opacity: 0.2 }} />
          <h3 style={{ fontSize: 24, fontWeight: 800 }}>Empty Catalog</h3>
          <p style={{ color: 'var(--color-text-dim)', marginBottom: 32 }}>Start building your academy by adding your first course.</p>
          <button className="btn btn-primary btn-lg" onClick={() => setShowModal(true)}><Plus size={18} /> Create Course</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 24 }}>
          {courses.map((course) => (
            <motion.div key={course.id} layout className="card" style={{ padding: 0, overflow: 'hidden', borderRadius: 20 }}>
              <div style={{ position: 'relative' }}>
                {course.thumbnail_url
                  ? <img src={course.thumbnail_url} alt={course.title} style={{ width: '100%', height: 180, objectFit: 'cover' }} />
                  : <div style={{ width: '100%', height: 180, background: 'linear-gradient(135deg, #1e293b, #0f172a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>📖</div>
                }
                <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 8 }}>
                    <button className="btn btn-danger" style={{ width: 32, height: 32, padding: 0, borderRadius: 10, background: 'rgba(239, 68, 68, 0.8)' }}
                      onClick={() => { if(window.confirm('Delete this course?')) deleteMutation.mutate(course.id) }}>
                      <Trash2 size={14} color="white" />
                    </button>
                </div>
                <div style={{ position: 'absolute', top: 12, left: 12 }}>
                   <span style={{ 
                      padding: '4px 10px', borderRadius: 20, fontSize: 10, fontWeight: 800, textTransform: 'uppercase',
                      background: course.status === 'published' ? 'rgba(16, 185, 129, 0.9)' : 'rgba(245, 158, 11, 0.9)',
                      color: 'white'
                    }}>
                      {course.status}
                    </span>
                </div>
              </div>
              
              <div style={{ padding: '24px' }}>
                <div style={{ minHeight: 48 }}>
                   <h3 style={{ fontSize: 17, fontWeight: 800, marginBottom: 4, lineHeight: 1.3 }}>{course.title}</h3>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, padding: '10px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
                   <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 800 }}>
                      {course.instructor?.name?.charAt(0) || '?'}
                   </div>
                   <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 11, color: 'var(--color-text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>Instructor</div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{course.instructor?.name || 'Unassigned'}</div>
                   </div>
                   <button onClick={() => { setSelectedCourse(course); setShowAssignModal(true); }} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', padding: 4 }}>
                      <Edit2 size={14} />
                   </button>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1, height: 36 }}
                    onClick={() => { setSelectedCourse(course); setShowScheduleModal(true); }}>
                    📅 Schedule
                  </button>
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1, height: 36 }}
                    onClick={() => publishMutation.mutate(course.id)}>
                    {course.status === 'published' ? 'Live' : 'Draft'}
                  </button>
                  <Link to={`/course/${course.slug}`} target="_blank" className="btn btn-secondary btn-sm" style={{ width: 36, padding: 0, justifyContent: 'center' }}>
                    <Eye size={14} />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* ---- Manage Schedule Modal ---- */}
      <AnimatePresence>
        {showScheduleModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
              style={{ background: '#0f172a', width: '100%', maxWidth: 800, borderRadius: 32, padding: 40, border: '1px solid rgba(255,255,255,0.1)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
              
              {/* Left: Add Schedule */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
                   <h2 style={{ fontSize: 24, fontWeight: 800 }}>Manage Schedule</h2>
                </div>
                <p style={{ fontSize: 14, color: 'var(--color-text-dim)', marginBottom: 24 }}>Set up weekly time slots for <strong>{selectedCourse?.title}</strong></p>
                
                <div className="form-group">
                  <label className="form-label">Instructor</label>
                  <select className="form-select" value={scheduleForm.instructor_id} onChange={e => setScheduleForm(s => ({ ...s, instructor_id: e.target.value }))}>
                    <option value="">Select Teacher</option>
                    {instructors.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Day of Week</label>
                  <select className="form-select" value={scheduleForm.day_of_week} onChange={e => setScheduleForm(s => ({ ...s, day_of_week: e.target.value }))}>
                    <option value="monday">Monday</option>
                    <option value="tuesday">Tuesday</option>
                    <option value="wednesday">Wednesday</option>
                    <option value="thursday">Thursday</option>
                    <option value="friday">Friday</option>
                    <option value="saturday">Saturday</option>
                    <option value="sunday">Sunday</option>
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                   <div className="form-group">
                      <label className="form-label">Start Time</label>
                      <input type="time" className="form-input" value={scheduleForm.start_time} onChange={e => setScheduleForm(s => ({ ...s, start_time: e.target.value }))} />
                   </div>
                   <div className="form-group">
                      <label className="form-label">End Time</label>
                      <input type="time" className="form-input" value={scheduleForm.end_time} onChange={e => setScheduleForm(s => ({ ...s, end_time: e.target.value }))} />
                   </div>
                </div>

                <button className="btn btn-primary" style={{ width: '100%', height: 48, marginTop: 10 }} 
                  onClick={() => addScheduleMutation.mutate(scheduleForm)}
                  disabled={!scheduleForm.instructor_id}>
                  Add Time Slot
                </button>
              </div>

              {/* Right: Current Schedule List */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
                   <X onClick={() => setShowScheduleModal(false)} style={{ cursor: 'pointer', opacity: 0.5 }} />
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Current Time Slots</h3>
                <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
                   {schedules.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '40px 0', opacity: 0.3 }}>No slots scheduled yet</div>
                   ) : schedules.map(s => (
                      <div key={s.id} style={{ padding: 16, background: 'rgba(255,255,255,0.03)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 12 }}>
                         <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 13, fontWeight: 700, textTransform: 'capitalize' }}>{s.day_of_week}</div>
                            <div style={{ fontSize: 12, color: 'var(--color-text-dim)' }}>{s.start_time} - {s.end_time}</div>
                            <div style={{ fontSize: 11, color: 'var(--color-primary)', marginTop: 4 }}>Teacher: {s.instructor?.name}</div>
                         </div>
                         <button onClick={() => deleteScheduleMutation.mutate(s.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', opacity: 0.5 }} onMouseOver={e => e.currentTarget.style.opacity = 1}>
                            <Trash2 size={16} />
                         </button>
                      </div>
                   ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ---- Assign Instructor Modal ---- */}
      <AnimatePresence>
        {showAssignModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              style={{ background: '#1e293b', width: '100%', maxWidth: 400, borderRadius: 24, padding: 32, border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
                <h2 style={{ fontSize: 20, fontWeight: 800 }}>Assign Instructor</h2>
                <X onClick={() => setShowAssignModal(false)} style={{ cursor: 'pointer', opacity: 0.5 }} />
              </div>
              <p style={{ fontSize: 14, color: 'var(--color-text-dim)', marginBottom: 24 }}>Select a teacher for <strong>{selectedCourse?.title}</strong></p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {instructors.map(inst => (
                  <button key={inst.id} onClick={() => assignMutation.mutate(inst.id)} style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: 16, background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, textAlign: 'left', cursor: 'pointer', color: 'white', transition: '0.2s'
                  }} onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{inst.name[0]}</div>
                    <div style={{ flex: 1 }}>
                       <div style={{ fontWeight: 600 }}>{inst.name}</div>
                       <div style={{ fontSize: 12, color: 'var(--color-text-dim)' }}>{inst.email}</div>
                    </div>
                    <ChevronRight size={16} opacity={0.3} />
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ---- Create Course Modal ---- */}
      <AnimatePresence>
        {showModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass-card" style={{ width: '100%', maxWidth: 560, padding: 32, maxHeight: '90vh', overflow: 'auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <h2 style={{ fontSize: 20, fontWeight: 700 }}>Create New Course</h2>
                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)' }}>
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreate}>
                <div className="form-group">
                  <label className="form-label">Course Thumbnail</label>
                  <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: 16, background: 'rgba(255,255,255,0.03)', borderRadius: 16, border: '2px dashed rgba(255,255,255,0.1)' }}>
                    {thumbnail ? (
                      <div style={{ position: 'relative' }}>
                        <img src={URL.createObjectURL(thumbnail)} style={{ width: 80, height: 60, borderRadius: 8, objectFit: 'cover' }} />
                        <button onClick={() => setThumbnail(null)} style={{ position: 'absolute', top: -5, right: -5, background: '#ef4444', border: 'none', borderRadius: '50%', width: 20, height: 20, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><X size={12}/></button>
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center', width: '100%' }}>
                         <input type="file" id="thumb-upload" hidden onChange={e => setThumbnail(e.target.files[0])} accept="image/*" />
                         <label htmlFor="thumb-upload" style={{ cursor: 'pointer', color: 'var(--color-primary)', fontSize: 14, fontWeight: 600 }}>Click to upload cover image</label>
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Course Title *</label>
                  <input type="text" className="form-input" placeholder="e.g. Complete React Course" required
                    value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Short Description</label>
                  <textarea className="form-textarea" placeholder="Brief overview of the course..."
                    value={form.short_description} onChange={e => setForm(f => ({ ...f, short_description: e.target.value }))} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Level</label>
                    <select className="form-select" value={form.level} onChange={e => setForm(f => ({ ...f, level: e.target.value }))}>
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Language</label>
                    <select className="form-select" value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))}>
                      <option value="en">English</option>
                      <option value="hi">Hindi</option>
                      <option value="mr">Marathi</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹)</label>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <input type="number" className="form-input" placeholder="0" min="0" value={form.price}
                      onChange={e => setForm(f => ({ ...f, price: e.target.value }))} disabled={form.is_free} />
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', cursor: 'pointer', fontSize: 14 }}>
                      <input type="checkbox" checked={form.is_free} onChange={e => setForm(f => ({ ...f, is_free: e.target.checked, price: '' }))} />
                      Free Course
                    </label>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={createMutation.isPending}>
                    {createMutation.isPending ? 'Creating...' : 'Create Course'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
