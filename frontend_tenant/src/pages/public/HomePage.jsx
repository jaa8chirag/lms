import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Star, Users, ChevronRight, Award, Zap, Shield, Globe } from 'lucide-react';
import api from '../../api/axios';

// ---- Section Components registered in the Website Builder ----
const HeroSection = ({ headline, subtext, buttonText, buttonLink, backgroundImage }) => (
  <section style={{
    position: 'relative', padding: '120px 0 100px', overflow: 'hidden',
    background: backgroundImage
      ? `linear-gradient(rgba(15,14,23,0.85), rgba(15,14,23,0.98)), url(${backgroundImage}) center/cover`
      : 'var(--color-bg)',
  }}>
    {/* Animated gradient orbs */}
    <div style={{ position: 'absolute', top: '-50%', left: '-10%', width: 800, height: 800, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
    <div style={{ position: 'absolute', bottom: '-30%', right: '-5%', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(14,165,233,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

    <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: 99, padding: '8px 20px', fontSize: 13, color: 'var(--color-primary-light)', marginBottom: 32,
          fontWeight: 600, letterSpacing: '0.5px'
        }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-primary)', boxShadow: '0 0 10px var(--color-primary)' }} />
          START YOUR JOURNEY TODAY
        </div>
        <h1 style={{ fontSize: 'clamp(40px, 6vw, 80px)', fontWeight: 900, fontFamily: 'var(--font-heading)', lineHeight: 1.05, marginBottom: 24, maxWidth: 900, margin: '0 auto 24px' }}>
          {headline || 'Elevate Your Skills with'}
          <br />
          <span className="text-gradient">Industry-Leading Experts</span>
        </h1>
        <p style={{ fontSize: 'clamp(16px, 2vw, 20px)', color: 'var(--color-text-secondary)', marginBottom: 48, maxWidth: 700, margin: '0 auto 48px', lineHeight: 1.6 }}>
          {subtext || 'Access premium courses, world-class instructors, and a community of learners dedicated to excellence.'}
        </p>
        <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to={buttonLink || '/courses'} className="btn btn-primary btn-lg" style={{ height: 58, padding: '0 36px' }}>
            Explore All Courses <ChevronRight size={20} />
          </Link>
          <Link to="/register" className="btn btn-secondary btn-lg" style={{ height: 58, padding: '0 36px' }}>
            Join for Free
          </Link>
        </div>
      </motion.div>
    </div>
  </section>
);

const CategoryGrid = () => {
  const { data } = useQuery({
    queryKey: ['public-categories'],
    queryFn: () => api.get('/public/categories').then(r => r.data),
  });

  const categories = data?.categories || [
    { name: 'Development', icon: '💻', count: 12, slug: 'development' },
    { name: 'Design', icon: '🎨', count: 8, slug: 'design' },
    { name: 'Business', icon: '📈', count: 15, slug: 'business' },
    { name: 'Marketing', icon: '🚀', count: 10, slug: 'marketing' },
  ];

  return (
    <section style={{ padding: '80px 0', background: 'var(--color-bg)' }}>
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 50 }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, marginBottom: 12 }}>Top Categories</h2>
          <p style={{ color: 'var(--color-text-secondary)' }}>Explore courses by your interest</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24 }}>
          {categories.map((cat, i) => (
            <Link key={i} to={`/courses?category=${cat.slug}`} style={{ textDecoration: 'none' }}>
              <motion.div 
                whileHover={{ y: -8, background: 'var(--color-surface-2)' }}
                style={{ 
                  padding: 32, background: 'var(--color-surface)', borderRadius: 24, 
                  border: '1px solid var(--color-border)', textAlign: 'center', transition: 'background 0.3s'
                }}
              >
                <div style={{ fontSize: 48, marginBottom: 16 }}>{cat.icon || '📚'}</div>
                <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{cat.name}</h3>
                <p style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>{cat.count || 0} Courses</p>
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

const FeaturedCourses = ({ title, count }) => {
  const { data, isLoading } = useQuery({
    queryKey: ['featured-courses'],
    queryFn: () => api.get(`/public/courses?limit=${count || 4}&sort=popular`).then(r => r.data),
  });

  return (
    <section style={{ padding: '100px 0', background: 'rgba(255,255,255,0.01)' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 48 }}>
          <div>
            <h2 style={{ fontSize: 36, fontWeight: 800, marginBottom: 12 }}>{title || 'Trending Programs'}</h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 16 }}>The most popular courses chosen by thousands of students</p>
          </div>
          <Link to="/courses" className="btn btn-outline desktop-only">View All <ChevronRight size={16} /></Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 30 }}>
          {isLoading
            ? Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 380, borderRadius: 20 }} />)
            : data?.courses?.map((course, i) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <CourseCard course={course} />
                </motion.div>
              ))
          }
        </div>
      </div>
    </section>
  );
};

