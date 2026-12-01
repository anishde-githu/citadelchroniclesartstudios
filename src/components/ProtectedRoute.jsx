import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const homeFor = (role) => (role === 'admin' ? '/admin' : role === 'artist' ? '/artist' : '/account');

function Splash() {
  return <main className="page-shell"><div><p>Loading…</p></div></main>;
}

/** Client-side guard. Real security is enforced by Supabase RLS; this only routes people sensibly. */
export default function ProtectedRoute({ role, children }) {
  const { loading, session, profile, configured } = useAuth();
  const loc = useLocation();
  if (!configured) {
    return <main className="page-shell"><div><h1>Not connected</h1><div className="page-shell-rule" />
      <p>The studio database isn’t configured yet. Add the Supabase environment variables to enable accounts.</p></div></main>;
  }
  if (loading || (session && !profile)) return <Splash />;
  if (!session) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />;
  const allowed = Array.isArray(role) ? role : [role];
  if (profile.status === 'suspended' || !allowed.includes(profile.role)) return <Navigate to={homeFor(profile.role)} replace />;
  return children;
}

/** /profile → the right portal for whoever is signed in. */
export function PortalRedirect() {
  const { loading, session, profile } = useAuth();
  if (loading || (session && !profile)) return <Splash />;
  if (!session) return <Navigate to="/login" replace />;
  return <Navigate to={homeFor(profile.role)} replace />;
}
