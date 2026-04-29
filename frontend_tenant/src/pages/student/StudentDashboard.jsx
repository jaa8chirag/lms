import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Award, BookOpen, Clock, Flame, Star, User, Users, CheckCircle } from 'lucide-react';
import api from '../../api/axios';

export default function StudentDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: () => api.get('/student/dashboard').then(r => r.data),
  });

  if (isLoading) return (
    <div>
      <div className="skeleton" style={{ height: 40, width: 200, borderRadius: 8, marginBottom: 24 }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
        {Array(3).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 200, borderRadius: 16 }} />)}
      </div>
    </div>
  );

  const enrollments = data?.enrollments || [];
  const inProgress = enrollments.filter(e => !e.completed_at);
  const completed = enrollments.filter(e => e.completed_at);
  const gamification = data?.gamification;

  return (
    <div>
      {/* Header with Gamification */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 4 }}>My Learning</h1>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            {enrollments.length === 0 ? "You haven't enrolled in any courses yet." : `${enrollments.length} course${enrollments.length !== 1 ? 's' : ''} enrolled`}
          </p>
        </div>
        
        {gamification && (
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '16px 24px', background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(239, 68, 68, 0.1))', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 24, fontWeight: 900, color: '#f59e0b' }}>
                <Flame size={24} fill="#f59e0b" /> {gamification.current_streak}
              </div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: 1 }}>Day Streak</div>
            </div>
            
            <div style={{ width: 1, height: 40, background: 'var(--color-border)' }} />

            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 24, fontWeight: 900, color: '#6366f1' }}>
                <Star size={20} fill="#6366f1" /> {gamification.total_points}
              </div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: 1 }}>Total XP</div>
            </div>

            <div style={{ display: 'flex', gap: 4, marginLeft: 12 }}>
              {gamification.activity_heatmap.map((day, idx) => (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <div style={{ width: 16, height: 16, borderRadius: 4, background: day.studied ? '#10b981' : 'rgba(255,255,255,0.05)', border: day.studied ? 'none' : '1px solid var(--color-border)' }} />
                  <span style={{ fontSize: 9, color: 'var(--color-text-muted)' }}>{day.day.charAt(0)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ---- Quick Stats & Today's Schedule ---- */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32, marginBottom: 40 }}>
        
        {/* Stats Grid */}
        <div className="stats-grid" style={{ marginBottom: 0 }}>
          {[
            { icon: BookOpen, label: 'Enrolled', value: enrollments.length, color: '#6366f1' },
            { icon: Play, label: 'In Progress', value: inProgress.length, color: '#0ea5e9' },
            { icon: Award, label: 'Completed', value: completed.length, color: '#10b981' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="stat-card">
              <div className="stat-icon" style={{ background: `${color}22`, color }}>
                <Icon size={20} />
              </div>
              <div className="stat-value">{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>

        {/* Today's Schedule Card */}
        <div className="glass-card" style={{ padding: 24, borderRadius: 24, border: '1px solid rgba(99, 102, 241, 0.1)' }}>
           <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                 <Clock size={18} color="var(--color-primary)" /> Today's Classes
              </h3>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-dim)', textTransform: 'uppercase' }}>{new Date().toLocaleDateString('en-US', { weekday: 'short' })}</span>
           </div>

           <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {data?.todaySchedules?.length === 0 ? (
                 <div style={{ textAlign: 'center', padding: '20px 0', opacity: 0.3 }}>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>☕</div>
                    <div style={{ fontSize: 13 }}>No classes today. Keep up the self-study!</div>
                 </div>
              ) : data?.todaySchedules?.map(s => (
                 <div key={s.id} style={{ padding: 12, background: 'rgba(255,255,255,0.03)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 4 }}>{s.start_time.substring(0,5)} - {s.end_time.substring(0,5)}</div>
                    <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 4 }}>{s.course?.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-dim)', display: 'flex', alignItems: 'center', gap: 4 }}>
                       <User size={10} /> {s.instructor?.name}
                    </div>
                 </div>
              ))}
           </div>
        </div>
      </div>

      {/* ---- In Progress ---- */}
      {inProgress.length > 0 && (
        <section style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Continue Learning</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
            {inProgress.map((enrollment, i) => (
              <motion.div key={enrollment.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <EnrollmentCard enrollment={enrollment} />
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* ---- Completed ---- */}
      {completed.length > 0 && (
        <section>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Completed Courses</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
            {completed.map((enrollment) => (
              <EnrollmentCard key={enrollment.id} enrollment={enrollment} />
            ))}
          </div>
        </section>
      )}

      {/* ---- Detailed Progress Tabs ---- */}
      <div style={{ marginBottom: 40 }}>
         <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid var(--color-border)', marginBottom: 24 }}>
            <button className="tab-btn active" style={{ padding: '12px 4px', fontSize: 15, fontWeight: 700, borderBottom: '2px solid var(--color-primary)', background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer' }}>Roadmap & Attendance</button>
         </div>

         <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 32 }}>
            {/* Attendance Summary */}
            <div className="card" style={{ padding: 24, borderRadius: 24 }}>
               <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Users size={20} color="var(--color-success)" /> Attendance Stats
               </h3>
               {enrollments.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 20, opacity: 0.5 }}>Join a course to track attendance.</div>
               ) : enrollments.map(e => (
                  <div key={e.id} style={{ marginBottom: 20 }}>
                     <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>{e.course.title}</div>
                     <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ flex: 1, height: 8, background: 'rgba(255,255,255,0.05)', borderRadius: 10, overflow: 'hidden' }}>
                           <div style={{ width: '85%', height: '100%', background: 'var(--color-success)' }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 800 }}>85%</span>
                     </div>
                     <div style={{ fontSize: 11, color: 'var(--color-text-dim)', marginTop: 4 }}>17 Present • 3 Absent</div>
                  </div>
               ))}
            </div>

            {/* Syllabus Roadmap */}
            <div className="card" style={{ padding: 24, borderRadius: 24 }}>
               <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <BookOpen size={20} color="var(--color-primary)" /> Syllabus Breakdown
               </h3>
               <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {inProgress[0]?.course?.modules?.map((mod, mIdx) => (
                     <div key={mod.id}>
                        <div style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', color: 'var(--color-text-dim)', marginBottom: 8 }}>Module {mIdx + 1}: {mod.title}</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                           {mod.lessons.map(lesson => (
                              <div key={lesson.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'rgba(255,255,255,0.02)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
                                 <CheckCircle size={16} color={Math.random() > 0.5 ? '#10b981' : 'rgba(255,255,255,0.1)'} />
                                 <div style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{lesson.title}</div>
                                 <div style={{ fontSize: 11, padding: '4px 8px', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--color-primary)', borderRadius: 6, fontWeight: 700 }}>
                                    {lesson.duration_days || 1} Day(s)
                                 </div>
                              </div>
                           ))}
                        </div>
                     </div>
                  ))}
                  {inProgress.length === 0 && (
                     <div style={{ textAlign: 'center', padding: 40, opacity: 0.3 }}>Select a course to see its roadmap.</div>
                  )}
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}

function EnrollmentCard({ enrollment }) {
  const course = enrollment.course;
  const progress = parseFloat(enrollment.progress_percentage) || 0;
  const isCompleted = !!enrollment.completed_at;

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }}>
      {course.thumbnail_url
        ? <img src={course.thumbnail_url} alt={course.title} style={{ width: '100%', height: 160, objectFit: 'cover' }} />
        : <div style={{ width: '100%', height: 160, background: 'linear-gradient(135deg, var(--color-surface-2), var(--color-surface))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40 }}>📖</div>
      }
      <div style={{ padding: '16px 20px' }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {course.title}
        </div>
        <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 12 }}>by {course.instructor?.name}</div>

        {/* Progress Bar */}
        <div style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 6 }}>
            <span>{isCompleted ? '✅ Completed' : 'Progress'}</span>
            <span>{progress.toFixed(0)}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%`, background: isCompleted ? 'var(--color-success)' : undefined }} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <Link to={`/dashboard/course/${course.id}/play`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
            <Play size={13} /> {progress > 0 ? 'Continue' : 'Start'}
          </Link>
          {isCompleted && enrollment.certificate_url && (
            <a href={enrollment.certificate_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
              <Award size={13} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
