import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import AccordionGallery from './AccordionGallery';
import './InfiniteMenu.css';

const defaultItems = [
  {
    image:
      'https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=1200&auto=format&fit=crop',
    link: '/gallery',
    title: 'GALLERY',
    description: 'Explore the collection',
  },
  {
    image:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1200&auto=format&fit=crop',
    link: '/artists',
    title: 'ARTISTS',
    description: 'Meet the creators',
  },
  {
    image:
      'https://images.unsplash.com/photo-1518005020951-eccb494ad742?q=80&w=1200&auto=format&fit=crop',
    link: '/about',
    title: 'ABOUT',
    description: 'The story behind Citadel',
  },
  {
    image:
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?q=80&w=1200&auto=format&fit=crop',
    link: '/services',
    title: 'SERVICES',
    description: 'What we create',
  },
];

export default function InfiniteMenu({
  items = [],
  scale = 1,
  backgroundColor = '#000',
}) {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const transitionTimerRef = useRef(null);

  const actualItems =
    items.length >= 4
      ? items.slice(0, 4)
      : defaultItems;

  /*
   * -------------------------------------------------------
   * STATE
   * -------------------------------------------------------
   */

  // portal = Accordion Gallery
  // pressing = Accordion Gallery being pressed
  // corners = four destinations are visible
  // open = corner navigation is reacting to movement/scroll
  const [state, setState] = useState('portal');

  // Gallery is always the initial/default destination.
  const [activeIndex, setActiveIndex] = useState(0);

  const [direction, setDirection] = useState('center');

  /*
   * -------------------------------------------------------
   * CLEANUP
   * -------------------------------------------------------
   */

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  /*
   * -------------------------------------------------------
   * ENTER THE FOUR-CORNER MENU
   * -------------------------------------------------------
   */

  const enterMenu = () => {
    if (state !== 'portal') return;

    setActiveIndex(0);
    setDirection('center');

    /*
     * First stage:
     * The Accordion Gallery gets physically pressed inward.
     */
    setState('pressing');

    /*
     * Second stage:
     * Four panels emerge from the compressed gallery.
     */
    transitionTimerRef.current = setTimeout(() => {
      setState('corners');
    }, 720);
  };

  /*
   * -------------------------------------------------------
   * DETERMINE ACTIVE PANEL FROM CURSOR
   * -------------------------------------------------------
   */

  const updateFromPointer = event => {
    if (
      state !== 'corners' &&
      state !== 'open'
    ) {
      return;
    }

    const element = containerRef.current;

    if (!element) return;

    const rect =
      element.getBoundingClientRect();

    const x =
      event.clientX - rect.left;

    const y =
      event.clientY - rect.top;

    const cx = rect.width / 2;
    const cy = rect.height / 2;

    const dx = x - cx;
    const dy = y - cy;

    /*
     * Keep Gallery selected when the cursor
     * is close to the center.
     */
    const centerDistance =
      Math.sqrt(
        dx * dx +
        dy * dy
      );

    if (
      centerDistance <
      Math.min(
        rect.width,
        rect.height
      ) * 0.13
    ) {
      setActiveIndex(0);
      setDirection('center');
      return;
    }

    /*
     * Determine the quadrant using both
     * horizontal and vertical cursor movement.
     *
     * 0 = Gallery  ↖
     * 1 = Artists  ↗
     * 2 = About    ↙
     * 3 = Services ↘
     */

    if (dx < 0 && dy < 0) {
      setActiveIndex(0);
      setDirection('up-left');
    } else if (dx >= 0 && dy < 0) {
      setActiveIndex(1);
      setDirection('up-right');
    } else if (dx < 0 && dy >= 0) {
      setActiveIndex(2);
      setDirection('down-left');
    } else {
      setActiveIndex(3);
      setDirection('down-right');
    }
  };

  /*
   * -------------------------------------------------------
   * SCROLL / TRACKPAD
   * -------------------------------------------------------
   */

  const handleWheel = event => {
    if (
      state !== 'corners' &&
      state !== 'open'
    ) {
      return;
    }

    /*
     * We deliberately prevent the Home page from
     * scrolling while this cinematic navigation
     * is active.
     */
    event.preventDefault();

    const deltaX = event.deltaX;
    const deltaY = event.deltaY;

    /*
     * Stronger movement wins.
     */

    if (
      Math.abs(deltaX) >
      Math.abs(deltaY)
    ) {
      if (deltaX > 0) {
        setDirection('right');

        setActiveIndex(prev => {
          if (prev === 0) return 1;
          if (prev === 2) return 3;
          if (prev === 1) return 3;
          return 1;
        });
      } else {
        setDirection('left');

        setActiveIndex(prev => {
          if (prev === 1) return 0;
          if (prev === 3) return 2;
          if (prev === 0) return 2;
          return 0;
        });
      }
    } else {
      if (deltaY > 0) {
        setDirection('down');

        setActiveIndex(prev => {
          if (prev === 0) return 2;
          if (prev === 1) return 3;
          if (prev === 2) return 3;
          return 2;
        });
      } else {
        setDirection('up');

        setActiveIndex(prev => {
          if (prev === 2) return 0;
          if (prev === 3) return 1;
          if (prev === 0) return 1;
          return 0;
        });
      }
    }

    setState('open');

    if (transitionTimerRef.current) {
      clearTimeout(
        transitionTimerRef.current
      );
    }

    transitionTimerRef.current =
      setTimeout(() => {
        setState('corners');
      }, 500);
  };

  /*
   * -------------------------------------------------------
   * NAVIGATION
   * -------------------------------------------------------
   */

  const openPage = (item, index) => {
    /*
     * Only the active panel responds to click.
     */
    if (index !== activeIndex) {
      setActiveIndex(index);
      return;
    }

    if (!item?.link) return;

    if (
      item.link.startsWith('http')
    ) {
      window.open(
        item.link,
        '_blank',
        'noopener,noreferrer'
      );
      return;
    }

    navigate(item.link);
  };

  /*
   * -------------------------------------------------------
   * KEYBOARD NAVIGATION
   * -------------------------------------------------------
   */

  useEffect(() => {
    const handleKeyDown = event => {
      if (
        state !== 'corners' &&
        state !== 'open'
      ) {
        return;
      }

      if (event.key === 'Escape') {
        setState('portal');
        setActiveIndex(0);
        setDirection('center');
        return;
      }

      if (
        event.key === 'ArrowUp'
      ) {
        event.preventDefault();

        setActiveIndex(prev => {
          if (prev === 2) return 0;
          if (prev === 3) return 1;
          return prev;
        });

        setDirection('up');
      }

      if (
        event.key === 'ArrowDown'
      ) {
        event.preventDefault();

        setActiveIndex(prev => {
          if (prev === 0) return 2;
          if (prev === 1) return 3;
          return prev;
        });

        setDirection('down');
      }

      if (
        event.key === 'ArrowLeft'
      ) {
        event.preventDefault();

        setActiveIndex(prev => {
          if (prev === 1) return 0;
          if (prev === 3) return 2;
          return prev;
        });

        setDirection('left');
      }

      if (
        event.key === 'ArrowRight'
      ) {
        event.preventDefault();

        setActiveIndex(prev => {
          if (prev === 0) return 1;
          if (prev === 2) return 3;
          return prev;
        });

        setDirection('right');
      }

      if (event.key === 'Enter') {
        const item =
          actualItems[activeIndex];

        openPage(
          item,
          activeIndex
        );
      }
    };

    window.addEventListener(
      'keydown',
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown
      );
    };
  }, [
    state,
    activeIndex,
    actualItems,
  ]);

  /*
   * -------------------------------------------------------
   * RESET MENU
   * -------------------------------------------------------
   */

  const returnToGallery = () => {
    if (transitionTimerRef.current) {
      clearTimeout(
        transitionTimerRef.current
      );
    }

    setState('portal');
    setActiveIndex(0);
    setDirection('center');
  };

  /*
   * -------------------------------------------------------
   * ACCORDION ITEMS
   * -------------------------------------------------------
   *
   * The Accordion Gallery receives NO links.
   *
   * This is intentional:
   *
   * Accordion click
   *      ↓
   * cinematic press
   *      ↓
   * four-corner navigation
   *
   * Navigation happens only after the
   * four-corner interface is open.
   */

  const accordionItems =
    actualItems.map(item => ({
      image: item.image,
      label: item.title,
      link: null,
      alt: item.title,
    }));

  /*
   * -------------------------------------------------------
   * RENDER
   * -------------------------------------------------------
   */

  return (
    <div
      ref={containerRef}
      className={`finite-menu ${state}`}
      style={{
        '--finite-background':
          backgroundColor,
        '--menu-scale': scale,
      }}
      onPointerMove={
        updateFromPointer
      }
      onWheel={handleWheel}
    >

      {/* =================================================
          INITIAL ACCORDION GALLERY
         ================================================= */}

      {(state === 'portal' ||
        state === 'pressing') && (
        <button
          type="button"
          className={`accordion-portal ${
            state === 'pressing'
              ? 'accordion-portal--pressing'
              : ''
          }`}
          onClick={enterMenu}
          aria-label="Open Citadel navigation"
        >
          <div className="accordion-portal__gallery">
            <AccordionGallery
              items={accordionItems}
              defaultIndex={0}
              accentColor="#ffffff"
              overlayColor="#060010"
              textColor="#ffffff"
              height={window.innerHeight || 700}
              gap={8}
              radius={0}
              expandRatio={0.52}
              orientation="horizontal"
              duration={0.6}
              ease="power3.out"
              parallax={0.5}
              tilt={8}
              stagger={0.06}
              trigger="hover"
              showLabels={true}
              grayscale={true}
            />
          </div>

          {/* Cinematic layer */}
          <div className="accordion-portal__vignette" />

          <div className="accordion-portal__edge-glow" />

          {/* Small central instruction */}
          <div className="accordion-portal__hint">
            <span className="accordion-portal__hint-line" />
            <span>ENTER</span>
            <span className="accordion-portal__hint-line" />
          </div>
        </button>
      )}

      {/* =================================================
          FOUR CORNER NAVIGATION
         ================================================= */}

      {(state === 'corners' ||
        state === 'open') && (
        <div
          className={`corner-navigation ${
            state === 'open'
              ? 'navigation-opening'
              : ''
          } direction-${direction}`}
        >

          <div className="corner-grid">

            {actualItems.map(
              (item, index) => {
                const active =
                  index === activeIndex;

                return (
                  <button
                    key={`${item.title}-${index}`}
                    type="button"
                    className={`
                      corner-panel
                      corner-${index}
                      ${
                        active
                          ? 'is-active'
                          : 'is-inactive'
                      }
                    `}
                    style={{
                      '--panel-image':
                        `url("${item.image}")`,
                    }}
                    onClick={() =>
                      openPage(
                        item,
                        index
                      )
                    }
                    aria-label={`Open ${item.title}`}
                  >

                    <div className="corner-image" />

                    <div className="corner-dark" />

                    <span className="corner-number">
                      0{index + 1}
                    </span>

                    <div className="corner-content">

                      <span className="corner-title">
                        {item.title}
                      </span>

                      <span className="corner-description">
                        {item.description}
                      </span>

                    </div>

                    <div className="corner-line" />

                    <div className="corner-arrow">
                      ↗
                    </div>

                  </button>
                );
              }
            )}

          </div>

          {/* =================================================
              CENTER
             ================================================= */}

          <div className="navigation-center">
            <div className="center-square">
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>

          {/* =================================================
              CURRENT SECTION
             ================================================= */}

          <div className="navigation-title">
            <span>
              0{activeIndex + 1}
            </span>

            <strong>
              {
                actualItems[
                  activeIndex
                ]?.title
              }
            </strong>
          </div>

          {/* =================================================
              RETURN TO ACCORDION
             ================================================= */}

          <button
            type="button"
            className="navigation-close"
            onClick={returnToGallery}
            aria-label="Return to gallery"
          >
            <span />
            <span />
          </button>

          <div className="navigation-instruction">
            MOVE TOWARD A CORNER
          </div>

        </div>
      )}
    </div>
  );
}

