import { useEffect, useRef, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from 'react-router-dom';

import {
  VscHome,
  VscArchive,
  VscAccount,
  VscRocket,
  VscEdit,
} from 'react-icons/vsc';

import {
  FaUserCircle,
  FaShoppingCart,
} from 'react-icons/fa';

import './App.css';

/* =========================================================
   COMPONENTS
========================================================= */

import PixelBlast from './components/PixelBlast';
import LineSidebar from './components/LineSidebar';
import InfiniteMenu from './components/InfiniteMenu';
import Dock from './components/Dock';
import CitadelLanding from './components/CitadelLanding';

/* =========================================================
   PAGES
========================================================= */

import Gallery from './pages/Gallery';
import Artists from './pages/Artists';
import About from './pages/About';
import Services from './pages/Services';
import Collections from './pages/collections/Collections';
import OrderPage from './pages/order/OrderPage';
import Ideaboard from './pages/Ideaboard';

/* =========================================================
   HOME / INFINITE MENU IMAGES
========================================================= */

import image1 from './assets/rain/1.png';
import image2 from './assets/rain/2.png';
import image3 from './assets/rain/3.png';
import image4 from './assets/rain/4.png';

/* =========================================================
   INFINITE MENU DATA
========================================================= */

const menuItems = [
  {
    image: image1,
    link: '/gallery',
    title: 'GALLERY',
    description: 'Enter the collection',
  },
  {
    image: image2,
    link: '/artists',
    title: 'ARTISTS',
    description: 'Meet the creators',
  },
  {
    image: image3,
    link: '/about',
    title: 'ABOUT',
    description: 'The story behind Citadel',
  },
  {
    image: image4,
    link: '/services',
    title: 'SERVICES',
    description: 'What we create',
  },
];

/* =========================================================
   GLOBAL NAVIGATION
========================================================= */

function GlobalNavigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const [dockMode, setDockMode] = useState(false);

  const scrollCount = useRef(0);
  const gestureLocked = useRef(false);

  /* =======================================================
     IDEA BOARD DETECTION

     The top navigation is hidden only on Idea Board.
     The bottom Dock remains available.
  ======================================================= */

  const isIdeaBoard =
    location.pathname === '/idea-board';

  /* =======================================================
     RESET NAVIGATION WHEN ROUTE CHANGES
  ======================================================= */

  useEffect(() => {
    setDockMode(false);
    scrollCount.current = 0;
  }, [location.pathname]);

  /* =======================================================
     GLOBAL SCROLL / DOCK DETECTION

     2 downward gestures
     → bottom Dock

     Upward gesture
     → top navigation
  ======================================================= */

  useEffect(() => {
    const handleWheel = (event) => {
      const deltaY = event.deltaY;

      /*
       * Ignore tiny trackpad movements.
       */
      if (Math.abs(deltaY) < 20) {
        return;
      }

      /*
       * Prevent one physical gesture from counting
       * multiple times.
       */
      if (gestureLocked.current) {
        return;
      }

      gestureLocked.current = true;

      /* ===================================================
         DOWNWARD
      =================================================== */

      if (deltaY > 0) {
        scrollCount.current += 1;

        if (scrollCount.current >= 2) {
          setDockMode(true);
          scrollCount.current = 2;
        }
      }

      /* ===================================================
         UPWARD
      =================================================== */

      if (deltaY < 0) {
        scrollCount.current = 0;
        setDockMode(false);
      }

      /*
       * Unlock after a short delay.
       */
      window.setTimeout(() => {
        gestureLocked.current = false;
      }, 550);
    };

    window.addEventListener('wheel', handleWheel, {
      passive: true,
    });

    return () => {
      window.removeEventListener('wheel', handleWheel);
    };
  }, []);

  /* =======================================================
     NAVIGATION HELPER
  ======================================================= */

  const goTo = (path) => {
    navigate(path);

    /*
     * Scroll to top whenever navigation happens.
     */
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  /* =======================================================
     DOCK ITEMS

     HOME
     IDEA BOARD
     GALLERY
     ARTISTS
     PROFILE
     CART
     ORDER
  ======================================================= */

  const dockItems = [
    {
      icon: <VscHome size={24} />,
      label: 'HOME',
      onClick: () => goTo('/'),
    },

    {
      icon: <VscEdit size={24} />,
      label: 'IDEA BOARD',
      onClick: () => goTo('/idea-board'),
    },

    {
      icon: <VscArchive size={24} />,
      label: 'GALLERY',
      onClick: () => goTo('/gallery'),
    },

    {
      icon: <VscAccount size={24} />,
      label: 'ARTISTS',
      onClick: () => goTo('/artists'),
    },

    {
      icon: <FaUserCircle size={23} />,
      label: 'PROFILE',
      onClick: () => goTo('/profile'),
    },

    {
      icon: <FaShoppingCart size={23} />,
      label: 'CART',
      onClick: () => goTo('/cart'),
    },

    {
      icon: <VscRocket size={24} />,
      label: 'ORDER',
      onClick: () => goTo('/order'),
    },
  ];

  return (
    <>
      {/* ===================================================
          TOP NAVIGATION

          Hidden ONLY on Idea Board so Excalidraw can use
          the entire top area.
      =================================================== */}

      {!isIdeaBoard && (
        <div
          style={{
            position: 'fixed',

            top: 0,
            left: 0,

            width: '100%',
            height: '90px',

            zIndex: 99999,

            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',

            padding: '0 42px',

            boxSizing: 'border-box',

            pointerEvents: dockMode ? 'none' : 'auto',

            opacity: dockMode ? 0 : 1,

            transform: dockMode
              ? 'translateY(-25px)'
              : 'translateY(0)',

            transition:
              'opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* =================================================
              BRAND
          ================================================= */}

          <button
            onClick={() => goTo('/')}
            style={{
              background: 'transparent',
              border: 'none',

              color: '#fff',

              cursor: 'pointer',

              padding: 0,

              fontFamily:
                'Arial, Helvetica, sans-serif',

              fontSize: '15px',

              fontWeight: 600,

              letterSpacing: '0.22em',

              textTransform: 'uppercase',

              textShadow:
                '0 2px 12px rgba(0,0,0,0.75)',
            }}
          >
            CITADEL CHRONICLES
          </button>

          {/* =================================================
              TOP LINKS
          ================================================= */}

          <nav
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '38px',
            }}
          >
            <button
              onClick={() => goTo('/')}
              style={{
                background: 'transparent',
                border: 'none',

                color: '#fff',

                cursor: 'pointer',

                fontFamily:
                  'Arial, Helvetica, sans-serif',

                fontSize: '12px',

                fontWeight: 500,

                letterSpacing: '0.22em',

                textTransform: 'uppercase',

                textShadow:
                  '0 2px 12px rgba(0,0,0,0.75)',
              }}
            >
              HOME
            </button>

            <button
              onClick={() => goTo('/order')}
              style={{
                background: 'transparent',
                border: 'none',

                color: '#fff',

                cursor: 'pointer',

                fontFamily:
                  'Arial, Helvetica, sans-serif',

                fontSize: '12px',

                fontWeight: 500,

                letterSpacing: '0.22em',

                textTransform: 'uppercase',

                textShadow:
                  '0 2px 12px rgba(0,0,0,0.75)',
              }}
            >
              ORDER
            </button>
          </nav>
        </div>
      )}

      {/* ===================================================
          BOTTOM DOCK
      =================================================== */}

      <div
        style={{
          position: 'fixed',

          left: 0,
          bottom: '18px',

          width: '100%',

          zIndex: 100000,

          display: 'flex',

          justifyContent: 'center',
          alignItems: 'flex-end',

          pointerEvents: dockMode
            ? 'auto'
            : 'none',

          opacity: dockMode ? 1 : 0,

          transform: dockMode
            ? 'translateY(0) scale(1)'
            : 'translateY(35px) scale(0.96)',

          transition:
            'opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1), transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <Dock
          items={dockItems}

          panelHeight={68}

          dockHeight={120}

          baseItemSize={50}

          magnification={72}

          distance={200}

          spring={{
            mass: 0.1,
            stiffness: 150,
            damping: 12,
          }}
        />
      </div>
    </>
  );
}

/* =========================================================
   HOME PAGE
========================================================= */

function Home() {
  const navigate = useNavigate();

  /* =======================================================
     SIDEBAR ITEMS
  ======================================================= */

  const sidebarItems = [
    {
      label: 'Overview',
      route: '/',
    },

    {
      label: 'Gallery',
      route: '/gallery',
    },

    {
      label: 'Artists',
      route: '/artists',
    },

    {
      label: 'Photography',
      route: '/photography',
    },

    {
      label: 'Paintings',
      route: '/paintings',
    },

    {
      label: 'Collections',
      route: '/collections',
    },

    {
      label: 'Projects',
      route: '/projects',
    },

    {
      label: 'Services',
      route: '/services',
    },

    {
      label: 'About',
      route: '/about',
    },

    {
      label: 'Journal',
      route: '/journal',
    },

    {
      label: 'Contact',
      route: '/contact',
    },

    {
      label: 'Order',
      route: '/order',
    },
  ];

  return (
    <main
      className="citadel-home"
      style={{
        width: '100%',
        background: '#000',
      }}
    >
      {/* ===================================================
          1. PIXELBLAST HERO
      =================================================== */}

      <section
        className="pixel-hero"
        style={{
          position: 'relative',

          width: '100%',

          height: '100vh',

          minHeight: '100vh',

          overflow: 'hidden',

          background: '#000',
        }}
      >
        {/* =================================================
            PIXELBLAST BACKGROUND
        ================================================= */}

        <div
          className="pixel-background"
          style={{
            position: 'absolute',

            inset: 0,

            width: '100%',
            height: '100%',

            zIndex: 1,

            pointerEvents: 'auto',
          }}
        >
          <PixelBlast
            variant="square"

            pixelSize={4}

            color="#B8B8B8"

            patternScale={3}

            patternDensity={1.2}

            pixelSizeJitter={0.5}

            enableRipples

            rippleSpeed={0.4}

            rippleThickness={0.12}

            rippleIntensityScale={1.5}

            liquid

            liquidStrength={0.12}

            liquidRadius={1.2}

            liquidWobbleSpeed={5}

            speed={0.5}

            edgeFade={0.25}
          />
        </div>

        {/* =================================================
            LEFT SIDEBAR
        ================================================= */}

        <aside
          className="pixel-sidebar"
          style={{
            position: 'absolute',

            left: 0,
            top: 0,
            bottom: 0,

            width: '33.333vw',

            minWidth: '360px',

            maxWidth: '520px',

            height: '100%',

            zIndex: 20,

            display: 'flex',

            alignItems: 'center',

            paddingLeft:
              'clamp(32px, 5vw, 80px)',

            paddingRight: '40px',

            boxSizing: 'border-box',

            pointerEvents: 'auto',
          }}
        >
          {/* ===============================================
              VERTICAL GUIDE
          =============================================== */}

          <div
            style={{
              position: 'absolute',

              left:
                'clamp(20px, 2.5vw, 40px)',

              top: '12%',

              bottom: '12%',

              width: '1px',

              background:
                'linear-gradient(to bottom, transparent, rgba(200,169,110,0.35) 20%, rgba(200,169,110,0.35) 80%, transparent)',

              opacity: 0.65,

              pointerEvents: 'none',
            }}
          />

          {/* ===============================================
              LINE SIDEBAR
          =============================================== */}

          <LineSidebar
            items={sidebarItems.map(
              (item) => item.label
            )}

            accentColor="#c8a96e"

            textColor="#ffffff"

            markerColor="#d7c39c"

            showIndex

            showMarker

            proximityRadius={130}

            maxShift={34}

            falloff="smooth"

            markerLength={75}

            markerGap={12}

            tickScale={0.45}

            scaleTick

            itemGap={26}

            fontSize={1.35}

            smoothing={100}

            defaultActive={0}

            onItemClick={(index) => {
              const item =
                sidebarItems[index];

              if (item?.route) {
                navigate(item.route);
              }
            }}
          />
        </aside>

        {/* =================================================
            LEFT CINEMATIC VIGNETTE
        ================================================= */}

        <div
          style={{
            position: 'absolute',

            inset: 0,

            zIndex: 5,

            pointerEvents: 'none',

            background:
              'linear-gradient(90deg, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.25) 22%, rgba(0,0,0,0.04) 42%, transparent 60%)',
          }}
        />

        {/* =================================================
            RIGHT CINEMATIC FADE
        ================================================= */}

        <div
          style={{
            position: 'absolute',

            right: 0,

            top: 0,

            bottom: 0,

            width: '18%',

            zIndex: 5,

            pointerEvents: 'none',

            background:
              'linear-gradient(90deg, transparent, rgba(0,0,0,0.18))',
          }}
        />
      </section>

      {/* ===================================================
          2. INFINITE MENU
      =================================================== */}

      <section
        className="infinite-menu-section"
        style={{
          position: 'relative',

          width: '100%',

          height: '100vh',

          minHeight: '100vh',

          overflow: 'hidden',

          background: '#000',
        }}
      >
        <InfiniteMenu
          items={menuItems}
        />
      </section>

      {/* ===================================================
          3. CITADEL LANDING
      =================================================== */}

      <section
        style={{
          width: '100%',

          position: 'relative',

          background: '#000',
        }}
      >
        <CitadelLanding />
      </section>
    </main>
  );
}

/* =========================================================
   PROFILE PAGE
========================================================= */

function Profile() {
  return (
    <main
      style={{
        minHeight: '100vh',

        background: '#050505',

        color: '#fff',

        display: 'flex',

        alignItems: 'center',

        justifyContent: 'center',

        padding: '120px 40px',

        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          maxWidth: '900px',
          width: '100%',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            fontSize: '11px',
            letterSpacing: '0.3em',
            opacity: 0.55,
            marginBottom: '25px',
            textTransform: 'uppercase',
          }}
        >
          CITADEL CHRONICLES
        </p>

        <h1
          style={{
            fontSize:
              'clamp(45px, 8vw, 100px)',
            lineHeight: 0.95,
            fontWeight: 500,
            margin: 0,
            letterSpacing: '-0.04em',
          }}
        >
          PROFILE
        </h1>

        <p
          style={{
            marginTop: '35px',
            opacity: 0.65,
            fontSize: '16px',
            lineHeight: 1.7,
          }}
        >
          Your Citadel Chronicles profile.
        </p>
      </div>
    </main>
  );
}

/* =========================================================
   CART PAGE
========================================================= */

function Cart() {
  return (
    <main
      style={{
        minHeight: '100vh',

        background: '#050505',

        color: '#fff',

        display: 'flex',

        alignItems: 'center',

        justifyContent: 'center',

        padding: '120px 40px',

        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          maxWidth: '900px',
          width: '100%',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            fontSize: '11px',
            letterSpacing: '0.3em',
            opacity: 0.55,
            marginBottom: '25px',
            textTransform: 'uppercase',
          }}
        >
          CITADEL CHRONICLES
        </p>

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '30px',
          }}
        >
          <FaShoppingCart
            size={42}
            style={{
              opacity: 0.85,
            }}
          />
        </div>

        <h1
          style={{
            fontSize:
              'clamp(45px, 8vw, 100px)',
            lineHeight: 0.95,
            fontWeight: 500,
            margin: 0,
            letterSpacing: '-0.04em',
          }}
        >
          CART
        </h1>

        <p
          style={{
            marginTop: '35px',
            opacity: 0.65,
            fontSize: '16px',
            lineHeight: 1.7,
          }}
        >
          Your selected artworks will appear here.
        </p>
      </div>
    </main>
  );
}