const StatsSection = ({ stats }) => {
  const defaultStats = [
    { value: '50k+', label: 'Happy Students', icon: <Users size={24} />, color: '#6366f1' },
    { value: '120+', label: 'Expert Mentors', icon: <Star size={24} />, color: '#fbbf24' },
    { value: '450+', label: 'Quality Courses', icon: <BookOpen size={24} />, color: '#10b981' },
    { value: '100%', label: 'Success Rate', icon: <Award size={24} />, color: '#0ea5e9' },
  ];
  const items = stats || defaultStats;

  return (
    <section style={{ padding: '80px 0', background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 40 }}>
          {items.map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
              style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ 
                width: 60, height: 60, borderRadius: 16, 
                background: `rgba(255,255,255,0.03)`, 
                border: '1px solid var(--color-border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: stat.color || 'var(--color-primary)'
              }}>
                {stat.icon}
              </div>
              <div>
                <div style={{ fontSize: 32, fontWeight: 900, fontFamily: 'var(--font-heading)', color: 'var(--color-text-primary)', lineHeight: 1.1 }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: 14, color: 'var(--color-text-secondary)', marginTop: 4 }}>{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const FeaturesSection = () => (
  <section style={{ padding: '100px 0', background: 'var(--color-bg)' }}>
    <div className="container">
      <div style={{ textAlign: 'center', marginBottom: 60 }}>
        <h2 style={{ fontSize: 36, fontWeight: 800, marginBottom: 16 }}>Learn Your Way</h2>
        <p style={{ color: 'var(--color-text-secondary)', maxWidth: 600, margin: '0 auto' }}>Our platform is designed to give you the best learning experience possible.</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 32 }}>
        {[
          { title: 'Learn Anywhere', desc: 'Access your courses on any device, anytime. Learn at your own pace.', icon: <Globe /> },
          { title: 'Expert Instruction', desc: 'Learn from industry professionals with years of experience.', icon: <Zap /> },
          { title: 'Verified Certificates', desc: 'Earn recognized certificates to showcase your achievements.', icon: <Award /> },
          { title: 'Safe & Secure', desc: 'Your data and payments are always protected with enterprise-grade security.', icon: <Shield /> },
        ].map((feat, i) => (
          <div key={i} style={{ padding: 40, background: 'var(--color-surface)', borderRadius: 24, border: '1px solid var(--color-border)' }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(99,102,241,0.1)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
              {feat.icon}
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>{feat.title}</h3>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{feat.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const TestimonialsSection = ({ title, testimonials }) => {
  const defaultTestimonials = [
    { name: 'Rahul Kumar', role: 'Software Engineer', text: "The courses here completely transformed my career. The structured curriculum and hands-on projects are exceptional.", avatar: '👨‍💻' },
    { name: 'Priya Sharma', role: 'Data Analyst', text: "Excellent content, expert instructors. I managed to switch my career path within 3 months of joining.", avatar: '👩‍💼' },
    { name: 'Amit Singh', role: 'UX Designer', text: "The best learning platform I've used. The community support and live sessions make a huge difference.", avatar: '🎓' },
  ];
  const items = (testimonials?.length ? testimonials : defaultTestimonials);

  return (
    <section style={{ padding: '100px 0', background: 'var(--color-bg)' }}>
      <div className="container">
        <h2 style={{ textAlign: 'center', fontSize: 36, fontWeight: 800, marginBottom: 60 }}>{title || 'What Our Students Say'}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 30 }}>
          {items.map((t, i) => (
            <motion.div key={i} whileHover={{ y: -10 }}
              style={{ 
                padding: 40, background: 'rgba(255,255,255,0.02)', borderRadius: 24, border: '1px solid var(--color-border)',
                position: 'relative', overflow: 'hidden'
              }}>
              <div style={{ position: 'absolute', top: 20, right: 20, fontSize: 60, opacity: 0.1, fontFamily: 'serif' }}>"</div>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.8, marginBottom: 32, fontSize: 15 }}>
                {t.text}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                {t.avatar_url
                  ? <img src={t.avatar_url} style={{ width: 50, height: 50, borderRadius: '50%', objectFit: 'cover' }} alt={t.name} />
                  : <div style={{ width: 50, height: 50, borderRadius: '50%', background: 'var(--color-surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{t.avatar || '👤'}</div>
                }
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{t.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const ContactSection = ({ title }) => (
  <section style={{ padding: '100px 0', background: 'linear-gradient(135deg, var(--color-surface), var(--color-bg))' }}>
    <div className="container" style={{ maxWidth: 900 }}>
      <div style={{ 
        padding: '60px 40px', background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))', 
        borderRadius: 32, textAlign: 'center', color: 'white', boxShadow: 'var(--shadow-glow)'
      }}>
        <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, marginBottom: 16, color: 'white' }}>{title || 'Ready to Start Your Future?'}</h2>
        <p style={{ color: 'rgba(255,255,255,0.9)', marginBottom: 40, fontSize: 18, maxWidth: 600, margin: '0 auto 40px' }}>
          Join thousands of students already learning. Get unlimited access to all courses with our premium subscription.
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" className="btn btn-lg" style={{ background: 'white', color: 'var(--color-primary)', height: 56, padding: '0 40px' }}>
            Get Started Now
          </Link>
          <Link to="/courses" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', height: 56, padding: '0 40px' }}>
            Browse Courses
          </Link>
        </div>
      </div>
    </div>
  </section>
);

// Registry — maps builder section type names to components
export const SectionComponentRegistry = {
  HeroSection,
  CategoryGrid,
  FeaturedCourses,
  StatsSection,
  FeaturesSection,
  TestimonialsSection,
  ContactSection,
};

// ---- CourseCard Component (used inside FeaturedCourses and CoursesPage) ----
export const CourseCard = ({ course }) => (
  <Link to={`/course/${encodeURIComponent(course.slug)}`} style={{ textDecoration: 'none', display: 'block' }}>
    <div className="course-card" style={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 20 }}>
      <div style={{ position: 'relative' }}>
        {course.thumbnail_url
          ? <img src={course.thumbnail_url} alt={course.title} className="course-thumbnail" style={{ borderTopLeftRadius: 20, borderTopRightRadius: 20 }} />
          : <div className="course-thumbnail" style={{
              background: 'linear-gradient(135deg, var(--color-surface-2), var(--color-surface))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 50, borderTopLeftRadius: 20, borderTopRightRadius: 20
            }}>📖</div>
        }
        {course.is_free && (
          <div style={{ position: 'absolute', top: 12, left: 12 }}>
            <span className="badge badge-success" style={{ padding: '5px 12px', fontSize: 10 }}>FREE</span>
          </div>
        )}
      </div>
      <div className="course-info" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 24 }}>
        {course.category && (
          <span className="badge badge-primary" style={{ marginBottom: 12, alignSelf: 'flex-start' }}>{course.category.name}</span>
        )}
        <div className="course-title" style={{ fontSize: 18, fontWeight: 700, marginBottom: 12, lineHeight: 1.4 }}>{course.title}</div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 2 }}>
            {[1, 2, 3, 4, 5].map(star => (
              <Star key={star} size={12} fill={star <= (course.average_rating || 4.5) ? "#fbbf24" : "none"} color="#fbbf24" />
            ))}
          </div>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 600 }}>({course.total_students || 0})</span>
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--color-border)', paddingTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {course.total_duration_minutes > 0 && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--color-text-secondary)' }}>
                <Clock size={14} /> {Math.round(course.total_duration_minutes / 60)}h
              </span>
            )}
          </div>
          <div className={`course-price ${course.is_free || course.price == 0 ? 'course-price-free' : ''}`} style={{ fontSize: 20, fontWeight: 800 }}>
            {course.is_free || course.price == 0 ? 'FREE' : `₹${parseFloat(course.price).toLocaleString()}`}
          </div>
        </div>
      </div>
    </div>
  </Link>
);

