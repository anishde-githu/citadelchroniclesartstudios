import { useState } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthPage from '../auth/AuthPage';
import Overview from './Overview';
import OrdersManager from './OrdersManager';
import CustomersManager from './CustomersManager';
import ArtistsManager from './ArtistsManager';
import GalleryManager from './GalleryManager';
import ContentManager from './ContentManager';
import ServicesManager from './ServicesManager';
import MediaLibrary from './MediaLibrary';
import PaymentsManager from './PaymentsManager';
import MessagesManager from './MessagesManager';
import IdeaBoardManager from './IdeaBoardManager';
import NotificationsPage from './NotificationsPage';
import SettingsPage from './SettingsPage';
import { useUnread } from '../../components/Notifications';
import '../../styles/portal.css';

const LIVE = [
  ['/admin', 'Overview', true],
  ['/admin/orders', 'Orders'],
  ['/admin/customers', 'Customers'],
  ['/admin/artists', 'Artists'],
  ['/admin/gallery', 'Gallery & Collections'],
  ['/admin/content', 'Website Content'],
  ['/admin/services', 'Services'],
  ['/admin/ideaboard', 'Idea Board'],
  ['/admin/payments', 'Payments & Earnings'],
  ['/admin/messages', 'Messages'],
  ['/admin/notifications', 'Notifications', false, true],
  ['/admin/media', 'Media Library'],
  ['/admin/settings', 'Settings'],
];

/** /admin — shows the administrator sign-in until an authorised admin is signed in. */
export default function AdminGate() {
  const { configured, loading, session, profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const loc = useLocation();

  if (!configured || loading || !session || !profile) {
    if (configured && (loading || (session && !profile))) return <main className="page-shell"><div><p>Loading…</p></div></main>;
    return <AuthPage adminOnly />;
  }
  if (profile.role !== 'admin' || profile.status !== 'active') {
    return (
      <main className="pt-auth"><div className="pt-auth-card">
        <h1>Not authorised</h1><div className="pt-rule" />
        <p className="pt-muted">This account does not have administrator access.</p>
        <button className="pt-btn" onClick={signOut}>Sign out</button>
      </div></main>
    );
  }

  return <AdminShell profile={profile} signOut={signOut} open={open} setOpen={setOpen} loc={loc} />;
}

function AdminShell({ profile, signOut, open, setOpen, loc }) {
  const [unread, refreshUnread] = useUnread(profile.id);
  return (
    <div className="pt-adm">
      <div className="pt-adm-top"><span>Citadel <em>Admin</em></span><button onClick={() => setOpen((o) => !o)}>{open ? 'Close' : 'Menu'}</button></div>
      <aside className={`pt-adm-side ${open ? 'open' : ''}`} onClick={() => setOpen(false)}>
        <div className="pt-adm-brand">Citadel <span>Chronicles</span><small>Studio administration</small></div>
        <nav className="pt-adm-nav">
          {LIVE.map(([to, label, end, badge]) => <NavLink key={to} to={to} end={!!end}>{label}{badge && unread > 0 && <em className="pt-dot">{unread}</em>}</NavLink>)}
        </nav>
        <div className="pt-adm-foot">
          <div>{profile.email}</div>
          <NavLink to="/" style={{ color: '#ccc' }}>View public site →</NavLink>
          <button onClick={signOut}>Sign out</button>
        </div>
      </aside>
      <div className="pt-adm-main" key={loc.pathname}>
        <Routes>
          <Route index element={<Overview />} />
          <Route path="orders" element={<OrdersManager />} />
          <Route path="customers" element={<CustomersManager />} />
          <Route path="artists" element={<ArtistsManager />} />
          <Route path="gallery" element={<GalleryManager />} />
          <Route path="content" element={<ContentManager />} />
          <Route path="services" element={<ServicesManager />} />
          <Route path="ideaboard" element={<IdeaBoardManager />} />
          <Route path="payments" element={<PaymentsManager />} />
          <Route path="messages" element={<MessagesManager />} />
          <Route path="notifications" element={<NotificationsPage onChange={refreshUnread} />} />
          <Route path="media" element={<MediaLibrary />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </div>
    </div>
  );
}
