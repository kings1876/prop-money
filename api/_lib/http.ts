import process from 'node:process';

export const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

/**
 * First call in every admin endpoint. The X-Admin-Passcode header must match ADMIN_PASSCODE
 * (server-only env var). Unset → 503, wrong → 401, so the admin API is never open.
 */
export const checkAdminPasscode = (request: Request) => {
  const expected = process.env.ADMIN_PASSCODE;
  if (!expected) return json(503, { ok: false, error: 'admin-not-configured' });
  if ((request.headers.get('x-admin-passcode') || '') !== expected) return json(401, { ok: false, error: 'unauthorized' });
  return null;
};

export const isEmail = (s: unknown) => typeof s === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
export const clip = (s: unknown, max: number) => String(s ?? '').trim().slice(0, max);
