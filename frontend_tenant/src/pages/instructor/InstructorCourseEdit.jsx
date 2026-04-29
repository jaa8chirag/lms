import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Book, Plus, Video, FileText, HelpCircle, ChevronRight, CheckCircle, ArrowLeft } from 'lucide-react';

export default function InstructorCourseEdit() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [newModuleTitle, setNewModuleTitle] = useState('');
  
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [activeModuleId, setActiveModuleId] = useState(null);
  const [newLesson, setNewLesson] = useState({ title: '', content_type: 'video', content_url: '' });

  useEffect(() => {
    fetchCurriculum();
  }, [courseId]);

  const fetchCurriculum = async () => {
    try {
      const res = await api.get(`/instructor/courses/${courseId}/curriculum`);
      if (res.data.success) {
        setModules(res.data.modules);
      }
    } catch (error) {
      toast.error('Failed to load curriculum');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateModule = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/instructor/courses/${courseId}/modules`, { title: newModuleTitle, sort_order: modules.length + 1 });
      toast.success('Module created!');
      setNewModuleTitle('');
      setShowModuleModal(false);
      fetchCurriculum();
    } catch (error) {
      toast.error('Failed to create module');
    }
  };

  const handleCreateLesson = async (e) => {
    e.preventDefault();
    try {
      const parentModule = modules.find(m => m.id === activeModuleId);
      await api.post(`/instructor/modules/${activeModuleId}/lessons`, { 
        ...newLesson, 
        sort_order: parentModule.lessons.length + 1 
      });
      toast.success('Lesson created!');
      setNewLesson({ title: '', content_type: 'video', content_url: '' });
      setShowLessonModal(false);
      fetchCurriculum();
    } catch (error) {
      toast.error('Failed to create lesson');
    }
  };

  const openLessonModal = (moduleId) => {
    setActiveModuleId(moduleId);
    setShowLessonModal(true);
  };

  if (loading) return <div>Loading course builder...</div>;

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '24px 0' }}>
      <button 
        onClick={() => navigate('/instructor')}
        style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'transparent', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', marginBottom: 24, fontSize: 14 }}
      >
        <ArrowLeft size={16} /> Back to My Courses
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800 }}>Course Builder</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: 8 }}>Organize your curriculum by creating modules and adding lessons or quizzes.</p>
        </div>
        <button onClick={() => setShowModuleModal(true)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Plus size={18} /> Add Module
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {modules.map((mod, index) => (
          <div key={mod.id} className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--color-border)' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>Module {index + 1}</span>
                {mod.title}
              </h3>
              <button onClick={() => openLessonModal(mod.id)} className="btn" style={{ background: 'var(--color-background)', border: '1px solid var(--color-border)', padding: '6px 12px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Plus size={14} /> Add Content
              </button>
            </div>
            
            <div style={{ padding: 24 }}>
              {mod.lessons?.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '20px 0' }}>
                  No lessons yet. Add a video, PDF, or quiz.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {mod.lessons.map((lesson, idx) => (
                    <div key={lesson.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px', background: 'var(--color-background)', borderRadius: 8, border: '1px solid var(--color-border)' }}>
                      <div style={{ color: 'var(--color-text-muted)', fontWeight: 600, width: 24 }}>{idx + 1}</div>
                      <div style={{ color: 'var(--color-primary)' }}>
                        {lesson.content_type === 'video' && <Video size={20} />}
                        {lesson.content_type === 'pdf' && <FileText size={20} />}
                        {lesson.content_type === 'quiz' && <HelpCircle size={20} />}
                      </div>
                      <div style={{ flex: 1 }}>
                        <h4 style={{ fontWeight: 600, fontSize: 15 }}>{lesson.title}</h4>
                        <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4, display: 'flex', gap: 12 }}>
                          <span style={{ textTransform: 'capitalize' }}>{lesson.content_type}</span>
                          {lesson.duration_days > 0 && <span>• {lesson.duration_days} Day(s)</span>}
                          {lesson.content_url && <span>• Has Attachment</span>}
                        </div>
                      </div>
                      <button className="btn" style={{ padding: '6px 12px', fontSize: 12, background: 'transparent', border: '1px solid var(--color-border)' }}>Edit</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {modules.length === 0 && (
          <div style={{ textAlign: 'center', padding: 60, border: '1px dashed var(--color-border)', borderRadius: 16 }}>
            <Book size={48} color="var(--color-text-muted)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: 18, marginBottom: 8 }}>Empty Curriculum</h3>
            <p style={{ color: 'var(--color-text-secondary)' }}>Start by adding your first module.</p>
          </div>
        )}
      </div>

      {/* --- MODALS --- */}
      {showModuleModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: 400 }}>
            <h3 style={{ marginBottom: 20 }}>Create Module</h3>
            <form onSubmit={handleCreateModule}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Module Title</label>
              <input required type="text" value={newModuleTitle} onChange={e => setNewModuleTitle(e.target.value)} className="input-field" style={{ width: '100%', marginBottom: 20 }} placeholder="e.g. Introduction to Calculus" />
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowModuleModal(false)} className="btn" style={{ background: 'transparent', border: '1px solid var(--color-border)' }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showLessonModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: 500 }}>
            <h3 style={{ marginBottom: 20 }}>Add Lesson</h3>
            <form onSubmit={handleCreateLesson}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Lesson Title</label>
              <input required type="text" value={newLesson.title} onChange={e => setNewLesson({...newLesson, title: e.target.value})} className="input-field" style={{ width: '100%', marginBottom: 16 }} placeholder="e.g. Basics of Algebra" />
              
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Content Type</label>
              <select value={newLesson.content_type} onChange={e => setNewLesson({...newLesson, content_type: e.target.value})} className="input-field" style={{ width: '100%', marginBottom: 16 }}>
                <option value="video">Video Lesson</option>
                <option value="pdf">PDF Document</option>
                <option value="quiz">Interactive Quiz</option>
              </select>

              {newLesson.content_type !== 'quiz' && (
                <>
                  <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Media URL (YouTube/S3)</label>
                  <input type="text" value={newLesson.content_url} onChange={e => setNewLesson({...newLesson, content_url: e.target.value})} className="input-field" style={{ width: '100%', marginBottom: 16 }} placeholder="https://..." />
                </>
              )}

              <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Topic Duration (Expected Days)</label>
              <input type="number" min="1" value={newLesson.duration_days || 1} onChange={e => setNewLesson({...newLesson, duration_days: parseInt(e.target.value)})} className="input-field" style={{ width: '100%', marginBottom: 24 }} />

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowLessonModal(false)} className="btn" style={{ background: 'transparent', border: '1px solid var(--color-border)' }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Lesson</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
