import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ReactPlayer from 'react-player';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { 
  CheckCircle, Lock, Play, FileText, HelpCircle, 
  ChevronDown, ChevronRight, Send, Award, Clock,
  ChevronLeft, Upload, AlertCircle
} from 'lucide-react';
import api from '../../api/axios';

export default function CoursePlayerPage() {
  const { courseId } = useParams();
  const queryClient = useQueryClient();
  const [activeLesson, setActiveLesson] = useState(null);
  const [expandedModules, setExpandedModules] = useState(new Set([0]));
  const [activeTab, setActiveTab] = useState('content');
  const [comment, setComment] = useState('');
  const [assignmentFile, setAssignmentFile] = useState(null);
  const [assignmentNotes, setAssignmentNotes] = useState('');

  // Quiz Timer State
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef(null);

  const { data, isLoading } = useQuery({
    queryKey: ['course-content', courseId],
    queryFn: () => api.get(`/student/courses/${courseId}/content`).then(r => r.data),
    onSuccess: (d) => {
      if (!activeLesson) {
        // Find first unlocked lesson
        for (const mod of d.modules || []) {
          if (!mod.is_locked && mod.lessons?.[0]) {
            setActiveLesson(mod.lessons[0]);
            break;
          }
        }
      }
    },
  });

  const { data: quizData } = useQuery({
    queryKey: ['quiz', activeLesson?.id],
    queryFn: () => api.get(`/student/lessons/${activeLesson.id}/quiz`).then(r => r.data),
    enabled: activeLesson?.content_type === 'quiz',
  });

  const [answers, setAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);

  // Anti-Cheating: Detect tab switching during quiz
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && activeLesson?.content_type === 'quiz' && !quizResult) {
        // Log to backend
        api.post('/student/activity/log', { 
          action: 'TAB_SWITCH', 
          details: { lesson_id: activeLesson.id, lesson_title: activeLesson.title } 
        }).catch(() => {});
        toast.error('Warning: Tab switching is recorded during the quiz!', { icon: '⚠️' });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [activeLesson, quizResult]);

  // Start timer when quiz data loads
  useEffect(() => {
    if (activeLesson?.content_type === 'quiz' && quizData?.quiz?.timer_minutes) {
      setTimeLeft(quizData.quiz.timer_minutes * 60);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            submitQuizMutation.mutate();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [quizData, activeLesson]);

  const submitQuizMutation = useMutation({
    mutationFn: () => api.post(`/student/quizzes/${quizData.quiz.id}/submit`, { answers }),
    onSuccess: (res) => {
      setQuizResult(res.data);
      clearInterval(timerRef.current);
      if (res.data.passed) {
        completeMutation.mutate(activeLesson.id);
      }
    }
  });

  const submitAssignmentMutation = useMutation({
    mutationFn: () => {
      const formData = new FormData();
      if (assignmentFile) formData.append('file', assignmentFile);
      formData.append('student_notes', assignmentNotes);
      return api.post(`/student/lessons/${activeLesson.id}/assignments`, formData);
    },
    onSuccess: () => {
      toast.success('Assignment submitted successfully!');
      setAssignmentFile(null);
      setAssignmentNotes('');
      completeMutation.mutate(activeLesson.id);
    }
  });

  const completeMutation = useMutation({
    mutationFn: (lessonId) => api.post(`/student/lessons/${lessonId}/complete`),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['course-content', courseId]);
      if (res.data.certificate_url) toast.success('🏆 Certificate Unlocked!');
    },
  });

  const commentMutation = useMutation({
    mutationFn: () => api.post(`/student/lessons/${activeLesson.id}/comments`, { content: comment }),
    onSuccess: () => { setComment(''); queryClient.invalidateQueries(['lesson-comments', activeLesson?.id]); },
  });

  const { data: commentsData } = useQuery({
    queryKey: ['lesson-comments', activeLesson?.id],
    queryFn: () => api.get(`/student/lessons/${activeLesson.id}/comments`).then(r => r.data),
    enabled: !!activeLesson && activeTab === 'comments',
  });

  if (isLoading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0f' }}>Loading...</div>;

  const { modules, enrollment } = data || {};
  const currentProgress = enrollment?.progress_percentage || 0;

  const LESSON_ICONS = { video: Play, pdf: FileText, quiz: HelpCircle, text: FileText, assignment: Upload };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#0a0a0f', overflow: 'hidden' }}>
      {/* Sidebar */}
      <div style={{ width: 320, flexShrink: 0, borderRight: '1px solid var(--color-border)', overflow: 'auto', background: 'var(--color-surface)' }}>
        <div style={{ padding: 24, borderBottom: '1px solid var(--color-border)' }}>
          <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text-dim)', textDecoration: 'none', fontSize: 13, marginBottom: 16 }}>
            <ChevronLeft size={16} /> Back to Dashboard
          </Link>
          <div className="progress-bar" style={{ height: 6, marginBottom: 8 }}>
            <div className="progress-fill" style={{ width: `${currentProgress}%` }} />
          </div>
          <div style={{ fontSize: 12, fontWeight: 600 }}>{Math.round(currentProgress)}% Completed</div>
        </div>

        <div style={{ padding: '12px 0' }}>
          {modules?.map((mod, modIdx) => (
            <div key={mod.id}>
              <div style={{ 
                padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                color: mod.is_locked ? 'var(--color-text-dim)' : 'var(--color-text-primary)', fontSize: 13, fontWeight: 700
              }}>
                <span style={{ flex: 1 }}>{modIdx + 1}. {mod.title}</span>
                {mod.is_locked ? <Lock size={14} /> : (expandedModules.has(modIdx) ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
              </div>
              
              {mod.is_locked && (
                <div style={{ padding: '0 20px 12px', fontSize: 11, color: 'var(--color-warning)' }}>
                   Unlocks in {mod.unlocks_in_days} days
                </div>
              )}

              {!mod.is_locked && (
                <div>
                  {mod.lessons?.map(lesson => {
                    const Icon = LESSON_ICONS[lesson.content_type] || Play;
                    const isActive = activeLesson?.id === lesson.id;
                    const isDone = lesson.progress?.is_completed;
                    
                    return (
                      <button key={lesson.id} onClick={() => setActiveLesson(lesson)} style={{
                        width: '100%', padding: '10px 20px 10px 32px', textAlign: 'left', background: isActive ? 'rgba(99,102,241,0.1)' : 'none',
                        border: 'none', borderLeft: `3px solid ${isActive ? 'var(--color-primary)' : 'transparent'}`,
                        display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer'
                      }}>
                        {isDone ? <CheckCircle size={14} color="var(--color-success)" /> : <Icon size={14} color={isActive ? 'var(--color-primary)' : 'var(--color-text-dim)'} />}
                        <span style={{ fontSize: 13, color: isActive ? 'white' : 'var(--color-text-secondary)', flex: 1 }}>{lesson.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ flex: 1, overflow: 'auto' }}>
          {activeLesson?.content_type === 'video' && (
            <div style={{ background: '#000', aspectRatio: '16/9' }}>
              <ReactPlayer url={activeLesson.content_url} width="100%" height="100%" controls playing onEnded={() => completeMutation.mutate(activeLesson.id)} />
            </div>
          )}

          {activeLesson?.content_type === 'quiz' && (
            <div style={{ padding: 60, maxWidth: 800, margin: '0 auto' }}>
              {quizResult ? (
                <div style={{ textAlign: 'center', background: 'var(--color-surface)', padding: 60, borderRadius: 24, border: '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: 60, marginBottom: 20 }}>{quizResult.passed ? '🎊' : '❌'}</div>
                  <h2 style={{ fontSize: 32, marginBottom: 12 }}>You scored {quizResult.score}%</h2>
                  <p style={{ color: 'var(--color-text-secondary)', marginBottom: 32 }}>{quizResult.passed ? 'Well done! You have successfully passed this quiz.' : 'Dont worry, you can try again.'}</p>
                  {!quizResult.passed && <button className="btn btn-primary" onClick={() => setQuizResult(null)}>Retake Quiz</button>}
                </div>
              ) : (
                <div className="card" style={{ padding: 40 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
                    <h2 style={{ fontSize: 24, fontWeight: 800 }}>{quizData?.quiz?.title}</h2>
                    {timeLeft > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', borderRadius: 8, fontWeight: 700 }}>
                        <Clock size={16} /> {formatTime(timeLeft)}
                      </div>
                    )}
                  </div>
                  {quizData?.quiz?.questions?.map((q, i) => (
                    <div key={q.id} style={{ marginBottom: 40 }}>
                      <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>{i + 1}. {q.question_text}</p>
                      <div style={{ display: 'grid', gap: 12 }}>
                        {q.options?.map((opt, oi) => (
                          <label key={oi} style={{ 
                            padding: '14px 20px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)', borderRadius: 12, 
                            display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', transition: 'all 0.2s'
                          }} className={answers[q.id] === opt.text ? 'selected-option' : ''}>
                            <input type="radio" name={`q${q.id}`} onChange={() => setAnswers({...answers, [q.id]: opt.text})} />
                            {opt.text}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                  <button className="btn btn-primary" style={{ width: '100%', height: 56 }} onClick={() => submitQuizMutation.mutate()} disabled={submitQuizMutation.isPending}>
                    {submitQuizMutation.isPending ? 'Submitting...' : 'Finish Quiz'}
                  </button>
                </div>
              )}
            </div>
          )}

          {activeLesson?.content_type === 'assignment' && (
            <div style={{ padding: 60, maxWidth: 700, margin: '0 auto' }}>
              <div className="card" style={{ padding: 40 }}>
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                   <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(99,102,241,0.1)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                     <Upload size={32} />
                   </div>
                   <h2 style={{ fontSize: 24, fontWeight: 800 }}>Submit Assignment</h2>
                   <p style={{ color: 'var(--color-text-dim)' }}>Please upload your completed work for review.</p>
                </div>
                <div style={{ marginBottom: 24 }}>
                  <label className="form-label">Upload File (PDF/Zip/Doc)</label>
                  <input type="file" className="form-input" onChange={e => setAssignmentFile(e.target.files[0])} />
                </div>
                <div style={{ marginBottom: 24 }}>
                  <label className="form-label">Notes for Instructor</label>
                  <textarea className="form-textarea" placeholder="Describe your submission..." value={assignmentNotes} onChange={e => setAssignmentNotes(e.target.value)} />
                </div>
                <button className="btn btn-primary" style={{ width: '100%', height: 56 }} onClick={() => submitAssignmentMutation.mutate()} disabled={submitAssignmentMutation.isPending || !assignmentFile}>
                  Submit Work
                </button>
              </div>
            </div>
          )}

          {activeLesson?.content_type === 'text' && (
            <div style={{ padding: 60, maxWidth: 900, margin: '0 auto' }} className="prose">
              <h1>{activeLesson.title}</h1>
              <div dangerouslySetInnerHTML={{ __html: activeLesson.content_text }} />
            </div>
          )}

          {activeLesson?.content_type === 'pdf' && (
            <iframe src={activeLesson.content_url} style={{ width: '100%', height: 'calc(100vh - 60px)', border: 'none' }} />
          )}
        </div>

        {/* Footer Bar */}
        <div style={{ height: 60, borderTop: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', px: 24, background: 'var(--color-surface)', justifyContent: 'space-between', padding: '0 24px' }}>
           <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setActiveTab('content')} style={{ background: 'none', border: 'none', color: activeTab === 'content' ? 'var(--color-primary)' : 'var(--color-text-dim)', fontWeight: 600, cursor: 'pointer' }}>Content</button>
              <button onClick={() => setActiveTab('comments')} style={{ background: 'none', border: 'none', color: activeTab === 'comments' ? 'var(--color-primary)' : 'var(--color-text-dim)', fontWeight: 600, cursor: 'pointer' }}>Discussion</button>
           </div>
           {enrollment?.certificate_url && (
              <a href={enrollment.certificate_url} target="_blank" className="btn btn-primary btn-sm">
                <Award size={14} /> Download Certificate
              </a>
           )}
        </div>
      </div>
    </div>
  );
}
