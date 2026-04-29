import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Plus, Edit2, PlayCircle, Users } from 'lucide-react';

export default function InstructorDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newCourse, setNewCourse] = useState({ title: '', short_description: '', price: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await api.get('/instructor/courses');
      if (res.data.success) setCourses(res.data.courses);
    } catch (error) {
      toast.error('Failed to load your courses');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/instructor/courses', newCourse);
      toast.success('Course created! Now you can add content.');
      navigate(`/instructor/courses/${res.data.course.id}/edit`);
    } catch (error) {
      toast.error('Failed to create course');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800 }}>My Courses</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: 8 }}>Manage your teaching content and curriculum.</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="btn btn-primary" 
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <Plus size={18} /> Create New Course
        </button>
      </div>

      {isCreating && (
        <div className="card" style={{ marginBottom: 32, border: '1px solid var(--color-primary)' }}>
          <h3 style={{ marginBottom: 16, fontSize: 18 }}>Create a New Course</h3>
          <form onSubmit={handleCreate} style={{ display: 'flex', gap: 16, alignItems: 'flex-end' }}>
            <div style={{ flex: 2 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Course Title</label>
              <input required type="text" value={newCourse.title} onChange={e => setNewCourse({...newCourse, title: e.target.value})} className="input-field" style={{ width: '100%' }} placeholder="e.g. Advanced Mathematics" />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Price (₹) - 0 for Free</label>
              <input required type="number" value={newCourse.price} onChange={e => setNewCourse({...newCourse, price: e.target.value})} className="input-field" style={{ width: '100%' }} />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="button" onClick={() => setIsCreating(false)} className="btn" style={{ background: 'transparent', border: '1px solid var(--color-border)' }}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
        {courses.map(course => (
          <div key={course.id} className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ height: 160, background: course.thumbnail_url ? `url(${course.thumbnail_url}) center/cover` : '#2d2c45', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {!course.thumbnail_url && <PlayCircle size={48} color="var(--color-primary)" opacity={0.5} />}
            </div>
            <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.3 }}>{course.title}</h3>
                <span className={`badge ${course.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                  {course.status}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-text-muted)', fontSize: 14, marginBottom: 24 }}>
                <Users size={16} /> {course.total_students} Enrolled
              </div>
              
              <div style={{ marginTop: 'auto', display: 'flex', gap: 12 }}>
                <button 
                  onClick={() => navigate(`/instructor/courses/${course.id}/edit`)}
                  className="btn btn-primary" 
                  style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}
                >
                  <Edit2 size={16} /> Course Builder
                </button>
              </div>
            </div>
          </div>
        ))}
        {courses.length === 0 && !isCreating && (
          <div style={{ gridColumn: '1 / -1', padding: 60, textAlign: 'center', background: 'var(--color-surface)', borderRadius: 16, border: '1px dashed var(--color-border)' }}>
            <BookOpen size={48} color="var(--color-text-muted)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: 20, marginBottom: 8 }}>You haven't created any courses yet.</h3>
            <p style={{ color: 'var(--color-text-secondary)' }}>Start building your curriculum and reach students.</p>
          </div>
        )}
      </div>
    </div>
  );
}
