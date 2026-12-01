import { Link } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import { fmtDate, statusLabel } from '../../services/api';
import { Badge, Busy, useLoad } from '../../components/ui';

const count = async (q) => { const { count: c, error } = await q; if (error) throw new Error(error.message); return c || 0; };
const head = () => ({ count: 'exact', head: true });

export default function Overview() {
  const { data, loading, error } = useLoad(async () => {
    const o = () => supabase.from('orders').select('id', head());
    const [total, fresh, review, confirmed, production, done, customers, artists, apps, recentOrders, recentApps] = await Promise.all([
      count(o()), count(o().eq('status', 'pending_studio_review')), count(o().in('status', ['in_review', 'quoted'])),
      count(o().eq('status', 'confirmed')), count(o().in('status', ['in_production', 'awaiting_approval'])), count(o().eq('status', 'completed')),
      count(supabase.from('profiles').select('id', head()).eq('role', 'customer')),
      count(supabase.from('profiles').select('id', head()).eq('role', 'artist')),
      count(supabase.from('artist_applications').select('id', head()).eq('status', 'pending')),
      supabase.from('orders').select('id,reference,status,service,customer,created_at').order('created_at', { ascending: false }).limit(6),
      supabase.from('artist_applications').select('id,created_at,user_id').order('created_at', { ascending: false }).limit(4),
    ]);
    return { total, fresh, review, confirmed, production, done, customers, artists, apps, orders: recentOrders.data || [], applications: recentApps.data || [] };
  }, []);

  const stats = data && [
    ['Total orders', data.total], ['New orders', data.fresh], ['Pending reviews', data.review], ['Confirmed', data.confirmed],
    ['In production', data.production], ['Completed', data.done], ['Customers', data.customers], ['Artists', data.artists],
    ['Artist applications', data.apps],
  ];

  return (
    <>
      <div><p className="pt-eyebrow">Studio</p><h1>Overview</h1></div>
      <Busy loading={loading} error={error}>
        {data && (
          <>
            <div className="pt-stats">{stats.map(([l, v]) => <div className="pt-stat" key={l}><b>{v}</b><span>{l}</span></div>)}</div>
            <div className="pt-two">
              <div className="pt-card">
                <div className="pt-row"><h3>Recent orders</h3><Link to="/admin/orders" className="pt-btn ghost sm">All orders</Link></div>
                {data.orders.length === 0 && <p className="pt-muted">No orders yet. Submissions from the Order page will appear here.</p>}
                <div className="pt-list">
                  {data.orders.map((o) => (
                    <Link key={o.id} to="/admin/orders" className="pt-item" style={{ color: 'inherit', textDecoration: 'none' }}>
                      <div><b>{o.reference}</b><div className="pt-muted small">{o.customer?.full_name} · {o.service?.name}</div></div>
                      <div style={{ textAlign: 'right' }}><Badge>{statusLabel(o.status)}</Badge><div className="pt-muted small">{fmtDate(o.created_at)}</div></div>
                    </Link>
                  ))}
                </div>
              </div>
              <div className="pt-card">
                <div className="pt-row"><h3>Recent activity</h3><Link to="/admin/artists" className="pt-btn ghost sm">Artists</Link></div>
                {data.orders.length + data.applications.length === 0 && <p className="pt-muted">Nothing yet.</p>}
                <div className="pt-list">
                  {[...data.orders.map((o) => ({ t: o.created_at, text: `New commission ${o.reference} from ${o.customer?.full_name || 'a customer'}` })),
                    ...data.applications.map((a) => ({ t: a.created_at, text: 'New artist application received' }))]
                    .sort((a, b) => new Date(b.t) - new Date(a.t)).slice(0, 8)
                    .map((a, i) => <div key={i} className="pt-item"><span>{a.text}</span><span className="pt-muted small">{fmtDate(a.t)}</span></div>)}
                </div>
              </div>
            </div>
          </>
        )}
      </Busy>
    </>
  );
}
