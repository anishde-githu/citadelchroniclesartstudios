import { useState } from 'react';
import { supabase } from '../../services/supabase';
import { fmtDate, must } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Badge, Busy, Field, Modal, useLoad, useToast } from '../../components/ui';

export default function SettingsPage() {
  return (<><div><p className="pt-eyebrow">Studio</p><h1>Settings</h1></div><Commission /><Admins /></>);
}

function Commission() {
  const notify = useToast();
  const [edit, setEdit] = useState(null);
  const { data, loading, error, reload } = useLoad(async () => must(await supabase.from('commission_rules').select('*').order('name')), []);
  const act = async (fn, ok) => { try { await fn(); notify(ok); reload(); } catch (e) { notify(e.message, 'error'); } };
  const makeDefault = (r) => act(async () => { must(await supabase.from('commission_rules').update({ is_default: false }).neq('id', r.id)); must(await supabase.from('commission_rules').update({ is_default: true }).eq('id', r.id)); }, 'Default updated.');
  const save = () => act(async () => {
    const studio = Number(edit.studio_pct);
    if (!edit.name.trim() || !(studio >= 0 && studio <= 100)) throw new Error('Enter a name and a studio share between 0 and 100.');
    const row = { name: edit.name.trim(), studio_pct: studio, artist_pct: 100 - studio };
    if (edit.id) must(await supabase.from('commission_rules').update(row).eq('id', edit.id)); else must(await supabase.from('commission_rules').insert(row));
    setEdit(null);
  }, 'Rule saved.');
  return (
    <div className="pt-card">
      <div className="pt-row"><h3>Commission rules</h3><button className="pt-btn ghost sm" onClick={() => setEdit({ name: '', studio_pct: 20 })}>+ Add rule</button></div>
      <p className="pt-muted small">The default rule is copied onto each new order (studio 20% / artist 80% out of the box). Changing a rule never alters orders that already exist — adjust those inside the order.</p>
      <Busy loading={loading} error={error}>
        <div className="pt-list">{data?.map((r) => (
          <div className="pt-item" key={r.id}><span><b>{r.name}</b> — studio {r.studio_pct}% / artist {r.artist_pct}% {r.is_default && <Badge tone="green">Default</Badge>}</span>
            <span className="pt-actions">{!r.is_default && <button className="pt-btn ghost sm" onClick={() => makeDefault(r)}>Make default</button>}<button className="pt-btn ghost sm" onClick={() => setEdit(r)}>Edit</button>
              {!r.is_default && <button className="pt-btn danger sm" onClick={() => window.confirm(`Delete “${r.name}”?`) && act(async () => must(await supabase.from('commission_rules').delete().eq('id', r.id)), 'Deleted.')}>Delete</button>}</span></div>))}</div>
      </Busy>
      {edit && <Modal title={edit.id ? 'Edit rule' : 'New rule'} onClose={() => setEdit(null)}>
        <Field label="Name"><input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
        <Field label="Studio share %" hint={`Artist share becomes ${100 - Number(edit.studio_pct || 0)}%`}><input type="number" min="0" max="100" value={edit.studio_pct} onChange={(e) => setEdit({ ...edit, studio_pct: e.target.value })} /></Field>
        <button className="pt-btn solid" onClick={save}>Save</button></Modal>}
    </div>
  );
}

function Admins() {
  const notify = useToast();
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const { data, loading, error, reload } = useLoad(async () => must(await supabase.from('profiles').select('id,email,full_name,created_at').eq('role', 'admin').order('created_at')), []);
  const act = async (fn, ok) => { try { await fn(); notify(ok); reload(); } catch (e) { notify(e.message, 'error'); } };
  return (
    <div className="pt-card">
      <h3>Administrators</h3>
      <p className="pt-muted small">Only existing administrators can add or remove administrators. The person must first create an account on the site; then enter their email here.</p>
      <Busy loading={loading} error={error}>
        <div className="pt-list">{data?.map((a) => (
          <div className="pt-item" key={a.id}><span><b>{a.full_name || a.email}</b> <span className="pt-muted small">{a.email} · since {fmtDate(a.created_at)}</span> {a.id === user.id && <Badge>You</Badge>}</span>
            {a.id !== user.id && <button className="pt-btn danger sm" onClick={() => window.confirm(`Remove administrator access from ${a.email}?`) && act(async () => must(await supabase.rpc('admin_set_role', { p_email: a.email, p_role: 'customer' })), 'Access removed.')}>Remove access</button>}</div>))}</div>
      </Busy>
      <div className="pt-row"><input className="pt-input" style={{ flex: 1, maxWidth: 340 }} type="email" placeholder="email of a registered account" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="pt-btn solid" onClick={() => window.confirm(`Give ${email} full administrator access?`) && act(async () => { must(await supabase.rpc('admin_set_role', { p_email: email, p_role: 'admin' })); setEmail(''); }, 'Administrator added.')}>Add administrator</button></div>
    </div>
  );
}
