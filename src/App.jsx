import { useEffect, useRef, useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  VscHome,
  VscArchive,
  VscAccount,
  VscRocket,
  VscEdit,
} from "react-icons/vsc";

import {
  FaUserCircle,
  FaShoppingCart,
} from "react-icons/fa";

import "./App.css";

/* =========================================================
   COMPONENTS
   ========================================================= */

import PixelBlast from "./components/PixelBlast";
import LineSidebar from "./components/LineSidebar";
import InfiniteMenu from "./components/InfiniteMenu";
import Dock from "./components/Dock";
import CitadelLanding from "./components/CitadelLanding";

/* =========================================================
   PAGES
   ========================================================= */

import Gallery from "./pages/Gallery";
import IdeaBoard from "./pages/IdeaBoard";
import Artists from "./pages/Artists";
import About from "./pages/About";
import Services from "./pages/Services";
import Collections from "./pages/collections/Collections";
import OrderPage from "./pages/order/OrderPage";

/* =========================================================
   HOME IMAGES
   ========================================================= */

import image1 from "./assets/rain/1.png";
import image2 from "./assets/rain/2.png";
import image3 from "./assets/rain/3.png";
import image4 from "./assets/rain/4.png";

/* =========================================================
   INFINITE MENU
   ========================================================= */

const menuItems = [
  {
    image: image1,
    link: "/gallery",
    title: "GALLERY",
    description: "Enter the collection",
  },
  {
    image: image2,
    link: "/artists",
    title: "ARTISTS",
    description: "Meet the creators",
  },
  {
    image: image3,
    link: "/about",
    title: "ABOUT",
    description: "The story behind Citadel",
  },
  {
    image: image4,
    link: "/services",
    title: "SERVICES",
    description: "What we create",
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

  /*
   * Hide the normal top navigation on Idea Board.
   */
  const isIdeaBoard = location.pathname === "/idea-board";

  /* -------------------------------------------------------
     RESET DOCK WHEN PAGE CHANGES
     ------------------------------------------------------- */

  useEffect(() => {
    setDockMode(false);
    scrollCount.current = 0;
    gestureLocked.current = false;
  }, [location.pathname]);

  /* -------------------------------------------------------
     TWO-SCROLL DOCK BEHAVIOUR
     ------------------------------------------------------- */

  useEffect(() => {
    const handleWheel = (event) => {
      if (Math.abs(event.deltaY) < 20) {
        return;
      }

      if (gestureLocked.current) {
        return;
      }

      gestureLocked.current = true;

      setTimeout(() => {
        gestureLocked.current = false;
      }, 550);

      /* DOWN */

      if (event.deltaY > 0) {
        scrollCount.current += 1;

        if (scrollCount.current >= 2) {
          setDockMode(true);
          scrollCount.current = 0;
        }
      }

      /* UP */

      if (event.deltaY < 0) {
        setDockMode(false);
        scrollCount.current = 0;
      }
    };

    window.addEventListener("wheel", handleWheel, {
      passive: true,
    });

    return () => {
      window.removeEventListener("wheel", handleWheel);
    };
  }, []);

  /* -------------------------------------------------------
     NAVIGATION
     ------------------------------------------------------- */

  const goTo = (path) => {
    setDockMode(false);
    scrollCount.current = 0;

    navigate(path);

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  };

  /* -------------------------------------------------------
     DOCK ITEMS
     ------------------------------------------------------- */

  const dockItems = [
    {
      label: "HOME",
      icon: <VscHome size={24} />,
      onClick: () => goTo("/"),
    },

    {
      label: "IDEA BOARD",
      icon: <VscEdit size={24} />,
      onClick: () => goTo("/idea-board"),
    },

    {
      label: "GALLERY",
      icon: <VscArchive size={24} />,
      onClick: () => goTo("/gallery"),
    },

    {
      label: "ARTISTS",
      icon: <VscAccount size={24} />,
      onClick: () => goTo("/artists"),
    },

    {
      label: "PROFILE",
      icon: <FaUserCircle size={23} />,
      onClick: () => goTo("/profile"),
    },

    {
      label: "CART",
      icon: <FaShoppingCart size={23} />,
      onClick: () => goTo("/cart"),
    },

    {
      label: "ORDER",
      icon: <VscRocket size={24} />,
      onClick: () => goTo("/order"),
    },
  ];

  /* -------------------------------------------------------
     RENDER
     ------------------------------------------------------- */

  return (
    <>
      {/* ===================================================
          TOP NAVIGATION
          Hidden ONLY on IDEA BOARD
          =================================================== */}

      {!dockMode && !isIdeaBoard && (
        <nav
          className="top-nav"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            height: "90px",
            zIndex: 99999,

            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",

            padding: "0 40px",

            pointerEvents: "auto",
          }}
        >
          {/* BRAND */}

          <div
            onClick={() => goTo("/")}
            style={{
              cursor: "pointer",
              fontSize: "18px",
              fontWeight: "600",
              letterSpacing: "4px",
            }}
          >
            CITADEL CHRONICLES
          </div>

          {/* LINKS */}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "35px",
            }}
          >
            <button
              onClick={() => goTo("/")}
              style={{
                background: "none",
                border: "none",
                color: "inherit",
                cursor: "pointer",
                letterSpacing: "2px",
              }}
            >
              HOME
            </button>

            <button
              onClick={() => goTo("/order")}
              style={{
                background: "none",
                border: "none",
                color: "inherit",
                cursor: "pointer",
                letterSpacing: "2px",
              }}
            >
              ORDER
            </button>
          </div>
        </nav>
      )}

      {/* ===================================================
          GLOBAL DOCK
          =================================================== */}

      {dockMode && (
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
      )}
    </>
  );
}

