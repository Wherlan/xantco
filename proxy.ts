import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const role = (session?.user as any)?.role;

  const publicPaths = ['/', '/login', '/register'];
  if (publicPaths.some(p => pathname === p)) return NextResponse.next();
  if (pathname.startsWith('/api/')) return NextResponse.next();

  if (!session) {
    const loginUrl = new URL('/login', req.url);
    return NextResponse.redirect(loginUrl);
  }

  // Rider trying to access driver/logistics routes
  if (pathname.startsWith('/driver') && role !== 'driver') {
    return NextResponse.redirect(new URL(role === 'logistics_admin' ? '/logistics/dashboard' : '/rider/dashboard', req.url));
  }
  if (pathname.startsWith('/logistics') && role !== 'logistics_admin') {
    return NextResponse.redirect(new URL(role === 'driver' ? '/driver/dashboard' : '/rider/dashboard', req.url));
  }
  if (pathname.startsWith('/rider') && role !== 'rider') {
    return NextResponse.redirect(new URL(role === 'driver' ? '/driver/dashboard' : '/logistics/dashboard', req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
