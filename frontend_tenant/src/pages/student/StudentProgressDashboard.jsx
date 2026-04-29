import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  TrendingUp, CheckCircle, Calendar, Clock, 
  BarChart3, Award, ArrowRight, UserCheck
} from 'lucide-react';
import api from '../../api/axios';

export default function StudentProgressDashboard() {
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: () => api.get('/student/dashboard').then(r => r.data),
  });

  if (isLoading) return <div style={{ padding: 40, color: 'var(--color-text-dim)' }}>Loading your progress...</div>;

  const enrollments = dashboardData?.enrollments || [];

  return (
    <div style={{ padding: 40 }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8 }}>Learning Progress</h1>
        <p style={{ color: 'var(--color-text-dim)' }}>Track your journey and curriculum completion.</p>
      </div>

      <div style={{ display: 'grid', gap: 32 }}>
        {enrollments.map((enrol, idx) => (
          <motion.div 
            key={enrol.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="card"
            style={{ padding: 32, border: '1px solid var(--color-border)', borderRadius: 24 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
              <div style={{ display: 'flex', gap: 20 }}>
                <img src={enrol.course?.thumbnail_url || 'https://via.placeholder.com/100'} alt="" style={{ width: 80, height: 80, borderRadius: 16, objectFit: 'cover' }} />
                <div>
                  <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>{enrol.course?.title}</h3>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span className="badge badge-primary" style={{ fontSize: 11 }}>In Progress</span>
                    <span style={{ fontSize: 13, color: 'var(--color-text-dim)' }}>Last studied {new Date(enrol.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                 <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--color-primary)' }}>{Math.round(enrol.progress_percentage)}%</div>
                 <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-dim)', textTransform: 'uppercase' }}>Your Progress</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
              {/* Teacher Progress */}
              <div style={{ padding: 24, background: 'rgba(255,255,255,0.03)', borderRadius: 20, border: '1px solid var(--color-border)' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: 'var(--color-text-secondary)' }}>
                    <UserCheck size={16} /> <span style={{ fontSize: 13, fontWeight: 600 }}>Teacher Progress</span>
                 </div>
                 <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 12 }}>
                    <span style={{ fontSize: 24, fontWeight: 800 }}>{enrol.actual_lessons_count}</span>
                    <span style={{ color: 'var(--color-text-dim)', fontSize: 14 }}>/ {enrol.course?.target_lessons_count || enrol.actual_lessons_count} Lessons</span>
                 </div>
                 <div className="progress-bar" style={{ height: 6 }}>
                    <div className="progress-fill" style={{ width: `${enrol.teacher_progress}%`, background: 'var(--color-secondary)' }} />
                 </div>
                 <p style={{ fontSize: 11, color: 'var(--color-text-dim)', marginTop: 8 }}>{Math.round(enrol.teacher_progress)}% Curriculum Published</p>
              </div>

              {/* Student Completion */}
              <div style={{ padding: 24, background: 'rgba(255,255,255,0.03)', borderRadius: 20, border: '1px solid var(--color-border)' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: 'var(--color-text-secondary)' }}>
                    <TrendingUp size={16} /> <span style={{ fontSize: 13, fontWeight: 600 }}>Your Completion</span>
                 </div>
                 <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 12 }}>
                    <span style={{ fontSize: 24, fontWeight: 800 }}>{Math.round((enrol.progress_percentage / 100) * enrol.actual_lessons_count)}</span>
                    <span style={{ color: 'var(--color-text-dim)', fontSize: 14 }}>/ {enrol.actual_lessons_count} Completed</span>
                 </div>
                 <div className="progress-bar" style={{ height: 6 }}>
                    <div className="progress-fill" style={{ width: `${enrol.progress_percentage}%` }} />
                 </div>
                 <p style={{ fontSize: 11, color: 'var(--color-text-dim)', marginTop: 8 }}>Based on published content</p>
              </div>

              {/* Attendance Tracker */}
              <AttendanceSummary courseId={enrol.course_id} />
            </div>

            <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end' }}>
               <button className="btn btn-secondary btn-sm" style={{ gap: 8 }}>
                  View Detailed Stats <ArrowRight size={14} />
               </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function AttendanceSummary({ courseId }) {
  const { data } = useQuery({
    queryKey: ['my-attendance', courseId],
    queryFn: () => api.get(`/student/courses/${courseId}/attendance`).then(r => r.data),
  });

  const stats = data?.stats || { percentage: 0, present_days: 0, total_days: 0 };

  return (
    <div style={{ padding: 24, background: 'rgba(255,255,255,0.03)', borderRadius: 20, border: '1px solid var(--color-border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: 'var(--color-text-secondary)' }}>
        <Calendar size={16} /> <span style={{ fontSize: 13, fontWeight: 600 }}>Attendance</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 12 }}>
        <span style={{ fontSize: 24, fontWeight: 800 }}>{stats.percentage}%</span>
        <span style={{ color: 'var(--color-text-dim)', fontSize: 14 }}>Avg. Presence</span>
      </div>
      <div className="progress-bar" style={{ height: 6 }}>
        <div className="progress-fill" style={{ width: `${stats.percentage}%`, background: '#10b981' }} />
      </div>
      <p style={{ fontSize: 11, color: 'var(--color-text-dim)', marginTop: 8 }}>{stats.present_days} days present out of {stats.total_days}</p>
    </div>
  );
}
