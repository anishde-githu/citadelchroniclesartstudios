import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import { financeOf, fmtDate, money, must, statusLabel } from '../../services/api';
import { Badge, Busy, useLoad } from '../../components/ui';

const CONFIRMED = ['confirmed', 'in_production', 'awaiting_approval', 'completed'];

export default function PaymentsManager() {
  const [kind, setKind] = useState('');
  const { data, loading, error } = useLoad(async () => ({
    orders: must(await supabase.from('orders').select('id,reference,status,quotation_amount,studio_pct,artist_pct,assigned_artist_id,customer,assignment_status')),
    payments: must(await supabase.from('payments').select('*').order('paid_at', { ascending: false })),
    artists: must(await supabase.from('artist_profiles').select('user_id,display_name')),
  }), []);

  let t = null; let perArtist = []; let ledger = [];
  if (data) {
    const name = Object.fromEntries(data.artists.map((a) => [a.user_id, a.display_name]));
    const ref = Object.fromEntries(data.orders.map((o) => [o.id, o]));
    const per = {};
    t = { pipeline: 0, confirmed: 0, received: 0, outstanding: 0, studio: 0, artist: 0, paidOut: 0, owed: 0 };
    data.orders.forEach((o) => {
      const f = financeOf(o, data.payments.filter((p) => p.order_id === o.id));
      if (!CONFIRMED.includes(o.status) && o.status !== 'cancelled') t.pipeline += f.quote;
      if (CONFIRMED.includes(o.status)) { t.confirmed += f.quote; t.studio += f.studioShare; t.artist += f.artistShare; t.outstanding += f.outstanding; if (o.assigned_artist_id) { const p = (per[o.assigned_artist_id] ||= { name: name[o.assigned_artist_id] || 'Artist', projects: 0, earned: 0, paid: 0 }); p.projects += 1; p.earned += f.artistShare; } }
      t.received += f.received;
    });
    data.payments.filter((p) => p.kind === 'artist_payout').forEach((p) => { t.paidOut += Number(p.amount); if (per[p.artist_id]) per[p.artist_id].paid += Number(p.amount); });
    t.owed = Math.max(t.artist - t.paidOut, 0);
    perArtist = Object.values(per);
    ledger = data.payments.filter((p) => !kind || p.kind === kind).map((p) => ({ ...p, order: ref[p.order_id], artistName: name[p.artist_id] }));
  }
  const csv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [['Date', 'Type', 'Order', 'Artist', 'Amount', 'Method', 'Note'], ...ledger.map((p) => [p.paid_at, p.kind, p.order?.reference, p.artistName, p.amount, p.method, p.note])];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv' })); a.download = 'citadel-payments.csv'; a.click();
  };
  return (
    <>
      <div><p className="pt-eyebrow">Finance</p><h1>Payments &amp; Earnings</h1>
        <p className="pt-muted small" style={{ maxWidth: 680 }}>Quotations are proposals. <b>Confirmed revenue</b> counts only orders the customer has accepted; <b>Received</b> counts only payments you have recorded. Nothing is transferred automatically — record payments inside each order.</p></div>
      <Busy loading={loading} error={error}>
        {t && <>
          <div className="pt-stats">{[['Proposed (not yet confirmed)', t.pipeline], ['Confirmed revenue', t.confirmed], ['Received', t.received], ['Outstanding', t.outstanding], ['Studio share (confirmed)', t.studio], ['Artist share (confirmed)', t.artist], ['Paid to artists', t.paidOut], ['Owed to artists', t.owed]]
            .map(([l, v]) => <div className="pt-stat" key={l}><b style={{ fontSize: '1.5rem' }}>{money(v)}</b><span>{l}</span></div>)}</div>
          <div className="pt-card pt-scroll"><h3>Artist earnings</h3>
            {perArtist.length === 0 ? <p className="pt-muted">No confirmed, assigned commissions yet.</p> : (
              <table className="pt-table"><thead><tr><th>Artist</th><th>Projects</th><th>Earned</th><th>Paid</th><th>Owed</th></tr></thead>
                <tbody>{perArtist.map((a) => <tr key={a.name}><td>{a.name}</td><td>{a.projects}</td><td>{money(a.earned)}</td><td>{money(a.paid)}</td><td>{money(Math.max(a.earned - a.paid, 0))}</td></tr>)}</tbody></table>)}</div>
          <div className="pt-card pt-scroll">
            <div className="pt-row"><h3>Payment history</h3>
              <span className="pt-actions"><select className="pt-input" value={kind} onChange={(e) => setKind(e.target.value)}><option value="">All</option><option value="payment_in">Received from customers</option><option value="artist_payout">Paid to artists</option></select>
                <button className="pt-btn ghost sm" onClick={csv} disabled={!ledger.length}>Export CSV</button></span></div>
            {ledger.length === 0 ? <p className="pt-muted">No payments recorded yet.</p> : (
              <table className="pt-table"><thead><tr><th>Date</th><th>Type</th><th>Order</th><th>Artist</th><th>Method</th><th style={{ textAlign: 'right' }}>Amount</th></tr></thead>
                <tbody>{ledger.map((p) => <tr key={p.id}><td>{fmtDate(p.paid_at)}</td><td>{p.kind === 'payment_in' ? <Badge tone="green">Received</Badge> : <Badge>Payout</Badge>}</td>
                  <td>{p.order ? <Link to={`/admin/orders?open=${p.order.id}`}>{p.order.reference}</Link> : '—'} <span className="pt-muted small">{p.order && statusLabel(p.order.status)}</span></td><td>{p.artistName || '—'}</td><td>{p.method || '—'}</td><td style={{ textAlign: 'right' }}><b>{money(p.amount)}</b></td></tr>)}</tbody></table>)}</div></>}
      </Busy>
    </>
  );
}
