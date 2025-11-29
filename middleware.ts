import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { cookies } from 'next/headers';

// Simple middleware to protect dashboard routes
export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Public paths
  if (path === '/login' || path.startsWith('/api/auth')) {
    return NextResponse.next();
  }

  // Check for session cookie
  const session = request.cookies.get('ydcd_session');

  // If no session and trying to access protected route, redirect to login
  if (!session && (path.startsWith('/dashboard') || path === '/')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If session exists and on login page, redirect to dashboard
  if (session && path === '/login') {
     return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
