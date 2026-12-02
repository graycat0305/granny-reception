import { createHmac, timingSafeEqual } from 'crypto';

export const ADMIN_COOKIE = 'admin_session';

const sign = (user: string, password: string) =>
  createHmac('sha256', password).update(`admin:${user}`).digest('hex');

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

// Credentials live in server-only env vars; never prefix them with NEXT_PUBLIC_
export function checkCredentials(user: string, password: string) {
  const u = process.env.ADMIN_USER;
  const p = process.env.ADMIN_PASSWORD;
  if (!u || !p) return null;
  return safeEqual(user, u) && safeEqual(password, p) ? sign(u, p) : null;
}

export function isAdmin(request: Request) {
  const u = process.env.ADMIN_USER;
  const p = process.env.ADMIN_PASSWORD;
  if (!u || !p) return false;
  const token = (request.headers.get('cookie') ?? '')
    .split(/;\s*/)
    .find(c => c.startsWith(`${ADMIN_COOKIE}=`))
    ?.slice(ADMIN_COOKIE.length + 1);
  return !!token && safeEqual(token, sign(u, p));
}
