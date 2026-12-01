import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation, Link } from 'react-router-dom';
import { FaUserCircle, FaShoppingCart, FaCog } from 'react-icons/fa';

import GooeyNav from './components/reactbits/GooeyNav';
import './App.css';
import './styles/personalization.css';

import Home from './pages/Home';
import Gallery from './pages/Gallery';
import Artists from './pages/Artists';
import About from './pages/About';
import Services from './pages/Services';
import OrderPage from './pages/order/OrderPage';
import Ideaboard from './pages/Ideaboard';
import RedirectCollections from './routes/RedirectCollections';
import ProtectedRoute, { PortalRedirect } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/ui';
import AuthPage from './pages/auth/AuthPage';
import AdminGate from './pages/admin/AdminLayout';
import CustomerPortal from './pages/portal/CustomerPortal';
import ArtistPortal from './pages/portal/ArtistPortal';
import Contact from './pages/Contact';
import ArtistDetail from './pages/ArtistDetail';
import Cart from './pages/Cart';
import { useNavItems, isPreview } from './content/useSiteContent';
import MobileNavigation from './components/MobileNavigation';
import BrandLogo from './components/BrandLogo';
import Settings from './pages/Settings';
import { PersonalizationProvider } from './context/PersonalizationContext';

/* =========================================================
   NAVIGATION ITEMS
   ========================================================= */

function isActive(href, pathname) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

/* =========================================================
   GLOBAL NAVIGATION – gooey, liquid-glass top bar
   ========================================================= */
function GlobalNavigation() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const NAV_ITEMS = useNavItems();

  if (pathname === '/idea-board' || pathname.startsWith('/admin')) return null;

  const activeIndex = NAV_ITEMS.findIndex((item) => isActive(item.href, pathname));

  return (
    <>
      <header className="site-nav">
        <Link to="/" className="glass-pill site-nav-brand" aria-label="Citadel Chronicles, home">
          <BrandLogo className="brand-logo--site-nav" alt="" />
        </Link>

        <GooeyNav items={NAV_ITEMS} activeIndex={activeIndex} onSelect={(_, item) => navigate(item.href)} />

        <div className="glass-pill site-nav-tools">
          <Link to="/profile" aria-label="Profile" className={pathname.startsWith('/profile') ? 'is-active' : ''}>
            <FaUserCircle size={19} />
          </Link>
          <Link to="/settings" aria-label="Settings" className={pathname.startsWith('/settings') ? 'is-active' : ''}>
            <FaCog size={17} />
          </Link>
          <Link to="/cart" aria-label="Cart" className={pathname.startsWith('/cart') ? 'is-active' : ''}>
            <FaShoppingCart size={17} />
          </Link>
        </div>
      </header>
      <MobileNavigation />
    </>
  );
}

function PreviewBanner() {
  if (!isPreview()) return null;
  return (
    <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 300000, background: '#121212', color: '#e7c98a', textAlign: 'center', padding: '8px 12px', fontSize: 13, letterSpacing: '.08em' }}>
      Preview mode — you are seeing unpublished drafts (administrators only). Visitors see the published version.
    </div>
  );
}

/* =========================================================
   ROUTER CONTENT
   ========================================================= */
function AppContent() {
  const { pathname } = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <>
      <GlobalNavigation />
      <PreviewBanner />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/artists" element={<Artists />} />
        <Route path="/artists/:id" element={<ArtistDetail />} />
        <Route path="/contact" element={<Contact />} />
        {/* Legacy collections route redirects to unified gallery */}
        <Route path="/collections/*" element={<RedirectCollections />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/profile" element={<PortalRedirect />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/account" element={<ProtectedRoute role="customer"><CustomerPortal /></ProtectedRoute>} />
        <Route path="/artist" element={<ProtectedRoute role="artist"><ArtistPortal /></ProtectedRoute>} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/order" element={<OrderPage />} />
        <Route path="/place_order" element={<Navigate to="/order" replace />} />
        <Route path="/idea-board" element={<Ideaboard />} />
        {/* ADMIN — sign-in + dashboard; authorisation is enforced by Supabase RLS, not just this UI */}
        <Route path="/admin/*" element={<AdminGate />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PersonalizationProvider>
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </PersonalizationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
