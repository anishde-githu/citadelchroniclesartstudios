import { useState } from 'react';
import { supabase } from '../../services/supabase';
import { fmtDate, must, statusLabel } from '../../services/api';
import { Badge, Busy, Modal, useLoad, useToast } from '../../components/ui';

export default function CustomersManager() {
  const notify = useToast();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const { data, loading, error, reload } = useLoad(async () =>
    must(await supabase.from('profiles').select('*').eq('role', 'customer').order('created_at', { ascending: false })), []);
  const rows = (data || []).filter((c) => `${c.full_name} ${c.email}`.toLowerCase().includes(q.toLowerCase()));

  async function toggle(c) {
    const next = c.status === 'active' ? 'suspended' : 'active';
    if (!window.confirm(`${next === 'suspended' ? 'Suspend' : 'Reactivate'} ${c.email}?`)) return;
    try { must(await supabase.from('profiles').update({ status: next }).eq('id', c.id)); notify(`Account ${next}.`); reload(); }
    catch (e) { notify(e.message, 'error'); }
  }

  return (
    <>
      <div><p className="pt-eyebrow">People</p><h1>Customers</h1></div>
      <input className="pt-input" style={{ maxWidth: 320 }} placeholder="Search name or email…" value={q} onChange={(e) => setQ(e.target.value)} />
      <Busy loading={loading} error={error}>
        {rows.length === 0 ? <p className="pt-muted">No registered customers{q ? ' match your search' : ' yet'}.</p> : (
          <div className="pt-card pt-scroll"><table className="pt-table">
            <thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Status</th><th /></tr></thead>
            <tbody>{rows.map((c) => (
              <tr key={c.id}>
                <td>{c.full_name || '—'}</td><td>{c.email}</td><td>{fmtDate(c.created_at)}</td>
                <td><Badge tone={c.status === 'active' ? 'green' : 'red'}>{c.status}</Badge></td>
                <td className="pt-actions">
                  <button className="pt-btn ghost sm" onClick={() => setOpen(c)}>View</button>
                  <button className={`pt-btn sm ${c.status === 'active' ? 'danger' : ''}`} onClick={() => toggle(c)}>{c.status === 'active' ? 'Suspend' : 'Reactivate'}</button>
                </td>
              </tr>))}</tbody>
          </table></div>
        )}
      </Busy>
      {open && <CustomerDetail c={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function CustomerDetail({ c, onClose }) {
  const { data, loading, error } = useLoad(async () => {
    const orders = must(await supabase.from('orders').select('id,reference,status,service,created_at,quotation_amount').eq('customer_id', c.id).order('created_at', { ascending: false }));
    const ids = orders.map((o) => o.id);
    const messages = ids.length ? must(await supabase.from('order_messages').select('*').in('order_id', ids).order('created_at')) : [];
    return { orders, messages };
  }, [c.id]);
  return (
    <Modal title={c.full_name || c.email} onClose={onClose} wide>
      <dl className="pt-kv"><dt>Email</dt><dd>{c.email}</dd><dt>Phone</dt><dd>{c.phone || '—'}</dd><dt>Joined</dt><dd>{fmtDate(c.created_at)}</dd></dl>
      <Busy loading={loading} error={error}>
        <h3>Orders</h3>
        {data?.orders.length === 0 && <p className="pt-muted">No orders linked to this account.</p>}
        <div className="pt-list">{data?.orders.map((o) => (
          <div key={o.id} className="pt-item"><span><b>{o.reference}</b> · {o.service?.name}</span><span><Badge>{statusLabel(o.status)}</Badge> <span className="pt-muted small">{fmtDate(o.created_at)}</span></span></div>))}</div>
        <h3>Communication</h3>
        {data?.messages.length === 0 && <p className="pt-muted">No messages yet.</p>}
        <div className="pt-list">{data?.messages.map((m) => (
          <div key={m.id} className={`pt-msg ${m.sender_role === 'admin' ? 'me' : ''}`}><div className="pt-muted small">{m.sender_role} · {fmtDate(m.created_at)}</div>{m.body}</div>))}</div>
      </Busy>
    </Modal>
  );
}
