import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { homeFor } from '../../components/ProtectedRoute';
import '../../styles/portal.css';

/**
 * One login/registration screen for all three roles.
 * - adminOnly: used at /admin — sign-in only, no registration.
 * - Registration always creates a CUSTOMER (enforced by the database trigger).
 *   "Apply as artist" additionally files an application the administrator must approve.
 */
export default function AuthPage({ adminOnly = false }) {
  const { configured, session, profile, signIn, signUp } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [mode, setMode] = useState(params.get('mode') === 'register' ? 'register' : 'login');
  const [asArtist, setAsArtist] = useState(params.get('as') === 'artist');
  const [f, setF] = useState({ fullName: '', email: '', password: '', specialities: '', bio: '', portfolio: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  if (session && profile && !adminOnly) {
    const next = params.get('next');
    return <Navigate to={next && next.startsWith('/') ? next : homeFor(profile.role)} replace />;
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setMsg({ type: '', text: '' });
    try {
      if (mode === 'login') {
        const { error } = await signIn(f.email.trim(), f.password);
        if (error) throw error;
        if (!adminOnly) navigate(params.get('next') || '/profile', { replace: true });
      } else {
        if (f.password.length < 8) throw new Error('Password must be at least 8 characters.');
        const artistApplication = asArtist
          ? { specialities: f.specialities.split(',').map((s) => s.trim()).filter(Boolean), bio: f.bio.trim(), portfolio_url: f.portfolio.trim() }
          : null;
        const { data, error } = await signUp({ email: f.email.trim(), password: f.password, fullName: f.fullName.trim(), artistApplication });
        if (error) throw error;
        setMsg({
          type: 'ok',
          text: data.session
            ? 'Account created.'
            : 'Account created. Please confirm your email address, then sign in.' + (asArtist ? ' Your artist application will be sent when you first sign in. You can then add portfolio images from Account → Artist application.' : ''),
        });
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Something went wrong.' });
    } finally { setBusy(false); }
  }

  if (!configured) {
    return <main className="pt-auth"><div className="pt-auth-card"><h1>Not connected</h1>
      <p className="pt-muted">Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable accounts.</p></div></main>;
  }

  const wrongRole = adminOnly && session && profile && profile.role !== 'admin';

  return (
    <main className="pt-auth">
      <form className="pt-auth-card" onSubmit={submit}>
        <p className="pt-eyebrow">{adminOnly ? 'Studio Administration' : 'Citadel Chronicles'}</p>
        <h1>{mode === 'login' ? (adminOnly ? 'Administrator sign in' : 'Welcome back') : asArtist ? 'Apply as an artist' : 'Create your account'}</h1>
        <div className="pt-rule" />

        {wrongRole && <p className="pt-error">This account is not authorised for administration.</p>}

        {mode === 'register' && (
          <label className="pt-field"><span>Full name</span><input required value={f.fullName} onChange={set('fullName')} autoComplete="name" /></label>
        )}
        <label className="pt-field"><span>Email</span><input type="email" required value={f.email} onChange={set('email')} autoComplete="email" /></label>
        <label className="pt-field"><span>Password</span>
          <input type="password" required minLength={mode === 'register' ? 8 : undefined} value={f.password} onChange={set('password')}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>

        {mode === 'register' && (
          <>
            <label className="pt-check"><input type="checkbox" checked={asArtist} onChange={(e) => setAsArtist(e.target.checked)} />
              <span>I’m an artist and want to apply for studio membership</span></label>
            {asArtist && (
              <>
                <label className="pt-field"><span>Specialities</span><input value={f.specialities} onChange={set('specialities')} placeholder="Oil painting, portraits, photography" /></label>
                <label className="pt-field"><span>About you</span><textarea rows={3} value={f.bio} onChange={set('bio')} /></label>
                <label className="pt-field"><span>Portfolio link (optional)</span><input value={f.portfolio} onChange={set('portfolio')} placeholder="https://" /></label>
                <p className="pt-muted small">Artist accounts are reviewed by the studio before they become active.</p>
              </>
            )}
          </>
        )}

        {msg.text && <p className={msg.type === 'error' ? 'pt-error' : 'pt-okmsg'}>{msg.text}</p>}
        <button className="pt-btn solid" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : asArtist ? 'Submit application' : 'Create account'}</button>

        {!adminOnly && (
          <p className="pt-switch">
            {mode === 'login'
              ? <>New here? <button type="button" onClick={() => { setMode('register'); setMsg({}); }}>Create an account</button></>
              : <>Already registered? <button type="button" onClick={() => { setMode('login'); setMsg({}); }}>Sign in</button></>}
          </p>
        )}
        <p className="pt-switch"><Link to="/">← Back to the studio</Link></p>
      </form>
    </main>
  );
}
