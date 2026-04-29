import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Users, BarChart3, TrendingUp, Search } from 'lucide-react';

export default function InstructorAnalytics() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) fetchProgress(selectedCourse);
  }, [selectedCourse]);

  const fetchCourses = async () => {
    try {
      const res = await api.get('/instructor/courses');
      if (res.data.success) {
        setCourses(res.data.courses);
        if (res.data.courses.length > 0) setSelectedCourse(res.data.courses[0].id);
      }
    } catch (error) {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const fetchProgress = async (courseId) => {
    try {
      const res = await api.get(`/instructor/courses/${courseId}/progress`);
      if (res.data.success) {
        setEnrollments(res.data.enrollments);
      }
    } catch (error) {
      toast.error('Failed to load student progress');
    }
  };

  const filteredEnrollments = enrollments.filter(e => 
    e.student?.name?.toLowerCase().includes(search.toLowerCase()) || 
    e.student?.email?.toLowerCase().includes(search.toLowerCase())
  );

  const avgProgress = enrollments.length > 0 
    ? (enrollments.reduce((sum, e) => sum + Number(e.progress_percentage), 0) / enrollments.length).toFixed(1)
    : 0;

  if (loading) return <div>Loading analytics...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800 }}>Student Analytics</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: 8 }}>Track your students' learning progress and engagement.</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 24, marginBottom: 32 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label style={{ fontSize: 14, fontWeight: 600 }}>Select Course</label>
          <select 
            value={selectedCourse} 
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="input-field" 
            style={{ width: '100%', padding: '12px' }}
          >
            {courses.length === 0 && <option value="">No courses available</option>}
            {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>
        
        <div className="card" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16, padding: '16px 24px' }}>
          <div style={{ padding: 12, background: 'rgba(99, 102, 241, 0.1)', borderRadius: '50%', color: 'var(--color-primary)' }}>
            <Users size={24} />
          </div>
          <div>
            <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: 1 }}>Total Enrolled</div>
            <div style={{ fontSize: 24, fontWeight: 800 }}>{enrollments.length}</div>
          </div>
        </div>

        <div className="card" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16, padding: '16px 24px' }}>
          <div style={{ padding: 12, background: 'rgba(16, 185, 129, 0.1)', borderRadius: '50%', color: '#10b981' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: 1 }}>Avg. Completion</div>
            <div style={{ fontSize: 24, fontWeight: 800 }}>{avgProgress}%</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: 20, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: 18, fontWeight: 700 }}>Student Progress Report</h3>
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: 12, top: 10, color: 'var(--color-text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search student..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field"
              style={{ paddingLeft: 40, width: 250 }}
            />
          </div>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
              <th style={{ padding: '16px 20px', textAlign: 'left', color: 'var(--color-text-muted)' }}>Student Name</th>
              <th style={{ padding: '16px 20px', textAlign: 'left', color: 'var(--color-text-muted)' }}>Email</th>
              <th style={{ padding: '16px 20px', textAlign: 'left', color: 'var(--color-text-muted)' }}>Enrollment Date</th>
              <th style={{ padding: '16px 20px', textAlign: 'left', color: 'var(--color-text-muted)' }}>Progress</th>
            </tr>
          </thead>
          <tbody>
            {filteredEnrollments.map((e) => (
              <tr key={e.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '16px 20px', fontWeight: 600 }}>{e.student?.name}</td>
                <td style={{ padding: '16px 20px', color: 'var(--color-text-secondary)' }}>{e.student?.email}</td>
                <td style={{ padding: '16px 20px', fontSize: 14 }}>{new Date(e.created_at).toLocaleDateString()}</td>
                <td style={{ padding: '16px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ flex: 1, height: 8, background: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ width: `${e.progress_percentage}%`, height: '100%', background: e.progress_percentage == 100 ? '#10b981' : 'var(--color-primary)' }} />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 600, width: 40 }}>{e.progress_percentage}%</span>
                  </div>
                </td>
              </tr>
            ))}
            {filteredEnrollments.length === 0 && (
              <tr>
                <td colSpan={4} style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
                  <BarChart3 size={40} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
                  No students found for this course.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
