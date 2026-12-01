import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import { fmtDate, must } from '../../services/api';
import { Badge, Busy, useLoad, useToast } from '../../components/ui';

export default function MessagesManager() {
  const notify = useToast();
  const [params, setParams] = useSearchParams();
  const [text, setText] = useState('');
  const open = params.get('open');
  const { data, loading, error, reload } = useLoad(async () => must(await supabase.from('order_messages').select('*, orders(id,reference,customer,customer_id)').order('created_at', { ascending: false })), []);
  const threads = Object.values((data || []).reduce((m, x) => { (m[x.order_id] ||= { order: x.orders, last: x, list: [] }).list.push(x); return m; }, {}));
  const current = threads.find((t) => t.order?.id === open);
  async function send() {
    if (!text.trim() || !current) return;
    const { data: s } = await supabase.auth.getSession();
    try { must(await supabase.from('order_messages').insert({ order_id: open, sender_id: s.session.user.id, sender_role: 'admin', body: text.trim() })); setText(''); reload(); }
    catch (e) { notify(e.message, 'error'); }
  }
  return (
    <>
      <div><p className="pt-eyebrow">Communication</p><h1>Messages</h1><p className="pt-muted small">Conversations with customers who placed orders while signed in. To start a new one, open an order and write to the customer from there.</p></div>
      <Busy loading={loading} error={error}>
        {threads.length === 0 ? <p className="pt-muted">No customer messages yet.</p> : (
          <div className="pt-two" style={{ gridTemplateColumns: '320px 1fr' }}>
            <div className="pt-list">{threads.map((t) => (
              <div key={t.order?.id} className={`pt-item click ${open === t.order?.id ? 'pt-unread' : ''}`} onClick={() => setParams({ open: t.order.id })}>
                <div><b>{t.order?.reference}</b><div className="pt-muted small">{t.order?.customer?.full_name}</div><div className="small">{t.last.body.slice(0, 60)}</div></div>
                <span className="pt-muted small">{fmtDate(t.last.created_at)}</span></div>))}</div>
            <div className="pt-card">
              {!current ? <p className="pt-muted">Select a conversation.</p> : (<>
                <h3>{current.order.reference} · {current.order.customer?.full_name}</h3>
                <div className="pt-list">{[...current.list].reverse().map((m) => <div key={m.id} className={`pt-msg ${m.sender_role === 'admin' ? 'me' : ''}`}><div className="pt-muted small">{m.sender_role === 'admin' ? <Badge>Studio</Badge> : 'Customer'} · {fmtDate(m.created_at)}</div>{m.body}</div>)}</div>
                <div className="pt-row"><input className="pt-input" style={{ flex: 1 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Reply…" onKeyDown={(e) => e.key === 'Enter' && send()} /><button className="pt-btn solid" onClick={send}>Send</button></div></>)}
            </div>
          </div>)}
      </Busy>
    </>
  );
}