/* =========================================================
   ROUTER CONTENT
========================================================= */

function AppContent() {
  const location = useLocation();

  /* =======================================================
     ALWAYS START ROUTES AT TOP
  ======================================================= */

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });
  }, [location.pathname]);

  return (
    <>
      {/* =================================================
          GLOBAL NAVIGATION

          This remains outside Routes so it appears
          globally across the website.
      ================================================= */}

      <GlobalNavigation />

      {/* =================================================
          ROUTES
      ================================================= */}

      <Routes>
        {/* HOME */}

        <Route
          path="/"
          element={<Home />}
        />

        {/* MAIN PAGES */}

        <Route
          path="/gallery"
          element={<Gallery />}
        />

        <Route
          path="/artists"
          element={<Artists />}
        />

        <Route
          path="/collections"
          element={<Collections />}
        />

        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/services"
          element={<Services />}
        />

        {/* PROFILE */}

        <Route
          path="/profile"
          element={<Profile />}
        />

        {/* CART */}

        <Route
          path="/cart"
          element={<Cart />}
        />

        {/* ORDER */}

        <Route
          path="/order"
          element={<OrderPage />}
        />

        {/* IDEA BOARD */}

        <Route
          path="/idea-board"
          element={<Ideaboard />}
        />
      </Routes>
    </>
  );
}

/* =========================================================
   APP
========================================================= */

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}