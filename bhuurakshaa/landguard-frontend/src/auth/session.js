const url = (import.meta.env.VITE_SUPABASE_URL || 'https://ibeiqooqytlhfhoylzgw.supabase.co').replace(/\/$/, '');
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable__b3hqbiPffjg3dnn08q-Lg_KbyidYv-';
const storageKey = 'landguard.officer.session.v1';
export const sessionEvent = 'landguard-session-ended';
export function getSession() {
  try {
    const s = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
    if (typeof s?.token === 'string' && Number.isFinite(s.expiresAt) && s.expiresAt > Date.now()) return s;
    sessionStorage.removeItem(storageKey);
  } catch { /* invalid or unavailable storage */ }
  return null;
}
export function saveSession(s) { sessionStorage.setItem(storageKey, JSON.stringify(s)); }
export function clearSession() {
  try { sessionStorage.removeItem(storageKey); } catch { /* storage unavailable */ }
  window.dispatchEvent(new Event(sessionEvent));
}
async function request(path, body, token) {
  return fetch(url + '/auth/v1/' + path, {
    method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(12000), cache: 'no-store',
  });
}
export async function signIn(email, password) {
  const r = await request('token?grant_type=password', { email, password });
  if (!r.ok) {
    if (r.status === 429) throw new Error('Too many attempts. Try again later.');
    if (r.status >= 500) throw new Error('Authentication service is unavailable.');
    throw new Error('Unable to sign in. Check your credentials and email confirmation.');
  }
  const data = await r.json();
  if (typeof data.access_token !== 'string' || !Number.isFinite(data.expires_in) || data.expires_in <= 0) throw new Error('Invalid authentication response.');
  return { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
}
export async function endSession(token) {
  clearSession();
  if (token) { try { await request('logout?scope=local', undefined, token); } catch { /* local session already removed */ } }
}

// Registration creates an identity only. The backend officer UID allowlist is unchanged.
export async function signUp(fullName, email, password) {
  const name = fullName.trim();
  if (!name || name.length > 100 || password.length < 8) throw new Error('Enter your name and a password of at least 8 characters.');
  const redirect = new URL('/', window.location.origin).href;
  const r = await request('signup?redirect_to=' + encodeURIComponent(redirect), {
    email: email.trim(), password, data: { full_name: name },
  });
  if (!r.ok) {
    const body = await r.json().catch(() => ({}));
    if (r.status === 429) throw new Error('Too many requests. Try again later.');
    if (body.error_code === 'signup_disabled') throw new Error('Registration is disabled. Contact your administrator.');
    if (body.error_code === 'email_address_not_authorized') throw new Error('Verification email cannot be sent to this address. Contact the administrator about email delivery.');
    if (body.error_code === 'weak_password') throw new Error('Choose a stronger password that meets the project password requirements.');
    if (['user_already_exists', 'email_exists'].includes(body.error_code)) return;
    if (r.status >= 500) throw new Error('Registration service is unavailable. Try again later.');
    throw new Error('Unable to register. Check your details or contact the administrator.');
  }
  const data = await r.json();
  if (!data || typeof data !== 'object') throw new Error('Unexpected registration response. Try signing in or contact the administrator.');
  // Even if email confirmation is misconfigured, never activate a registration session.
  if (typeof data.access_token === 'string') {
    try { await request('logout?scope=local', undefined, data.access_token); } catch { /* token never retained */ }
  }
}

// Supabase confirmation can return tokens in the URL. Discard them; normal
// password sign-in must still pass the server's officer authorization check.
export function consumeSignupRedirect() {
  const location = new URL(window.location.href);
  const fragment = new URLSearchParams(location.hash.slice(1));
  const hasAuthFragment = ['access_token', 'refresh_token', 'error', 'error_code', 'error_description'].some(k => fragment.has(k));
  const hasAuthQuery = ['code', 'error', 'error_code', 'error_description', 'token_hash'].some(k => location.searchParams.has(k));
  if (!hasAuthFragment && !hasAuthQuery) return '';
  const failed = ['error', 'error_code', 'error_description'].some(k => fragment.has(k) || location.searchParams.has(k));
  if (hasAuthFragment) location.hash = '';
  for (const k of ['code', 'error', 'error_code', 'error_description', 'token_hash', 'type']) location.searchParams.delete(k);
  window.history.replaceState(window.history.state, '', location.pathname + location.search + location.hash);
  return failed ? 'The verification link could not be completed. Check your email or contact the administrator.' : 'If you completed email verification, sign in after your administrator approves your account.';
}
