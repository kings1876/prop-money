// Admin API client: every call sends the passcode the operator entered (kept in this browser only).
const KEY = 'apm-admin-passcode';

export const loadPasscode = () => {
  try {
    return localStorage.getItem(KEY) || '';
  } catch {
    return '';
  }
};
export const savePasscode = (p: string) => {
  try {
    if (p) localStorage.setItem(KEY, p);
    else localStorage.removeItem(KEY);
  } catch {
    // private browsing: passcode just isn't remembered
  }
};

export class AdminError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const adminFetch = async <T>(passcode: string, path: string, init: RequestInit = {}): Promise<T> => {
  const res = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', 'X-Admin-Passcode': passcode, ...(init.headers || {}) }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      res.status === 401 ? 'Wrong passcode.' :
      data.error === 'admin-not-configured' ? 'The dashboard is not set up yet: add ADMIN_PASSCODE in Vercel and redeploy.' :
      data.error || `Request failed (${res.status}).`;
    throw new AdminError(res.status, msg);
  }
  return data as T;
};
