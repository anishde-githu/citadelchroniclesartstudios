import { Link } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import { fmtDate, must, signedUrl } from '../../services/api';
import { Badge, Busy, useLoad } from '../../components/ui';

/** Idea Boards customers attached to their commissions. */
export default function IdeaBoardManager() {
  const { data, loading, error } = useLoad(async () => {
    const orders = must(await supabase.from('orders').select('id,reference,customer,idea_board,created_at,assigned_artist_id,assignment_status').not('idea_board', 'is', null).order('created_at', { ascending: false }));
    const ids = orders.map((o) => o.id);
    const atts = ids.length ? must(await supabase.from('order_attachments').select('*').in('order_id', ids).eq('kind', 'ideaboard')) : [];
    const withUrl = await Promise.all(atts.map(async (a) => ({ ...a, url: await signedUrl(a.path) })));
    return orders.map((o) => ({ ...o, preview: withUrl.find((a) => a.order_id === o.id) }));
  }, []);
  return (
    <>
      <div><p className="pt-eyebrow">Concepts</p><h1>Idea Board</h1><p className="pt-muted small">Boards customers attached to their commissions. Open the order to link ideas to the brief, assign an artist and discuss.</p></div>
      <Busy loading={loading} error={error}>
        {data?.length === 0 ? <p className="pt-muted">No orders include an Idea Board yet.</p> : (
          <div className="pt-grid">{data?.map((o) => (
            <div className="pt-art" key={o.id}>
              {o.preview?.url ? <a href={o.preview.url} target="_blank" rel="noreferrer"><img src={o.preview.url} alt={o.idea_board.title} /></a> : <div className="pt-cat-ph" style={{ width: '100%', height: 160 }} />}
              <div><b>{o.idea_board.title || 'Idea board'}</b><span className="pt-muted small">{o.idea_board.element_count} elements · {fmtDate(o.created_at)}</span>
                <span className="small">{o.reference} · {o.customer?.full_name}</span>
                {o.assigned_artist_id ? <Badge tone="green">Artist: {o.assignment_status}</Badge> : <Badge tone="grey">No artist</Badge>}
                <Link className="pt-btn ghost sm" to={`/admin/orders?open=${o.id}`}>Open order</Link></div></div>))}</div>)}
      </Busy>
    </>
  );
}
