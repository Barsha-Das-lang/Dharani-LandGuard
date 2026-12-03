import { useEffect, useState } from 'react';
import api from '../service/api';
import { getSession, saveSession, clearSession, signIn, endSession, sessionEvent, signUp, consumeSignupRedirect } from './session';
import './auth.css';
async function verify(session) {
  const { data } = await api.get('/auth/me', { headers: { Authorization: `Bearer ${session.token}` } });
  if (data.role !== 'officer' || typeof data.email !== 'string' || !data.email) throw new Error('Officer access is required.');
  return data;
}
function message(error) {
  if (error.response?.status === 403) return 'This account is not approved for officer access. Contact your administrator.';
  if (error.response?.status === 401) return 'Your sign-in has expired or is invalid. Sign in again.';
  if (error.response?.status === 503) return 'Authentication service is unavailable. Try again later.';
  if (error.isAxiosError) return 'Cannot verify access with the Bhu-Raksha server. Check that the backend is running.';
  if (error.name === 'TimeoutError' || error.name === 'TypeError') return 'Cannot reach authentication service. Check your network.';
  return error.message || 'Sign-in failed.';
}
export default function AuthGate({ children }) {
  const [user,setUser] = useState(null);
  const [checking,setChecking] = useState(true);
  const [pending,setPending] = useState(false);
  const [mode,setMode] = useState('signin');
  const [fullName,setFullName] = useState('');
  const [confirmation,setConfirmation] = useState('');
  const [notice,setNotice] = useState('');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [error,setError] = useState('');
  useEffect(() => {
    let active = true;
    const redirectNotice = consumeSignupRedirect();
    if (redirectNotice) setNotice(redirectNotice);
    const ended = () => { setUser(null); setPassword(''); };
    window.addEventListener(sessionEvent,ended);
    const session = getSession();
    if (session) {
      verify(session).then(data => { if (active && getSession()?.token === session.token) setUser(data); })
        .catch(err => { if (active) { clearSession(); setError(message(err)); } })
        .finally(() => { if (active) setChecking(false); });
    } else setChecking(false);
    return () => { active=false; window.removeEventListener(sessionEvent,ended); };
  },[]);
  useEffect(() => {
    if (!user) return;
    const session = getSession();
    if (!session) { clearSession(); return; }
    const timer = window.setTimeout(() => { clearSession(); setError('Session expired. Please sign in again.'); }, Math.max(0,session.expiresAt-Date.now()));
    return () => window.clearTimeout(timer);
  },[user]);
  async function submit(event) {
    event.preventDefault(); if(pending) return;
    setPending(true); setError(''); setNotice(''); let candidate;
    try {
      if (mode === 'signup') {
        if (password !== confirmation) throw new Error('Passwords do not match.');
        await signUp(fullName,email.trim(),password);
        setMode('signin'); setPassword(''); setConfirmation(''); setFullName('');
        setNotice('If registration is available for this email, check your inbox for a confirmation link. After verification, contact the administrator for officer approval before signing in.');
        return;
      }
      candidate=await signIn(email.trim(),password);
      const identity=await verify(candidate);
      saveSession(candidate); setPassword(''); setUser(identity);
    } catch(err) { if(candidate) void endSession(candidate.token); setError(message(err)); }
    finally { setPending(false); }
  }
  function logout() {
    const token=getSession()?.token;
    setUser(null); setMode('signin'); setNotice(''); setError(''); setPassword(''); void endSession(token);
  }
  function switchMode() {
    setMode(mode === 'signin' ? 'signup' : 'signin');
    setError(''); setNotice(''); setPassword(''); setConfirmation(''); setFullName('');
  }
  if(user) return children(user,logout);
  const registering = mode === 'signup';
  return <main className="lg-auth-page"><section className="lg-auth-panel" aria-labelledby="lg-auth-title">
    <div className="lg-auth-brand">Bhu-Raksha</div><p className="lg-auth-kicker">Land records and risk monitoring</p>
    <h1 id="lg-auth-title">{registering ? 'Request an officer account' : 'Officer sign-in'}</h1>
    <p>{registering ? 'Create your account, verify your email and request approval from the Bhu-Raksha administrator.' : 'Use your approved Bhu-Raksha account to access the management portal.'}</p>
    {notice && <p className="lg-auth-notice" role="status">{notice}</p>}
    {checking ? <p role="status">Checking your session…</p> : <>
      <form onSubmit={submit}>
        {registering && <><label htmlFor="lg-name">Full name</label><input id="lg-name" autoComplete="name" value={fullName} onChange={e=>setFullName(e.target.value)} maxLength={100} required disabled={pending}/></>}
        <label htmlFor="lg-email">Email address</label><input id="lg-email" type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required disabled={pending}/>
        <label htmlFor="lg-password">Password</label><input id="lg-password" type="password" autoComplete={registering ? 'new-password' : 'current-password'} minLength={registering ? 8 : undefined} value={password} onChange={e=>setPassword(e.target.value)} required disabled={pending}/>
        {registering && <><p className="lg-auth-hint">Use at least 8 characters.</p><label htmlFor="lg-confirm">Confirm password</label><input id="lg-confirm" type="password" autoComplete="new-password" minLength={8} value={confirmation} onChange={e=>setConfirmation(e.target.value)} required disabled={pending}/></>}
        {error && <p className="lg-auth-error" role="alert">{error}</p>}
        <button type="submit" disabled={pending}>{pending ? (registering ? 'Creating account…' : 'Signing in…') : (registering ? 'Create account' : 'Sign in')}</button>
      </form>
      <p className="lg-auth-switch">{registering ? 'Already registered?' : 'New to Bhu-Raksha?'} <button className="lg-auth-link" type="button" onClick={switchMode} disabled={pending}>{registering ? 'Sign in' : 'Sign up'}</button></p>
    </>}
    <p className="lg-auth-note">Registration does not grant access to land records. An administrator must approve your account before you can use the officer dashboard.</p>
  </section></main>;
}
