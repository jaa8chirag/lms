import Link from 'next/link';

async function getCourses(tenant) {
  try {
    const res = await fetch(`http://localhost:5000/api/public/courses`, {
      headers: { 'X-Tenant-Domain': tenant },
      next: { revalidate: 60 }
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.courses || [];
  } catch (error) {
    return [];
  }
}

export default async function CoursesPage({ params }) {
  const { tenant } = await params;
  const courses = await getCourses(tenant);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 24px' }}>
      <h1 style={{ fontSize: 40, fontWeight: 900, marginBottom: 16 }}>Our Courses</h1>
      <p style={{ color: '#94a3b8', fontSize: 18, marginBottom: 48 }}>Browse our premium curriculum and start learning today.</p>

      {courses.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 80, background: '#1e293b', borderRadius: 16 }}>
          <h2 style={{ fontSize: 24, marginBottom: 8 }}>No courses available yet</h2>
          <p style={{ color: '#94a3b8' }}>Check back soon for new content!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 32 }}>
          {courses.map(course => (
            <Link key={course.id} href={`/courses/${course.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ background: '#1e293b', borderRadius: 16, overflow: 'hidden', transition: 'transform 0.2s', border: '1px solid #334155' }}>
                <div style={{ height: 200, background: course.thumbnail_url ? `url(${course.thumbnail_url}) center/cover` : '#334155' }} />
                <div style={{ padding: 24 }}>
                  <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, lineHeight: 1.4 }}>{course.title}</h2>
                  <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 20, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {course.short_description || 'Learn the core concepts in this comprehensive course.'}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 'bold' }}>
                        {course.instructor?.name?.charAt(0) || 'I'}
                      </div>
                      <span style={{ fontSize: 13, color: '#cbd5e1' }}>{course.instructor?.name || 'Instructor'}</span>
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: course.price > 0 ? '#10b981' : '#38bdf8' }}>
                      {course.price > 0 ? `₹${course.price}` : 'FREE'}
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
