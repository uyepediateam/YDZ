import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { MOCK_USERS } from '@/lib/db/mock-data';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    // Simulate Auth Check
    // In production, this would call Supabase Auth
    let user = null;

    // Check Hardcoded Admin
    if (email === 'uyepediateam@gmail.com' && password === 'diwan31xtc') {
       user = MOCK_USERS.find(u => u.role === 'ADMIN');
    } else {
        // Simple mock check for others (allow any "staff" / "password" for demo if needed, but per spec stick to rules)
        // For now, only the explicit admin works as per requirements to seed EXACTLY ONE admin.
        // If we want to test staff, we'd need to seed them.

        // Let's check against Mock DB
        const mockUser = MOCK_USERS.find(u => u.email === email);
        // Note: Mock DB doesn't have passwords stored, assuming simple match for demo
        if (mockUser && password === 'password') {
            user = mockUser;
        }
    }

    if (user) {
        // Create Session
        const sessionData = {
            user: user,
            token: 'mock-jwt-token-' + user.id
        };

        const cookieStore = await cookies();
        cookieStore.set('ydcd_session', JSON.stringify(sessionData), {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 1 week persistence
            path: '/',
        });

        return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  } catch (e) {
      return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
