import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  // Mock Admin Creds check or Supabase check
  // For the Hybrid approach, we will use a service logic, but here inside the action
  // we need to set the cookie.

  // Hardcoded for the requested specific Admin user for the initial "Mock" flow
  // Real implementation will use the AuthService which connects to Supabase

  if (email === 'uyepediateam@gmail.com' && password === 'diwan31xtc') {
    // Set a mock session cookie
    const cookieStore = await cookies();
    cookieStore.set('ydcd_session', JSON.stringify({
      user: { id: 'user-admin-1', email, role: 'ADMIN' },
      token: 'mock-jwt-token-admin'
    }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: '/',
    });

    return NextResponse.redirect(new URL('/dashboard', request.url), 303);
  }

  // TODO: Add Staff login logic here

  return NextResponse.redirect(new URL('/login?error=Invalid credentials', request.url), 303);
}
