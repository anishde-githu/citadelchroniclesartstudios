import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabase';
import { fmtDate, money, must, signedUrl, statusLabel } from '../../services/api';
import { Badge, Busy, Field, Modal, useLoad, useToast } from '../../components/ui';
import NotificationList, { useUnread } from '../../components/Notifications';
import ArtistApplication from './ArtistApplication';
import '../../styles/portal.css';

const show = (v) => (Array.isArray(v) ? v.join(', ') : v && typeof v === 'object' ? JSON.stringify(v) : String(v ?? ''));

export default function CustomerPortal() {
  const { profile, user, signOut, refreshProfile } = useAuth();
  const notify = useToast();
  const [tab, setTab] = useState('orders');
  const [unread, refreshUnread] = useUnread(user.id);
  const [openId, setOpenId] = useState(null);
  const [form, setForm] = useState({ full_name: profile.full_name || '', phone: profile.phone || '' });
  const { data, loading, error, reload } = useLoad(async () =>
    must(await supabase.from('orders').select('id,reference,status,service,created_at,quotation_amount').eq('customer_id', user.id).order('created_at', { ascending: false })), [user.id]);

  async function saveProfile() {
    try { must(await supabase.from('profiles').update(form).eq('id', user.id)); await refreshProfile(); notify('Profile updated.'); }
    catch (e) { notify(e.message, 'error'); }
  }
  return (
    <main className="pt-page">
      <div className="pt-page-head">
        <div><p className="pt-eyebrow">Your account</p><h1>Hello, {profile.full_name || profile.email}</h1></div>
        <div className="pt-row"><Link className="pt-btn solid" to="/order">New commission</Link><button className="pt-btn" onClick={signOut}>Sign out</button></div>
      </div>
      <div className="pt-tabs">{[['orders', 'My orders'], ['artist-application', 'Artist application'], ['notifications', `Notifications${unread ? ` (${unread})` : ''}`], ['profile', 'Profile']].map(([k, l]) => <button key={k} className={`pt-tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{l}</button>)}</div>

      {tab === 'orders' && (
        <Busy loading={loading} error={error}>
          {data?.length === 0 ? (
            <div className="pt-card"><h3>No orders yet</h3><p className="pt-muted">Commissions you place while signed in will be tracked here.</p><div><Link className="pt-btn solid" to="/order">Start a commission</Link></div></div>
          ) : <div className="pt-list">{data?.map((o) => (
            <div className="pt-item click" key={o.id} onClick={() => setOpenId(o.id)}>
              <div><b>{o.reference}</b><div className="pt-muted small">{o.service?.name} · {fmtDate(o.created_at)}</div></div>
              <div style={{ textAlign: 'right' }}><Badge>{statusLabel(o.status)}</Badge>{o.quotation_amount != null && <div className="small">Quote {money(o.quotation_amount)}</div>}</div>
            </div>))}</div>}
        </Busy>
      )}

      {tab === 'notifications' && <NotificationList onChange={refreshUnread} />}

      {tab === 'artist-application' && <ArtistApplication />}

      {tab === 'profile' && (
        <div className="pt-card" style={{ maxWidth: 520 }}>
          <Field label="Full name"><input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></Field>
          <Field label="Phone"><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          <Field label="Email"><input value={profile.email || ''} disabled /></Field>
          <div><button className="pt-btn solid" onClick={saveProfile}>Save profile</button></div>
        </div>
      )}
      {openId && <MyOrder id={openId} onClose={() => setOpenId(null)} onChanged={reload} />}
    </main>
  );
}

function MyOrder({ id, onClose, onChanged }) {
  const notify = useToast();
  const { user } = useAuth();
  const [msg, setMsg] = useState('');
  const { data, loading, error, reload } = useLoad(async () => {
    const order = must(await supabase.from('orders').select('id,reference,status,service,answers,quotation_amount,created_at,idea_board').eq('id', id).single());
    const atts = must(await supabase.from('order_attachments').select('*').eq('order_id', id));
    const files = await Promise.all(atts.map(async (a) => ({ ...a, url: await signedUrl(a.path) })));
    const payments = must(await supabase.from('payments').select('*').eq('order_id', id).eq('kind', 'payment_in').order('paid_at'));
    const messages = must(await supabase.from('order_messages').select('*').eq('order_id', id).order('created_at'));
    return { order, files, payments, messages };
  }, [id]);

  async function act(action, text) {
    if (!window.confirm(text)) return;
    try { must(await supabase.rpc('customer_order_action', { p_order: id, p_action: action })); notify('Done.'); reload(); onChanged(); }
    catch (e) { notify(e.message, 'error'); }
  }
  async function send() {
    if (!msg.trim()) return;
    try { must(await supabase.from('order_messages').insert({ order_id: id, sender_id: user.id, sender_role: 'customer', body: msg.trim() })); setMsg(''); reload(); }
    catch (e) { notify(e.message, 'error'); }
  }
  const o = data?.order;
  const received = (data?.payments || []).reduce((s, p) => s + Number(p.amount), 0);
  return (
    <Modal title={o ? `Order ${o.reference}` : 'Order'} onClose={onClose} wide>
      <Busy loading={loading} error={error}>
        {o && <>
          <div className="pt-row"><Badge>{statusLabel(o.status)}</Badge><span className="pt-muted small">{o.service?.name} · submitted {fmtDate(o.created_at)}</span></div>
          {o.quotation_amount != null && (
            <div className="pt-card"><h3>Quotation</h3>
              <p style={{ margin: 0 }}><b>{money(o.quotation_amount)}</b> · paid so far {money(received)} · balance {money(Math.max(o.quotation_amount - received, 0))}</p>
              {o.status === 'quoted' && <div><button className="pt-btn solid" onClick={() => act('accept_quote', 'Accept this quotation and confirm the commission?')}>Accept quotation</button></div>}
            </div>)}
          {o.status === 'awaiting_approval' && (
            <div className="pt-card"><h3>Your artwork is ready for review</h3><p className="pt-muted">Message us below if you’d like changes, or approve it to complete the commission.</p>
              <div><button className="pt-btn solid" onClick={() => act('approve_work', 'Approve the finished work and complete this commission?')}>Approve completed work</button></div></div>)}
          <div className="pt-card"><h3>Your brief</h3>
            <dl className="pt-kv">{Object.entries(o.answers || {}).filter(([, v]) => v !== '' && v != null && !(Array.isArray(v) && !v.length))
              .map(([k, v]) => <Fragment key={k}><dt>{k.replace(/([A-Z_])/g, ' $1').replace(/^./, (c) => c.toUpperCase())}</dt><dd>{show(v)}</dd></Fragment>)}</dl></div>
          {data.files.length > 0 && <div className="pt-card"><h3>Your references &amp; Idea Board</h3>
            <div className="pt-grid">{data.files.map((a) => <div className="pt-art" key={a.id}>{a.mime?.startsWith('image/') && a.url && <a href={a.url} target="_blank" rel="noreferrer"><img src={a.url} alt={a.name} /></a>}<div><span className="small">{a.name}</span><Badge tone="grey">{a.kind}</Badge></div></div>)}</div></div>}
          <div className="pt-card"><h3>Messages</h3>
            {data.messages.length === 0 && <p className="pt-muted">No messages yet.</p>}
            <div className="pt-list">{data.messages.map((m) => <div key={m.id} className={`pt-msg ${m.sender_role === 'customer' ? 'me' : ''}`}><div className="pt-muted small">{m.sender_role === 'admin' ? 'Citadel Chronicles' : 'You'} · {fmtDate(m.created_at)}</div>{m.body}</div>)}</div>
            <div className="pt-row"><input className="pt-input" style={{ flex: 1 }} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Write to the studio…" /><button className="pt-btn" onClick={send}>Send</button></div></div>
          <div><Link className="pt-btn ghost" to="/order">Place a repeat order</Link></div>
        </>}
      </Busy>
    </Modal>
  );
}
