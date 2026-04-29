import { notFound } from 'next/navigation';
import CheckoutButton from './CheckoutButton';

async function getCourseDetails(tenant, slug) {
  try {
    const res = await fetch(`http://localhost:5000/api/public/courses/${slug}`, {
      headers: { 'X-Tenant-Domain': tenant },
      next: { revalidate: 60 } // ISR cache
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.course;
  } catch (error) {
    return null;
  }
}

// Generate dynamic SEO metadata
export async function generateMetadata({ params }) {
  const { tenant, slug } = await params;
  const course = await getCourseDetails(tenant, slug);
  
  if (!course) return { title: 'Course Not Found' };
  
  return {
    title: `${course.title} | ${tenant.toUpperCase()}`,
    description: course.short_description,
    openGraph: {
      images: [course.thumbnail_url || ''],
    },
  };
}

export default async function CourseDetailPage({ params }) {
  const { tenant, slug } = await params;
  const course = await getCourseDetails(tenant, slug);

  if (!course) {
    notFound();
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 24px', display: 'flex', gap: 64, alignItems: 'flex-start' }}>
      
      {/* Left Column: Course Details */}
      <div style={{ flex: 2 }}>
        <h1 style={{ fontSize: 40, fontWeight: 900, marginBottom: 16, lineHeight: 1.2 }}>{course.title}</h1>
        <p style={{ fontSize: 20, color: '#94a3b8', marginBottom: 32, lineHeight: 1.6 }}>{course.short_description}</p>
        
        <div style={{ display: 'flex', gap: 24, marginBottom: 48, padding: '24px 0', borderTop: '1px solid #334155', borderBottom: '1px solid #334155' }}>
          <div>
            <div style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Instructor</div>
            <div style={{ fontWeight: 600 }}>{course.instructor?.name || 'Expert Teacher'}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Students Enrolled</div>
            <div style={{ fontWeight: 600 }}>{course.total_students || 0}+</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Last Updated</div>
            <div style={{ fontWeight: 600 }}>{course.updatedAt ? new Date(course.updatedAt).toLocaleDateString() : 'Recently'}</div>
          </div>
        </div>

        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20 }}>Curriculum</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {course.modules?.map((mod, idx) => (
            <div key={mod.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 24 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600, display: 'flex', gap: 12 }}>
                <span style={{ color: '#6366f1' }}>Module {idx + 1}</span> {mod.title}
              </h3>
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {mod.lessons?.map((lesson, lIdx) => (
                  <div key={lesson.id} style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#cbd5e1', fontSize: 15 }}>
                    <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>{lIdx + 1}</div>
                    {lesson.title}
                  </div>
                ))}
                {mod.lessons?.length === 0 && <span style={{ color: '#64748b', fontSize: 14 }}>Content arriving soon...</span>}
              </div>
            </div>
          ))}
          {(!course.modules || course.modules.length === 0) && (
            <p style={{ color: '#94a3b8' }}>Curriculum is being prepared.</p>
          )}
        </div>
      </div>

      {/* Right Column: Checkout Sticky Card */}
      <div style={{ flex: 1, position: 'sticky', top: 100 }}>
        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 16, overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}>
          <div style={{ height: 240, background: course.thumbnail_url ? `url(${course.thumbnail_url}) center/cover` : '#334155' }} />
          <div style={{ padding: 32 }}>
            <div style={{ fontSize: 36, fontWeight: 900, marginBottom: 24 }}>
              {course.price > 0 ? `₹${course.price}` : 'FREE'}
            </div>
            
            <CheckoutButton course={course} tenantDomain={tenant} />
            
            <div style={{ marginTop: 24, fontSize: 14, color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 12 }}>✅ Full lifetime access</div>
              <div style={{ display: 'flex', gap: 12 }}>✅ Access on mobile and TV</div>
              <div style={{ display: 'flex', gap: 12 }}>✅ Certificate of completion</div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
