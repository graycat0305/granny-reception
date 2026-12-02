import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, checkCredentials } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const { username, password } = await request.json().catch(() => ({}));
  const token = checkCredentials(String(username ?? ''), String(password ?? ''));
  if (!token) {
    return NextResponse.json({ success: false, message: 'Invalid username or password' }, { status: 401 });
  }
  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}
