import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Video, Calendar, Plus, Users, Clock, ExternalLink } from 'lucide-react';

export default function InstructorLiveClasses() {
  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newClass, setNewClass] = useState({ course_id: '', topic: '', join_url: '', scheduled_at: '', duration_minutes: 60 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [classesRes, coursesRes] = await Promise.all([
        api.get('/instructor/live-classes'),
        api.get('/instructor/courses')
      ]);
      if (classesRes.data.success) setClasses(classesRes.data.live_classes);
      if (coursesRes.data.success) setCourses(coursesRes.data.courses);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    try {
      await api.post('/instructor/live-classes', newClass);
      toast.success('Live class scheduled!');
      setShowModal(false);
      setNewClass({ course_id: '', topic: '', join_url: '', scheduled_at: '', duration_minutes: 60 });
      fetchData();
    } catch (error) {
      toast.error('Failed to schedule class');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/instructor/live-classes/${id}/status`, { status });
      toast.success(`Class marked as ${status}`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <div>Loading live classes...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800 }}>Live Classes</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: 8 }}>Schedule Zoom/Meet sessions and track attendance.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Plus size={18} /> Schedule Class
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 24 }}>
        {classes.map(session => (
          <div key={session.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>{session.topic}</h3>
              <span className={`badge ${session.status === 'live' ? 'badge-danger' : session.status === 'completed' ? 'badge-success' : 'badge-info'}`}>
                {session.status.toUpperCase()}
              </span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, color: 'var(--color-text-secondary)', fontSize: 14, marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Book size={16} /> Course: {session.course?.title}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Calendar size={16} /> Date: {new Date(session.scheduled_at).toLocaleDateString()}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Clock size={16} /> Time: {new Date(session.scheduled_at).toLocaleTimeString()} ({session.duration_minutes} mins)</div>
            </div>

            <div style={{ marginTop: 'auto', display: 'flex', gap: 12 }}>
              <a href={session.join_url} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
                <Video size={16} /> Join Link <ExternalLink size={14} />
              </a>
              {session.status === 'scheduled' && (
                <button onClick={() => handleStatusChange(session.id, 'live')} className="btn" style={{ background: '#ef4444', color: 'white', border: 'none' }}>Go Live</button>
              )}
              {session.status === 'live' && (
                <button onClick={() => handleStatusChange(session.id, 'completed')} className="btn" style={{ background: '#10b981', color: 'white', border: 'none' }}>End Class</button>
              )}
            </div>
          </div>
        ))}
        {classes.length === 0 && (
          <div style={{ gridColumn: '1 / -1', padding: 60, textAlign: 'center', background: 'var(--color-surface)', borderRadius: 16, border: '1px dashed var(--color-border)' }}>
            <Video size={48} color="var(--color-text-muted)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: 20, marginBottom: 8 }}>No Live Classes Scheduled.</h3>
            <p style={{ color: 'var(--color-text-secondary)' }}>Click "Schedule Class" to add a new Zoom or Google Meet link.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: 450 }}>
            <h3 style={{ marginBottom: 20 }}>Schedule Live Class</h3>
            <form onSubmit={handleSchedule} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Select Course</label>
                <select required value={newClass.course_id} onChange={e => setNewClass({...newClass, course_id: e.target.value})} className="input-field" style={{ width: '100%' }}>
                  <option value="">-- Choose Course --</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Topic / Title</label>
                <input required type="text" value={newClass.topic} onChange={e => setNewClass({...newClass, topic: e.target.value})} className="input-field" style={{ width: '100%' }} placeholder="e.g. Q&A Session - Week 1" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Meeting Link (Zoom/Meet)</label>
                <input required type="url" value={newClass.join_url} onChange={e => setNewClass({...newClass, join_url: e.target.value})} className="input-field" style={{ width: '100%' }} placeholder="https://zoom.us/j/..." />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Date & Time</label>
                  <input required type="datetime-local" value={newClass.scheduled_at} onChange={e => setNewClass({...newClass, scheduled_at: e.target.value})} className="input-field" style={{ width: '100%' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Duration (mins)</label>
                  <input required type="number" value={newClass.duration_minutes} onChange={e => setNewClass({...newClass, duration_minutes: e.target.value})} className="input-field" style={{ width: '100%' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 16 }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn" style={{ background: 'transparent', border: '1px solid var(--color-border)' }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Temporary Book icon polyfill since I forgot to import it from lucide
const Book = ({size}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>;
