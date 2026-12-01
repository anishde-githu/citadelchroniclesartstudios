import { Fragment, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import { financeOf, fmtDate, money, must, ORDER_STATUSES, signedUrl, statusLabel } from '../../services/api';
import { Badge, Busy, Field, Modal, useLoad, useToast } from '../../components/ui';

const tone = (s) => (s === 'completed' ? 'green' : s === 'cancelled' ? 'red' : s === 'pending_studio_review' ? 'gold' : 'grey');

export default function OrdersManager() {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [params, setParams] = useSearchParams();
  const openId = params.get('open');
  const setOpenId = (id) => (id ? setParams({ open: id }) : setParams({}));
  const { data, loading, error, reload } = useLoad(async () => {
    const orders = must(await supabase.from('orders').select('id,reference,status,service,customer,created_at,assigned_artist_id,assignment_status').order('created_at', { ascending: false }));
    const artists = must(await supabase.from('artist_profiles').select('user_id,display_name'));
    return { orders, artistName: Object.fromEntries(artists.map((a) => [a.user_id, a.display_name])) };
  }, []);

  const rows = (data?.orders || []).filter((o) =>
    (!status || o.status === status) && `${o.reference} ${o.customer?.full_name} ${o.service?.name}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <div><p className="pt-eyebrow">Commissions</p><h1>Orders</h1></div>
      <div className="pt-row" style={{ justifyContent: 'flex-start' }}>
        <input className="pt-input" style={{ maxWidth: 300 }} placeholder="Search reference, customer, service…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="pt-input" style={{ maxWidth: 220 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>{ORDER_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </div>
      <Busy loading={loading} error={error}>
        {rows.length === 0 ? <p className="pt-muted">{data?.orders.length ? 'No orders match.' : 'No orders yet. Real submissions from the Order page will appear here.'}</p> : (
          <div className="pt-card pt-scroll"><table className="pt-table">
            <thead><tr><th>Reference</th><th>Customer</th><th>Service</th><th>Submitted</th><th>Status</th><th>Artist</th></tr></thead>
            <tbody>{rows.map((o) => (
              <tr key={o.id} className="click" onClick={() => setOpenId(o.id)}>
                <td><b>{o.reference}</b></td><td>{o.customer?.full_name}</td><td>{o.service?.name}</td><td>{fmtDate(o.created_at)}</td>
                <td><Badge tone={tone(o.status)}>{statusLabel(o.status)}</Badge></td>
                <td>{o.assigned_artist_id ? <>{data.artistName[o.assigned_artist_id] || 'Artist'} <span className="pt-muted small">({o.assignment_status})</span></> : <span className="pt-muted">—</span>}</td>
              </tr>))}</tbody>
          </table></div>
        )}
      </Busy>
      {openId && <OrderDetail id={openId} onClose={() => setOpenId(null)} onChanged={reload} />}
    </>
  );
}

const show = (v) => (Array.isArray(v) ? v.join(', ') : v && typeof v === 'object' ? JSON.stringify(v) : String(v ?? ''));

function OrderDetail({ id, onClose, onChanged }) {
  const notify = useToast();
  const { data, loading, error, reload } = useLoad(async () => {
    const order = must(await supabase.from('orders').select('*').eq('id', id).single());
    const atts = must(await supabase.from('order_attachments').select('*').eq('order_id', id).order('created_at'));
    const withUrls = await Promise.all(atts.map(async (a) => ({ ...a, url: await signedUrl(a.path) })));
    const payments = must(await supabase.from('payments').select('*').eq('order_id', id).order('paid_at'));
    const messages = must(await supabase.from('order_messages').select('*').eq('order_id', id).order('created_at'));
    const artists = must(await supabase.from('artist_profiles').select('user_id,display_name'));
    return { order, atts: withUrls, payments, messages, artists };
  }, [id]);

  const [form, setForm] = useState(null);
  const [pay, setPay] = useState({ kind: 'payment_in', amount: '', method: '', note: '' });
  const [msg, setMsg] = useState('');
  const [linkEmail, setLinkEmail] = useState('');
  const o = data?.order;
  const f = form || (o && { status: o.status, quote: o.quotation_amount ?? '', studio: o.studio_pct, artist: o.artist_pct, artistId: o.assigned_artist_id || '', notes: o.internal_notes || '' });
  const set = (k) => (e) => setForm({ ...f, [k]: e.target.value });

  async function save() {
    if (Number(f.studio) + Number(f.artist) !== 100) return notify('Studio % and artist % must add up to 100.', 'error');
    const patch = {
      status: f.status, quotation_amount: f.quote === '' ? null : Number(f.quote), studio_pct: Number(f.studio), artist_pct: Number(f.artist),
      internal_notes: f.notes, updated_at: new Date().toISOString(),
    };
    const newArtist = f.artistId || null;
    if (newArtist !== o.assigned_artist_id) { patch.assigned_artist_id = newArtist; patch.assignment_status = newArtist ? 'offered' : 'unassigned'; }
    try { must(await supabase.from('orders').update(patch).eq('id', id)); notify('Order saved.'); setForm(null); await reload(); onChanged(); }
    catch (e) { notify(e.message, 'error'); }
  }
  async function addPayment() {
    const amount = Number(pay.amount);
    if (!(amount > 0)) return notify('Enter a payment amount.', 'error');
    if (pay.kind === 'artist_payout' && !o.assigned_artist_id) return notify('Assign an artist before recording a payout.', 'error');
    try {
      must(await supabase.from('payments').insert({
        order_id: id, kind: pay.kind, amount, method: pay.method || null, note: pay.note || null,
        artist_id: pay.kind === 'artist_payout' ? o.assigned_artist_id : null,
      }));
      notify('Payment recorded.'); setPay({ kind: 'payment_in', amount: '', method: '', note: '' }); reload();
    } catch (e) { notify(e.message, 'error'); }
  }
  async function send() {
    if (!msg.trim()) return;
    const { data: s } = await supabase.auth.getSession();
    try {
      must(await supabase.from('order_messages').insert({ order_id: id, sender_id: s.session.user.id, sender_role: 'admin', body: msg.trim() }));
      setMsg(''); reload();
    } catch (e) { notify(e.message, 'error'); }
  }
  async function linkAccount() {
    try { must(await supabase.rpc('admin_link_order', { p_order: id, p_email: linkEmail })); notify('Order linked to the customer account.'); setLinkEmail(''); reload(); onChanged(); }
    catch (e) { notify(e.message, 'error'); }
  }
  async function remove() {
    if (!window.confirm(`Permanently delete order ${o.reference} and its files? This cannot be undone.`)) return;
    try {
      const paths = data.atts.map((a) => a.path);
      if (paths.length) await supabase.storage.from('references').remove(paths);
      must(await supabase.from('orders').delete().eq('id', id)); notify('Order deleted.'); onChanged(); onClose();
    } catch (e) { notify(e.message, 'error'); }
  }

  const fin = o && financeOf({ ...o, quotation_amount: f.quote === '' ? null : f.quote, artist_pct: f.artist, status: f.status }, data.payments);

  return (
    <Modal title={o ? `Order ${o.reference}` : 'Order'} onClose={onClose} wide>
      <Busy loading={loading} error={error}>
        {o && (
          <>
            <div className="pt-two">
              <div className="pt-card">
                <h3>Customer</h3>
                <dl className="pt-kv">
                  <dt>Name</dt><dd>{o.customer?.full_name}</dd><dt>Email</dt><dd>{o.customer?.email}</dd><dt>Phone</dt><dd>{o.customer?.phone}</dd>
                  <dt>Location</dt><dd>{[o.customer?.city, o.customer?.country].filter(Boolean).join(', ')}</dd>
                  <dt>Prefers</dt><dd>{o.customer?.preferred_communication || '—'}</dd>
                  {o.customer?.delivery_address && <Fragment><dt>Delivery</dt><dd>{[o.customer.delivery_address.street_address, o.customer.delivery_address.postal_code].filter(Boolean).join(', ')}</dd></Fragment>}
                  <dt>Account</dt><dd>{o.customer_id ? 'Registered customer' : 'Guest submission'}</dd>
                  <dt>Submitted</dt><dd>{fmtDate(o.created_at)}</dd>
                  <dt>Service</dt><dd>{o.service?.name} <span className="pt-muted small">({o.service?.group})</span></dd>
                </dl>
              </div>
              <div className="pt-card">
                <h3>Management</h3>
                <Field label="Status"><select value={f.status} onChange={set('status')}>{ORDER_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
                <Field label={`Artist${o.assigned_artist_id ? ` — currently ${o.assignment_status}` : ''}`}>
                  <select value={f.artistId} onChange={set('artistId')}><option value="">Unassigned</option>
                    {data.artists.map((a) => <option key={a.user_id} value={a.user_id}>{a.display_name}</option>)}</select></Field>
                <Field label="Quotation (INR)"><input type="number" min="0" value={f.quote} onChange={set('quote')} /></Field>
                <div className="pt-two">
                  <Field label="Studio %"><input type="number" value={f.studio} onChange={set('studio')} /></Field>
                  <Field label="Artist %"><input type="number" value={f.artist} onChange={set('artist')} /></Field>
                </div>
                <Field label="Internal notes (never shown to customers)"><textarea rows={3} value={f.notes} onChange={set('notes')} /></Field>
                <button className="pt-btn solid" onClick={save}>Save changes</button>
              </div>
            </div>

            <div className="pt-card">
              <h3>Requirements</h3>
              <dl className="pt-kv">{Object.entries(o.answers || {}).filter(([, v]) => v !== '' && v != null && !(Array.isArray(v) && !v.length))
                .map(([k, v]) => <Fragment key={k}><dt>{k.replace(/([A-Z_])/g, ' $1').replace(/^./, (c) => c.toUpperCase())}</dt><dd>{show(v)}</dd></Fragment>)}</dl>
            </div>

            <div className="pt-card">
              <h3>Reference images &amp; Idea Board</h3>
              {data.atts.length === 0 && <p className="pt-muted">No files were uploaded with this order.</p>}
              {o.idea_board && <p className="pt-muted small">Idea Board: “{o.idea_board.title}” · {o.idea_board.element_count} elements</p>}
              <div className="pt-grid">{data.atts.map((a) => (
                <div className="pt-art" key={a.id}>
                  {a.mime?.startsWith('image/') && a.url ? <a href={a.url} target="_blank" rel="noreferrer"><img src={a.url} alt={a.name} /></a> : null}
                  <div><span className="small">{a.name}</span><Badge tone={a.kind === 'ideaboard' ? 'gold' : 'grey'}>{a.kind}</Badge>
                    {a.note && <span className="pt-muted small">{a.note}</span>}
                    {!a.mime?.startsWith('image/') && a.url && <a href={a.url} target="_blank" rel="noreferrer">Open file</a>}</div>
                </div>))}</div>
            </div>

            <div className="pt-card">
              <h3>Finance</h3>
              <div className="pt-stats">
                {[['Quoted (proposal)', fin.quote], ['Confirmed revenue', fin.confirmedRevenue], ['Received', fin.received], ['Outstanding', fin.outstanding],
                  [`Artist share (${f.artist}%)`, fin.artistShare], [`Studio share (${f.studio}%)`, fin.studioShare], ['Paid to artist', fin.paidOut], ['Owed to artist', fin.artistOwed]]
                  .map(([l, v]) => <div className="pt-stat" key={l}><b style={{ fontSize: '1.4rem' }}>{money(v)}</b><span>{l}</span></div>)}
              </div>
              <p className="pt-muted small">Quotations are proposals. Revenue counts as confirmed only once the order is confirmed, and “Received” only reflects payments you record below. No money is moved automatically.</p>
              <div className="pt-list">{data.payments.map((p) => (
                <div className="pt-item" key={p.id}><span>{p.kind === 'payment_in' ? 'Payment received' : 'Artist payout'} · {p.method || '—'}{p.note ? ` · ${p.note}` : ''}</span><b>{money(p.amount)} <span className="pt-muted small">{fmtDate(p.paid_at)}</span></b></div>))}</div>
              <div className="pt-two">
                <Field label="Record"><select value={pay.kind} onChange={(e) => setPay({ ...pay, kind: e.target.value })}>
                  <option value="payment_in">Payment received from customer</option><option value="artist_payout">Payout made to artist</option></select></Field>
                <Field label="Amount (INR)"><input type="number" min="0" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} /></Field>
                <Field label="Method"><input value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })} placeholder="UPI, bank transfer, cash…" /></Field>
                <Field label="Note"><input value={pay.note} onChange={(e) => setPay({ ...pay, note: e.target.value })} /></Field>
              </div>
              <div><button className="pt-btn" onClick={addPayment}>Record payment</button></div>
            </div>

            <div className="pt-card">
              <h3>Messages with customer</h3>
              {!o.customer_id && (<>
                <p className="pt-muted small">This was a guest submission, so in-portal messaging is unavailable. Contact them at {o.customer?.email}, or link it to their account if they have registered:</p>
                <div className="pt-row"><input className="pt-input" style={{ flex: 1, maxWidth: 320 }} type="email" placeholder="customer account email" value={linkEmail} onChange={(e) => setLinkEmail(e.target.value)} /><button className="pt-btn ghost sm" onClick={linkAccount}>Link to account</button></div></>)}
              <div className="pt-list">{data.messages.map((m) => <div key={m.id} className={`pt-msg ${m.sender_role === 'admin' ? 'me' : ''}`}><div className="pt-muted small">{m.sender_role} · {fmtDate(m.created_at)}</div>{m.body}</div>)}</div>
              {o.customer_id && <div className="pt-row"><input className="pt-input" style={{ flex: 1 }} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Write a message…" /><button className="pt-btn" onClick={send}>Send</button></div>}
            </div>

            <div><button className="pt-btn danger" onClick={remove}>Delete order</button></div>
          </>
        )}
      </Busy>
    </Modal>
  );
}