// ---- Dynamic Section Renderer ----
const SectionRenderer = ({ sections }) => {
  if (!sections?.length) return null;
  return sections.map((section, i) => {
    if (!section.is_visible && section.is_visible !== undefined) return null;
    const Component = SectionComponentRegistry[section.type];
    if (!Component) return null;
    return <Component key={i} {...section.props} />;
  });
};

// ---- Home Page ----
export default function HomePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['home-page'],
    queryFn: () => api.get('/public/pages/home').then(r => r.data),
  });

  if (isLoading) {
    return <div style={{ padding: '120px 0', textAlign: 'center', background: 'var(--color-bg)' }}>
      <div className="container">
        <div className="skeleton" style={{ height: 500, borderRadius: 32, marginBottom: 40 }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
          {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 200, borderRadius: 24 }} />)}
        </div>
      </div>
    </div>;
  }

  // If no builder config, render default sections
  const sections = data?.page?.sections || [
    { type: 'HeroSection', is_visible: true, props: {} },
    { type: 'StatsSection', is_visible: true, props: {} },
    { type: 'CategoryGrid', is_visible: true, props: {} },
    { type: 'FeaturedCourses', is_visible: true, props: { count: 4 } },
    { type: 'FeaturesSection', is_visible: true, props: {} },
    { type: 'TestimonialsSection', is_visible: true, props: {} },
    { type: 'ContactSection', is_visible: true, props: {} },
  ];

  return <SectionRenderer sections={sections} />;
}
