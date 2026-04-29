const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

/**
 * Server-side data fetching for Next.js (SSR/ISR)
 */
export async function getTenantData(subdomain) {
  try {
    const res = await fetch(`${BASE_URL}/public/website`, {
      headers: { 'X-Tenant-Domain': subdomain },
      next: { revalidate: 60 } // Cache for 1 minute
    });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error('Fetch tenant data error:', error);
    return null;
  }
}

export async function getPageData(subdomain, slug = 'home') {
  try {
    const res = await fetch(`${BASE_URL}/public/pages/${slug}`, {
      headers: { 'X-Tenant-Domain': subdomain },
      next: { revalidate: 60 }
    });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    return null;
  }
}

export async function getCourses(subdomain) {
  try {
    const res = await fetch(`${BASE_URL}/public/courses`, {
      headers: { 'X-Tenant-Domain': subdomain },
      next: { revalidate: 60 }
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data;
  } catch (error) {
    return null;
  }
}
