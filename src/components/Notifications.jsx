import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { fmtDate, must } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Busy, useLoad, useToast } from './ui';

/** Live unread count (Supabase Realtime, with a slow poll as a safety net). */
export function useUnread(userId) {
  const [n, setN] = useState(0);
  const refresh = useCallback(async () => {
    const { count } = await supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('is_read', false);
    setN(count || 0);
  }, []);
  useEffect(() => {
    if (!userId) return undefined;
    refresh();
    const ch = supabase.channel(`notif-${userId}`).on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, refresh).subscribe();
    const t = setInterval(refresh, 60000);
    return () => { clearInterval(t); supabase.removeChannel(ch); };
  }, [userId, refresh]);
  return [n, refresh];
}

export default function NotificationList({ onChange }) {
  const notify = useToast();
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const { data, loading, error, reload } = useLoad(async () => must(await supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(100)), []);
  useEffect(() => {
    const ch = supabase.channel(`notif-list-${Math.random()}`).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications' }, () => reload()).subscribe();
    return () => supabase.removeChannel(ch);
  }, [reload]);
  const done = () => { reload(); onChange?.(); };
  const open = async (n) => {
    try {
      if (!n.is_read) must(await supabase.from('notifications').update({ is_read: true }).eq('id', n.id));
      if (n.link === '/artist') await refreshProfile();
      done();
      if (n.link) navigate(n.link);
    }
    catch (e) { notify(e.message, 'error'); }
  };
  const readAll = async () => { try { must(await supabase.from('notifications').update({ is_read: true }).eq('is_read', false)); done(); } catch (e) { notify(e.message, 'error'); } };
  const clear = async () => {
    if (!window.confirm('Delete all notifications you have already read?')) return;
    try { must(await supabase.from('notifications').delete().eq('is_read', true)); done(); } catch (e) { notify(e.message, 'error'); }
  };
  return (
    <Busy loading={loading} error={error}>
      <div className="pt-actions" style={{ justifyContent: 'flex-start' }}>
        <button className="pt-btn ghost sm" onClick={readAll}>Mark all read</button><button className="pt-btn ghost sm" onClick={clear}>Clear read</button>
      </div>
      {data?.length === 0 && <p className="pt-muted">You’re all caught up.</p>}
      <div className="pt-list">{data?.map((n) => (
        <div key={n.id} className={`pt-item click ${n.is_read ? '' : 'pt-unread'}`} onClick={() => open(n)}>
          <div><b>{n.title}</b>{n.body && <div className="pt-muted small">{n.body}</div>}</div>
          <span className="pt-muted small">{fmtDate(n.created_at)}</span>
        </div>))}</div>
    </Busy>
  );
}
