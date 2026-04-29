import { NextResponse } from 'next/server';

/**
 * Middleware to handle multi-tenant subdomains.
 * Rewrites requests from {tenant}.localhost:3001 to /[tenant]/path
 */
export function middleware(req) {
  const url = req.nextUrl;
  const hostname = req.headers.get('host') || '';

  // Skip static files, api, and next internal routes
  if (
    url.pathname.startsWith('/_next') ||
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/uploads') ||
    url.pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Define root domains (e.g., main SaaS landing page)
  const platformDomain = process.env.NEXT_PUBLIC_PLATFORM_DOMAIN || 'localhost:3001';
  
  let subdomain = null;
  
  if (hostname.endsWith(platformDomain)) {
    subdomain = hostname.replace(`.${platformDomain}`, '');
    if (hostname === platformDomain) subdomain = null;
  } else if (hostname.endsWith('.localhost:3001')) {
    subdomain = hostname.replace('.localhost:3001', '');
  }

  // If we have a subdomain, rewrite to the dynamic tenant route
  if (subdomain && subdomain !== 'www') {
    // console.log(`Rewriting ${hostname}${url.pathname} to /[${subdomain}]${url.pathname}`);
    return NextResponse.rewrite(new URL(`/${subdomain}${url.pathname}${url.search}`, req.url));
  }

  // Default behavior for root domain
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
