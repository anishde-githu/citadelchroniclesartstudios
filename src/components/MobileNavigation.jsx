import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  Brush,
  CircleUserRound,
  Home,
  Images,
  Info,
  Lightbulb,
  Menu,
  Palette,
  Settings,
  ShoppingCart,
  UsersRound,
  X,
} from 'lucide-react';
import { usePersonalization } from '../context/PersonalizationContext';
import BrandLogo from './BrandLogo';
import './MobileNavigation.css';

const PRIMARY_LINKS = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Gallery', href: '/gallery', icon: Images },
  { label: 'Artists', href: '/artists', icon: UsersRound },
  { label: 'Services', href: '/services', icon: Brush },
  { label: 'About', href: '/about', icon: Info },
  { label: 'Idea Board', href: '/idea-board', icon: Lightbulb },
];

const matchesRoute = (href, pathname) => (
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
);

function readCartCount() {
  try {
    const saved = JSON.parse(localStorage.getItem('likedImages') || '[]');
    return Array.isArray(saved) ? saved.length : 0;
  } catch (error) {
    console.warn('Unable to read the saved artwork count.', error);
    return 0;
  }
}

export default function MobileNavigation() {
  const { pathname } = useLocation();
  const { preferences } = usePersonalization();
  const [open, setOpen] = useState(false);
  const [cartCount, setCartCount] = useState(readCartCount);
  const triggerRef = useRef(null);
  const closeRef = useRef(null);
  const drawerRef = useRef(null);
  const scrollRef = useRef(null);
  const accountRef = useRef(null);

  const closeDrawer = useCallback(() => setOpen(false), []);

  useEffect(() => {
    drawerRef.current?.toggleAttribute('inert', !open);
  }, [open]);

  useEffect(() => {
    if (!preferences.showCartCount) return undefined;
    const updateCount = () => setCartCount(readCartCount());
    window.addEventListener('storage', updateCount);
    window.addEventListener('citadel:cart-updated', updateCount);
    updateCount();
    return () => {
      window.removeEventListener('storage', updateCount);
      window.removeEventListener('citadel:cart-updated', updateCount);
    };
  }, [preferences.showCartCount]);

  useEffect(() => {
    if (!open) return undefined;
    const body = document.body;
    const scrollY = window.scrollY;
    const previousStyles = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
    };

    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';

    const focusInitial = window.requestAnimationFrame(() => closeRef.current?.focus());
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer();
        return;
      }

      if (event.key !== 'Tab' || !drawerRef.current) return;
      const focusable = [...drawerRef.current.querySelectorAll('a[href], button:not([disabled])')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(focusInitial);
      document.removeEventListener('keydown', onKeyDown);
      body.style.overflow = previousStyles.overflow;
      body.style.position = previousStyles.position;
      body.style.top = previousStyles.top;
      body.style.width = previousStyles.width;
      window.scrollTo(0, scrollY);
      triggerRef.current?.focus();
    };
  }, [open, closeDrawer]);

  useEffect(() => {
    if (!open || !preferences.rememberDrawerSection || !scrollRef.current) return;
    let lastSection;
    try {
      lastSection = localStorage.getItem('citadel-last-drawer-section');
    } catch (error) {
      console.warn('Unable to restore the last drawer section.', error);
    }

    if (lastSection === 'account' && accountRef.current) {
      const scrollRegion = scrollRef.current;
      scrollRegion.scrollTo({
        top: accountRef.current.offsetTop - scrollRegion.offsetTop,
        behavior: 'smooth',
      });
    } else {
      scrollRef.current.scrollTo({ top: 0 });
    }
  }, [open, preferences.rememberDrawerSection]);

  const noteSection = (section) => {
    try {
      localStorage.setItem('citadel-last-drawer-section', section);
    } catch (error) {
      console.warn('Unable to store the last drawer section.', error);
    }
    if (preferences.autoCloseDrawer) closeDrawer();
  };

  const renderLink = ({ label, href, icon: Icon }, section) => {
    const active = matchesRoute(href, pathname);
    return (
      <Link
        key={href}
        to={href}
        className={`mobile-drawer-link${active ? ' is-active' : ''}`}
        aria-current={active ? 'page' : undefined}
        onClick={() => noteSection(section)}
      >
        {preferences.showNavIcons && <Icon size={20} strokeWidth={1.7} aria-hidden="true" />}
        <span>{label}</span>
        {active && <span className="mobile-drawer-active-mark" aria-hidden="true" />}
      </Link>
    );
  };

  const cartLabel = preferences.showCartCount && cartCount > 0
    ? `Cart, ${cartCount} saved ${cartCount === 1 ? 'work' : 'works'}`
    : 'Cart';

  return (
    <>
      <header className="mobile-site-nav">
        <button
          ref={triggerRef}
          type="button"
          className="mobile-menu-trigger"
          aria-label="Open navigation menu"
          aria-expanded={open}
          aria-controls="mobile-navigation-drawer"
          onClick={() => setOpen(true)}
        >
          <Menu size={23} strokeWidth={1.7} aria-hidden="true" />
        </button>
        <Link to="/" className="mobile-site-brand" aria-label="Citadel Chronicles home">
          <BrandLogo className="brand-logo--mobile-nav" alt="" />
        </Link>
        <div className="mobile-site-tools">
          <Link
            to="/profile"
            className={pathname.startsWith('/profile') ? 'is-active' : ''}
            aria-label="Profile"
          >
            <CircleUserRound size={20} strokeWidth={1.7} aria-hidden="true" />
          </Link>
          <Link
            to="/cart"
            className={pathname.startsWith('/cart') ? 'is-active' : ''}
            aria-label={cartLabel}
          >
            <ShoppingCart size={19} strokeWidth={1.7} aria-hidden="true" />
            {preferences.showCartCount && cartCount > 0 && (
              <span className="mobile-cart-count" aria-hidden="true">{cartCount > 99 ? '99+' : cartCount}</span>
            )}
          </Link>
        </div>
      </header>

      <div className={`mobile-drawer-layer${open ? ' is-open' : ''}`} aria-hidden={!open}>
        <button
          type="button"
          className="mobile-drawer-backdrop"
          tabIndex={open ? 0 : -1}
          aria-label="Close navigation menu"
          onClick={closeDrawer}
        />
        <aside
          ref={drawerRef}
          id="mobile-navigation-drawer"
          className="mobile-drawer-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          aria-hidden={!open}
        >
          <div className="mobile-drawer-heading">
            <Link to="/" className="mobile-drawer-brand" onClick={() => noteSection('primary')}>
              <BrandLogo className="brand-logo--drawer" alt="" />
            </Link>
            <button ref={closeRef} type="button" className="mobile-drawer-close" onClick={closeDrawer} aria-label="Close menu">
              <X size={21} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>

          <div ref={scrollRef} className="mobile-drawer-scroll">
            <nav className="mobile-drawer-primary" aria-label="Primary navigation">
              <p className="mobile-drawer-eyebrow">Explore</p>
              {PRIMARY_LINKS.map((item) => renderLink(item, 'primary'))}
            </nav>

            <section ref={accountRef} className="mobile-drawer-account" aria-label="Your account">
              <p className="mobile-drawer-eyebrow">Your space</p>
              {renderLink({ label: 'Profile', href: '/profile', icon: CircleUserRound }, 'account')}
              {renderLink({ label: 'Settings', href: '/settings', icon: Settings }, 'account')}
            </section>
          </div>

          <div className="mobile-drawer-commerce">
            <Link to="/cart" className="mobile-drawer-link mobile-drawer-cart" onClick={() => noteSection('commerce')}>
              <ShoppingCart size={20} strokeWidth={1.7} aria-hidden="true" />
              <span>Cart</span>
              {preferences.showCartCount && cartCount > 0 && (
                <span className="mobile-drawer-cart-count">{cartCount > 99 ? '99+' : cartCount}</span>
              )}
            </Link>
            <Link to="/order" className="mobile-order-button" onClick={() => noteSection('commerce')}>
              <Palette size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>PLACE AN ORDER</span>
              <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
