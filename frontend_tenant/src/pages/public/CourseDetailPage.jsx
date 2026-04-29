import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { 
  Play, CheckCircle, Clock, Users, Star, Lock, Tag, 
  ChevronDown, ChevronUp, BookOpen, Award, Globe, 
  Calendar, Shield, BarChart, MessageCircle, AlertCircle
} from 'lucide-react';
import api from '../../api/axios';
import { useAuthStore } from '../../store/authStore';

export default function CourseDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [expandedModules, setExpandedModules] = useState(new Set([0]));

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['course-detail', slug],
    queryFn: () => api.get(`/public/courses/${encodeURIComponent(slug)}`).then(r => r.data),
    retry: 1,
  });

  const course = data?.course;
  const finalPrice = course ? Math.max(0, parseFloat(course.price) - (appliedCoupon?.discount_amount || 0)) : 0;

  const couponMutation = useMutation({
    mutationFn: () => api.post('/public/validate-coupon', { code: couponCode, course_id: course?.id, amount: parseFloat(course?.price) }),
    onSuccess: (res) => { 
      setAppliedCoupon(res.data); 
      toast.success(`Coupon applied! Saved ₹${res.data.discount_amount}`); 
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Invalid coupon.'),
  });

  const enrollMutation = useMutation({
    mutationFn: () => api.post('/payments/razorpay/create-order', { course_id: course.id, coupon_code: appliedCoupon?.coupon?.code }),
    onSuccess: (res) => {
      if (res.data.enrolled) {
        toast.success('Enrolled successfully!');
        navigate('/dashboard');
        return;
      }
      // Open Razorpay checkout
      const options = {
        key: res.data.key_id,
        amount: res.data.amount * 100,
        currency: res.data.currency,
        name: course.title,
        description: `Enroll in ${course.title}`,
        order_id: res.data.order_id,
        handler: async (response) => {
          try {
            await api.post('/payments/razorpay/verify', { ...response, course_id: course.id });
            toast.success('🎉 Enrollment confirmed!');
            navigate('/dashboard');
          } catch (e) {
            toast.error('Verification failed. Please contact support.');
          }
        },
        theme: { color: '#6366f1' },
        modal: {
          ondismiss: () => toast.error('Payment cancelled.')
        }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Payment failed.'),
  });

  const handleEnroll = () => {
    if (!isAuthenticated) { 
      toast('Please login to enroll', { icon: '🔑' });
      navigate(`/login?redirect=/course/${encodeURIComponent(slug)}`); 
      return; 
    }
    enrollMutation.mutate();
  };

  const toggleModule = (index) => {
    setExpandedModules(s => {
      const n = new Set(s);
      if (n.has(index)) n.delete(index);
      else n.add(index);
      return n;
    });
  };

  if (isLoading) return (
    <div style={{ padding: '80px 0', background: 'var(--color-bg)' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 40 }}>
          <div>
            <div className="skeleton" style={{ height: 40, width: '60%', marginBottom: 20 }} />
            <div className="skeleton" style={{ height: 100, width: '100%', marginBottom: 40 }} />
            <div className="skeleton" style={{ height: 300, width: '100%', borderRadius: 16 }} />
          </div>
          <div className="skeleton" style={{ height: 500, borderRadius: 16 }} />
        </div>
      </div>
    </div>
  );

  if (isError || !course) return (
    <div style={{ padding: '120px 0', textAlign: 'center', background: 'var(--color-bg)', minHeight: '80vh' }}>
      <div className="container">
        <div style={{ fontSize: 64, marginBottom: 24 }}>😕</div>
        <h2 style={{ fontSize: 32, fontWeight: 800, marginBottom: 16 }}>
          {isError ? 'Oops! Something went wrong' : 'Course Not Found'}
        </h2>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 32, maxWidth: 500, margin: '0 auto 32px' }}>
          {isError 
            ? 'We encountered an error while fetching the course details. Please try again later.' 
            : 'The course you are looking for might have been moved or unpublished.'}
        </p>
        <Link to="/courses" className="btn btn-primary btn-lg">Browse Other Courses</Link>
      </div>
    </div>
  );

  const totalLessons = course.modules?.reduce((sum, m) => sum + (m.lessons?.length || 0), 0) || 0;
  const ratingCount = course.reviews?.length || 0;

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh' }}>
      {/* ---- Premium Hero ---- */}
      <div style={{ 
        background: 'radial-gradient(circle at top right, rgba(99,102,241,0.05), transparent), var(--color-surface)', 
        borderBottom: '1px solid var(--color-border)', 
        padding: '80px 0 60px' 
      }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 60, alignItems: 'start' }}>
          {/* Left: Details */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            {course.category && (
              <span className="badge badge-primary" style={{ marginBottom: 20, padding: '6px 14px', fontSize: 13 }}>
                {course.category.name}
              </span>
            )}
            <h1 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 900, lineHeight: 1.1, marginBottom: 20 }}>
              {course.title}
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 18, lineHeight: 1.6, marginBottom: 32, maxWidth: 700 }}>
              {course.short_description || course.description?.slice(0, 200)}...
            </p>
            
            <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', marginBottom: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(251, 191, 36, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Star size={20} fill="#fbbf24" color="#fbbf24" />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>{course.average_rating || '4.8'}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{ratingCount} Ratings</div>
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Users size={20} color="var(--color-primary)" />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>{course.total_students || '1,240'}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Students</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Globe size={20} color="var(--color-success)" />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>{course.language || 'English'}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Language</div>
                </div>
              </div>
            </div>

            {course.instructor && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: 12, width: 'fit-content' }}>
                <img src={course.instructor.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(course.instructor.name)}&background=6366f1&color=fff`}
                  style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-border)' }} alt={course.instructor.name} />
                <div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Created by</div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{course.instructor.name}</div>
                </div>
              </div>
            )}
          </motion.div>

          {/* Right: Sticky Sidebar */}
          <div style={{ position: 'sticky', top: 100, zIndex: 10 }}>
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }}
              className="glass-card" 
              style={{ padding: 28, boxShadow: 'var(--shadow-lg)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              {course.thumbnail_url && (
                <div style={{ borderRadius: 12, overflow: 'hidden', marginBottom: 24, aspectRatio: '16/9', position: 'relative' }}>
                  <img src={course.thumbnail_url} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      <Play size={24} color="#000" fill="#000" />
                    </div>
                  </div>
                </div>
              )}
              
              <div style={{ marginBottom: 24, display: 'flex', alignItems: 'baseline', gap: 12 }}>
                <span style={{ fontSize: 42, fontWeight: 900, color: 'var(--color-text-primary)' }}>
                  {course.is_free || finalPrice == 0 ? 'FREE' : `₹${finalPrice.toLocaleString()}`}
                </span>
                {course.compare_price && parseFloat(course.compare_price) > finalPrice && (
                  <span style={{ fontSize: 20, color: 'var(--color-text-muted)', textDecoration: 'line-through' }}>
                    ₹{parseFloat(course.compare_price).toLocaleString()}
                  </span>
                )}
                {!course.is_free && finalPrice > 0 && course.compare_price && (
                  <span className="badge badge-success" style={{ marginLeft: 'auto' }}>
                    {Math.round((1 - finalPrice / parseFloat(course.compare_price)) * 100)}% OFF
                  </span>
                )}
              </div>

              {/* Coupon UI */}
              {!course.is_free && !appliedCoupon && (
                <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                  <input type="text" placeholder="Coupon code" className="form-input" value={couponCode}
                    onChange={e => setCouponCode(e.target.value.toUpperCase())} style={{ flex: 1 }} />
                  <button className="btn btn-secondary" onClick={() => couponMutation.mutate()}
                    disabled={!couponCode || couponMutation.isPending}>
                    Apply
                  </button>
                </div>
              )}
              {appliedCoupon && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 10, marginBottom: 20 }}>
                  <Tag size={16} color="var(--color-success)" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, color: 'var(--color-success)', fontWeight: 700 }}>{appliedCoupon.coupon.code}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-success)' }}>Saved ₹{appliedCoupon.discount_amount}</div>
                  </div>
                  <button onClick={() => setAppliedCoupon(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', fontSize: 18 }}>×</button>
                </div>
              )}

              {course.is_enrolled ? (
                <Link 
                  to="/dashboard" 
                  className="btn btn-success btn-lg" 
                  style={{ width: '100%', marginBottom: 20, height: 56, fontSize: 17, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <BookOpen size={20} style={{ marginRight: 8 }} /> Go to Dashboard
                </Link>
              ) : (
                <button 
                  className="btn btn-primary btn-lg" 
                  style={{ width: '100%', marginBottom: 20, height: 56, fontSize: 17 }}
                  onClick={handleEnroll} 
                  disabled={enrollMutation.isPending}
                >
                  {enrollMutation.isPending ? 'Processing...' : (course.is_free || finalPrice == 0 ? 'Enroll Now (Free)' : 'Buy Now')}
                </button>
              )}

              <div style={{ marginBottom: 24 }}>
                <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'var(--color-text-primary)' }}>This course includes:</h4>
                <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 12 }}>
                  {[
                    { icon: <Play size={14} />, text: `${totalLessons} Lessons on-demand` },
                    { icon: <Clock size={14} />, text: `${Math.round(course.total_duration_minutes / 60) || 0}h total length` },
                    { icon: <BookOpen size={14} />, text: 'Downloadable resources' },
                    { icon: <Award size={14} />, text: course.has_certificate ? 'Certificate of completion' : 'Shareable certificate' },
                    { icon: <Shield size={14} />, text: 'Full lifetime access' },
                    { icon: <Globe size={14} />, text: 'Access on mobile and TV' },
                  ].map((item, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: 'var(--color-text-secondary)' }}>
                      <span style={{ color: 'var(--color-primary)' }}>{item.icon}</span>
                      {item.text}
                    </li>
                  ))}
                </ul>
              </div>

              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 16, textAlign: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--color-text-muted)', fontWeight: 500 }}>
                  30-Day Money-Back Guarantee
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* ---- Main Content Grid ---- */}
      <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 60, padding: '60px 0' }}>
        <div style={{ overflow: 'hidden' }}>
          
          {/* What you'll learn */}
          {course.what_you_learn?.length > 0 && (
            <section style={{ marginBottom: 60, padding: 32, background: 'var(--color-surface)', borderRadius: 20, border: '1px solid var(--color-border)' }}>
              <h3 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>What you'll learn</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {course.what_you_learn.map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'start' }}>
                    <CheckCircle size={18} color="var(--color-success)" style={{ marginTop: 3, flexShrink: 0 }} />
                    <span style={{ fontSize: 15, color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Description */}
          <section style={{ marginBottom: 60 }}>
            <h3 style={{ fontSize: 24, fontWeight: 800, marginBottom: 20 }}>Description</h3>
            <div style={{ 
              fontSize: 16, color: 'var(--color-text-secondary)', lineHeight: 1.8, 
              whiteSpace: 'pre-wrap', 
              maxHeight: 'none'
            }}>
              {course.description}
            </div>
          </section>

          {/* Curriculum */}
          <section style={{ marginBottom: 60 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <h3 style={{ fontSize: 24, fontWeight: 800 }}>Course Curriculum</h3>
              <div style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>
                {course.modules?.length} sections • {totalLessons} lessons • {Math.round(course.total_duration_minutes / 60)}h total length
              </div>
            </div>
            
            <div style={{ display: 'grid', gap: 12 }}>
              {course.modules?.map((mod, i) => (
                <div key={mod.id} style={{ border: '1px solid var(--color-border)', borderRadius: 16, overflow: 'hidden' }}>
                  <button
                    onClick={() => toggleModule(i)}
                    style={{
                      width: '100%', padding: '20px 24px', background: 'var(--color-surface)', border: 'none',
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer',
                      color: 'var(--color-text-primary)', transition: 'background 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      {expandedModules.has(i) ? <ChevronUp size={20} color="var(--color-text-muted)" /> : <ChevronDown size={20} color="var(--color-text-muted)" />}
                      <span style={{ fontSize: 16, fontWeight: 700 }}>{mod.title}</span>
                    </div>
                    <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{mod.lessons?.length || 0} lessons</span>
                  </button>
                  
                  <AnimatePresence>
                    {expandedModules.has(i) && (
                      <motion.div 
                        initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                        style={{ background: 'var(--color-bg)', borderTop: '1px solid var(--color-border)', overflow: 'hidden' }}
                      >
                        {mod.lessons?.map(lesson => (
                          <div key={lesson.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: lesson.is_preview ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                              {lesson.is_preview ? <Play size={14} color="var(--color-primary)" /> : <Lock size={14} color="var(--color-text-muted)" />}
                            </div>
                            <span style={{ flex: 1, fontSize: 15, color: lesson.is_preview ? 'var(--color-text-primary)' : 'var(--color-text-secondary)' }}>{lesson.title}</span>
                            {lesson.is_preview && <span className="badge badge-primary">Preview</span>}
                            {lesson.duration_minutes > 0 && <span style={{ fontSize: 13, color: 'var(--color-text-muted)', width: 60, textAlign: 'right' }}>{lesson.duration_minutes}m</span>}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </section>

          {/* Instructor Profile */}
          {course.instructor && (
            <section style={{ marginBottom: 60, padding: 40, background: 'var(--color-surface)', borderRadius: 24, border: '1px solid var(--color-border)' }}>
              <h3 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>About the Instructor</h3>
              <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
                <div style={{ textAlign: 'center' }}>
                  <img src={course.instructor.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(course.instructor.name)}&background=6366f1&color=fff`}
                    style={{ width: 120, height: 120, borderRadius: '50%', objectFit: 'cover', marginBottom: 16, border: '4px solid var(--color-border)' }} alt={course.instructor.name} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--color-text-muted)' }}><Star size={14} fill="#fbbf24" color="#fbbf24" /> 4.9 Rating</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--color-text-muted)' }}><Users size={14} /> 50,000+ Students</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--color-text-muted)' }}><Play size={14} /> 12 Courses</div>
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 300 }}>
                  <h4 style={{ fontSize: 20, fontWeight: 800, color: 'var(--color-primary)', marginBottom: 4 }}>{course.instructor.name}</h4>
                  <div style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 16 }}>Expert Instructor & Software Architect</div>
                  <div style={{ fontSize: 15, color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>
                    {course.instructor.bio || "With over 10 years of experience in the industry, I've helped thousands of students master complex concepts through practical, real-world examples. My teaching philosophy focuses on building strong foundations and then applying them to solve interesting problems."}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Reviews Section */}
          <section id="reviews">
            <h3 style={{ fontSize: 24, fontWeight: 800, marginBottom: 32 }}>Student Reviews</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 48, marginBottom: 48, alignItems: 'center' }}>
              <div style={{ textAlign: 'center', padding: '32px', background: 'var(--color-surface)', borderRadius: 20 }}>
                <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1, marginBottom: 8 }}>{course.average_rating || '4.8'}</div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 4, marginBottom: 12 }}>
                  {[1, 2, 3, 4, 5].map(i => <Star key={i} size={18} fill={i <= 4 ? "#fbbf24" : "none"} color="#fbbf24" />)}
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)' }}>Course Rating</div>
              </div>
              
              <div style={{ display: 'grid', gap: 10 }}>
                {[5, 4, 3, 2, 1].map(star => {
                  const percentage = star === 5 ? 75 : star === 4 ? 20 : star === 3 ? 3 : 1;
                  return (
                    <div key={star} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div className="progress-bar" style={{ flex: 1, height: 8 }}>
                        <div className="progress-fill" style={{ width: `${percentage}%` }} />
                      </div>
                      <div style={{ display: 'flex', gap: 2, width: 80 }}>
                        {[...Array(star)].map((_, i) => <Star key={i} size={12} fill="#fbbf24" color="#fbbf24" />)}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--color-text-muted)', width: 30 }}>{percentage}%</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'grid', gap: 24 }}>
              {course.reviews?.length > 0 ? (
                course.reviews.map((rev, i) => (
                  <div key={rev.id} style={{ padding: 24, borderBottom: '1px solid var(--color-border)' }}>
                    <div style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
                      <img src={rev.student?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(rev.student?.name || 'User')}&background=random`}
                        style={{ width: 44, height: 44, borderRadius: '50%' }} alt="User" />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{rev.student?.name || 'Student'}</div>
                        <div style={{ display: 'flex', gap: 2, marginTop: 4 }}>
                          {[...Array(5)].map((_, i) => <Star key={i} size={12} fill={i < rev.rating ? "#fbbf24" : "none"} color="#fbbf24" />)}
                          <span style={{ fontSize: 12, color: 'var(--color-text-muted)', marginLeft: 8 }}>2 months ago</span>
                        </div>
                      </div>
                    </div>
                    <p style={{ fontSize: 15, color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{rev.review}</p>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', background: 'var(--color-surface)', borderRadius: 16 }}>
                  <MessageCircle size={32} color="var(--color-text-muted)" style={{ marginBottom: 16 }} />
                  <p style={{ color: 'var(--color-text-secondary)' }}>No reviews yet. Be the first to review this course!</p>
                </div>
              )}
            </div>
          </section>

        </div>

        {/* This column is empty in main grid because sidebar is sticky in the hero grid */}
        <div />
      </div>
      
      {/* FAQ Section */}
      <div style={{ background: 'var(--color-surface)', padding: '80px 0', borderTop: '1px solid var(--color-border)' }}>
        <div className="container" style={{ maxWidth: 800 }}>
          <h3 style={{ fontSize: 32, fontWeight: 900, textAlign: 'center', marginBottom: 48 }}>Frequently Asked Questions</h3>
          <div style={{ display: 'grid', gap: 16 }}>
            {[
              { q: "Is there a certificate after completion?", a: "Yes, once you complete all lessons and pass the final quiz (if applicable), a digital certificate will be generated automatically in your dashboard." },
              { q: "Can I access this course on my mobile?", a: "Absolutely! Our platform is fully responsive. You can also download our mobile app for an even better offline experience." },
              { q: "What if I have doubts during the course?", a: "Each lesson has a discussion section where you can ask questions. Our instructors and community members are very active in helping out." },
              { q: "Is there a refund policy?", a: "Yes, we offer a 30-day money-back guarantee if you are not satisfied with the course content." }
            ].map((faq, i) => (
              <details key={i} style={{ padding: '20px 24px', background: 'var(--color-bg)', borderRadius: 16, border: '1px solid var(--color-border)' }}>
                <summary style={{ fontWeight: 700, cursor: 'pointer', outline: 'none', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {faq.q}
                  <ChevronDown size={18} />
                </summary>
                <div style={{ marginTop: 16, color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
      
      {/* Floating CTA for Mobile */}
      <div className="mobile-only" style={{ 
        position: 'fixed', bottom: 0, left: 0, right: 0, 
        padding: '16px', background: 'rgba(15, 14, 23, 0.9)', 
        backdropFilter: 'blur(10px)', borderTop: '1px solid var(--color-border)',
        zIndex: 100, display: 'none'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ fontSize: 24, fontWeight: 900 }}>₹{finalPrice.toLocaleString()}</div>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleEnroll}>Buy Now</button>
        </div>
      </div>

      <style>{`
        @media (max-width: 992px) {
          .container { display: flex !important; flex-direction: column !important; }
          .container > div { width: 100% !important; }
          .container > div:nth-child(2) { position: static !important; order: -1; margin-bottom: 40px; }
          .mobile-only { display: block !important; }
        }
        details summary::-webkit-details-marker { display: none; }
      `}</style>
    </div>
  );
}
