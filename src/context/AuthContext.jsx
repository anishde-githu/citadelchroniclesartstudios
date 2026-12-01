import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase';

const AuthContext = createContext(null);
const PENDING_ARTIST_KEY = 'citadel-pending-artist-application';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const loadProfile = useCallback(async (userId) => {
    if (!userId) { setProfile(null); return null; }
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    setProfile(data || null);
    return data;
  }, []);

  // Submit an artist application that was queued before the email was confirmed.
  const flushPendingApplication = useCallback(async (userId) => {
    try {
      const raw = localStorage.getItem(PENDING_ARTIST_KEY);
      if (!raw) return;
      const a = JSON.parse(raw);
      const { error } = await supabase.from('artist_applications').insert({
        user_id: userId, specialities: a.specialities || [], bio: a.bio || '', portfolio_url: a.portfolio_url || '',
      });
      if (!error || /duplicate/i.test(error.message)) localStorage.removeItem(PENDING_ARTIST_KEY);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      if (data.session) { await flushPendingApplication(data.session.user.id); await loadProfile(data.session.user.id); }
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, s) => {
      setSession(s);
      if (s) setTimeout(async () => { await flushPendingApplication(s.user.id); loadProfile(s.user.id); }, 0);
      else setProfile(null);
    });
    return () => sub.subscription.unsubscribe();
  }, [loadProfile, flushPendingApplication]);

  const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password });

  const signUp = async ({ email, password, fullName, artistApplication }) => {
    if (artistApplication) localStorage.setItem(PENDING_ARTIST_KEY, JSON.stringify(artistApplication));
    const res = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
    return res;
  };

  const signOut = () => supabase.auth.signOut();

  const value = {
    configured: isSupabaseConfigured, session, user: session?.user || null, profile, loading,
    role: profile?.role || null, signIn, signUp, signOut, refreshProfile: () => loadProfile(session?.user?.id),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