/* =========================================================
   HOME
   ========================================================= */

function Home() {
  const navigate = useNavigate();

  const sidebarItems = [
    {
      label: "HOME",
      path: "/",
    },
    {
      label: "GALLERY",
      path: "/gallery",
    },
    {
      label: "ARTISTS",
      path: "/artists",
    },
    {
      label: "PHOTOGRAPHY",
      path: "/photography",
    },
    {
      label: "PAINTINGS",
      path: "/paintings",
    },
    {
      label: "COLLECTIONS",
      path: "/collections",
    },
    {
      label: "PROJECTS",
      path: "/projects",
    },
    {
      label: "SERVICES",
      path: "/services",
    },
    {
      label: "ABOUT",
      path: "/about",
    },
    {
      label: "JOURNAL",
      path: "/journal",
    },
    {
      label: "CONTACT",
      path: "/contact",
    },
    {
      label: "ORDER",
      path: "/order",
    },
  ];

  return (
    <main
      style={{
        width: "100%",
        minHeight: "100vh",
        background: "#000",
      }}
    >
      {/* =================================================
          PIXEL BLAST
          ================================================= */}

      <section
        style={{
          position: "relative",
          width: "100%",
          height: "100vh",
          overflow: "hidden",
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

        {/* =================================================
            SIDEBAR
            ================================================= */}

        <LineSidebar
          items={sidebarItems}
          accentColor="#c8a96e"
          textColor="#ffffff"
          markerColor="#d7c39c"
          onNavigate={(path) => navigate(path)}
        />
      </section>

      {/* =================================================
          INFINITE MENU
          ================================================= */}

      <section
        style={{
          minHeight: "100vh",
          background: "#080808",
          padding: "100px 0",
        }}
      >
        <InfiniteMenu items={menuItems} />
      </section>

      {/* =================================================
          CITADEL LANDING
          ================================================= */}

      <CitadelLanding />
    </main>
  );
}

/* =========================================================
   PROFILE
   ========================================================= */

function Profile() {
  return (
    <div
      style={{
        minHeight: "100vh",
        paddingTop: "120px",
        background: "#080808",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <h1>PROFILE</h1>
    </div>
  );
}

/* =========================================================
   CART
   ========================================================= */

function Cart() {
  return (
    <div
      style={{
        minHeight: "100vh",
        paddingTop: "120px",
        background: "#080808",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <h1>CART</h1>
    </div>
  );
}

/* =========================================================
   APP CONTENT
   ========================================================= */

function AppContent() {
  const location = useLocation();

  /* -------------------------------------------------------
     SCROLL TO TOP ON ROUTE CHANGE
     ------------------------------------------------------- */

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [location.pathname]);

  return (
    <>
      {/* GLOBAL NAVIGATION */}

      <GlobalNavigation />

      {/* ===================================================
          ROUTES
          =================================================== */}

      <Routes>
        <Route
          path="/"
          element={<Home />}
        />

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

        <Route
          path="/profile"
          element={<Profile />}
        />

        <Route
          path="/cart"
          element={<Cart />}
        />

        <Route
          path="/order"
          element={<OrderPage />}
        />

        {/* =================================================
            IDEA BOARD
            ================================================= */}

        <Route
          path="/idea-board"
          element={<IdeaBoard />}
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