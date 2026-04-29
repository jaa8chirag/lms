import { getPageData, getCourses } from '@/api/serverApi';
import Link from 'next/link';
import Image from 'next/image';

export default async function TenantHomePage({ params }) {
  const { tenant } = await params;
  const pageResponse = await getPageData(tenant, 'home');
  const coursesResponse = await getCourses(tenant);

  let page = pageResponse?.page;
  const courses = coursesResponse?.courses || [];

  if (!page) {
    page = {
      sections: [
        {
          type: 'HeroSection',
          is_visible: true,
          props: {
            headline: `Elevate Your Skills with ${tenant.toUpperCase()}`,
            subtext: 'Join thousands of students learning from industry experts. Start your journey today.',
            buttonText: 'Explore All Courses',
            buttonLink: '/courses'
          }
        },
        {
          type: 'StatsSection',
          is_visible: true,
          props: {
            stats: [
              { value: '10k+', label: 'Students', icon: '👨‍🎓' },
              { value: '50+', label: 'Expert Courses', icon: '📚' },
              { value: '4.8★', label: 'Avg Rating', icon: '⭐' },
              { value: '95%', label: 'Success Rate', icon: '🏆' },
            ]
          }
        },
        {
          type: 'FeaturedCourses',
          is_visible: true,
          props: { title: 'Trending Programs', count: 4 }
        }
      ]
    };
  }

  return (
    <main className="landing-page">
      {page.sections.map((section, idx) => {
        if (!section.is_visible) return null;

        switch (section.type) {
          case 'HeroSection':
            return (
              <section key={idx} className="hero-section">
                <div className="container hero-container">
                  <div className="hero-badge">START LEARNING TODAY</div>
                  <h1>{section.props.headline}</h1>
                  <p>{section.props.subtext}</p>
                  <div className="hero-btns">
                    <Link href={`/courses`} className="btn-primary btn-lg">
                      {section.props.buttonText || 'Browse Courses'}
                    </Link>
                    <a href="http://localhost:5173/register" className="btn-secondary btn-lg">Join for Free</a>
                  </div>
                </div>
                {/* Decorative elements */}
                <div className="orb orb-1"></div>
                <div className="orb orb-2"></div>
              </section>
            );

          case 'StatsSection':
            return (
              <section key={idx} className="stats-section">
                <div className="container stats-grid">
                  {section.props.stats.map((s, i) => (
                    <div key={i} className="stat-card">
                      <div className="stat-icon">{s.icon}</div>
                      <div className="stat-info">
                        <h3>{s.value}</h3>
                        <p>{s.label}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );

          case 'FeaturedCourses':
            return (
              <section key={idx} className="courses-section">
                <div className="container">
                  <div className="section-header">
                    <h2>{section.props.title || 'Popular Courses'}</h2>
                    <Link href={`/courses`} className="view-all">View All Courses →</Link>
                  </div>
                  <div className="courses-grid">
                    {courses.slice(0, section.props.count || 4).map((course) => (
                      <Link href={`/courses/${course.slug}`} key={course.id} className="course-card-link">
                        <div className="course-card">
                          <div className="course-thumb">
                            {course.thumbnail_url ? (
                              <img src={course.thumbnail_url} alt={course.title} />
                            ) : (
                              <div className="placeholder-thumb">📖</div>
                            )}
                            {course.price === 0 && <span className="free-badge">FREE</span>}
                          </div>
                          <div className="course-info">
                            <span className="category">{course.category?.name || 'General'}</span>
                            <h3>{course.title}</h3>
                            <div className="course-meta">
                              <span>⭐ 4.8</span>
                              <span>👨‍🎓 {course.total_students || 0}</span>
                            </div>
                            <div className="course-footer">
                              <span className="price">{course.price > 0 ? `₹${course.price}` : 'FREE'}</span>
                              <span className="learn-more">Learn More →</span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            );

          default:
            return null;
        }
      })}
    </main>
  );
}
