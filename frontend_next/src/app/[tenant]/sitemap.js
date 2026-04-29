export default async function sitemap({ params }) {
  const { tenant } = await params;
  const baseUrl = `https://${tenant}.platform.com`; // In production, use real domain

  // 1. Core pages for the tenant
  const routes = [
    '',
    '/courses',
    '/about',
    '/contact',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));

  try {
    // 2. Fetch active courses for this tenant to add to sitemap
    // This is a simulated fetch as the Next.js app would call the backend API
    const res = await fetch(`http://localhost:5000/api/public/courses?domain=${tenant}`, { 
      next: { revalidate: 3600 } 
    });
    
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.courses) {
        const courseRoutes = data.courses.map(course => ({
          url: `${baseUrl}/courses/${course.slug}`,
          lastModified: new Date(course.updatedAt || course.createdAt).toISOString(),
          changeFrequency: 'monthly',
          priority: 0.9,
        }));
        return [...routes, ...courseRoutes];
      }
    }
  } catch (error) {
    console.error('Sitemap generation error:', error);
  }

  return routes;
}
