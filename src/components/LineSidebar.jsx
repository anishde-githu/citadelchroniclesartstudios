import {
  useRef,
  useState,
  useCallback,
  useEffect,
} from 'react';

import './LineSidebar.css';


/* =========================================================
   FALLOFF CURVES
========================================================= */

const FALLOFF_CURVES = {

  linear: (p) => p,

  smooth: (p) =>
    p * p * (3 - 2 * p),

  sharp: (p) =>
    p * p * p,

};


/* =========================================================
   DEFAULT ITEMS
========================================================= */

const DEFAULT_ITEMS = [

  'Overview',

  'Components',

  'Animations',

  'Backgrounds',

  'Showcase',

  'Playground',

  'Templates',

  'Changelog',

  'Community',

  'Resources',

  'Documentation',

  'Support',

];


/* =========================================================
   LINE SIDEBAR
========================================================= */

const LineSidebar = ({

  items = DEFAULT_ITEMS,

  accentColor = '#A855F7',

  textColor = '#c4c4c4',

  markerColor = '#6c6c6c',

  showIndex = true,

  showMarker = true,

  proximityRadius = 100,

  maxShift = 30,

  falloff = 'smooth',

  markerLength = 60,

  markerGap = 0,

  tickScale = 0.5,

  scaleTick = true,

  itemGap = 20,

  fontSize = 5,

  smoothing = 100,

  defaultActive = null,

  onItemClick,

  onActiveChange,

  className = '',

}) => {


  /* =======================================================
     REFS
  ======================================================= */

  const listRef = useRef(null);

  const sidebarRef = useRef(null);

  const itemRefs = useRef([]);

  const targetsRef = useRef([]);

  const currentRef = useRef([]);

  const rafRef = useRef(null);

  const lastRef = useRef(0);

  const activeRef = useRef(defaultActive);

  const smoothingRef = useRef(smoothing);


  /* =======================================================
     ACTIVE ITEM
  ======================================================= */

  const [activeIndex, setActiveIndex] =
    useState(
      defaultActive ?? 0
    );


  activeRef.current =
    activeIndex;


  smoothingRef.current =
    smoothing;


  /* =======================================================
     ANIMATION LOOP

     Keeps the original ReactBits animation behaviour.
  ======================================================= */

  const runFrame = useCallback(
    (now) => {

      const dt =
        Math.min(
          (now - lastRef.current) / 1000,
          0.05
        );


      lastRef.current =
        now;


      const tau =
        Math.max(
          smoothingRef.current,
          1
        ) / 1000;


      const k =
        1 - Math.exp(
          -dt / tau
        );


      let moving = false;


      const items =
        itemRefs.current;


      for (
        let i = 0;
        i < items.length;
        i++
      ) {

        const el =
          items[i];


        if (!el) {
          continue;
        }


        const target =
          Math.max(

            targetsRef.current[i] || 0,

            activeRef.current === i
              ? 1
              : 0

          );


        const cur =
          currentRef.current[i] || 0;


        const next =
          cur +
          (target - cur) * k;


        const settled =
          Math.abs(
            target - next
          ) < 0.0015;


        const value =
          settled
            ? target
            : next;


        currentRef.current[i] =
          value;


        el.style.setProperty(
          '--effect',
          value.toFixed(4)
        );


        if (!settled) {
          moving = true;
        }

      }


      rafRef.current =
        moving
          ? requestAnimationFrame(
              runFrame
            )
          : null;

    },
    []
  );


  /* =======================================================
     START ANIMATION LOOP
  ======================================================= */

  const startLoop =
    useCallback(() => {

      if (
        rafRef.current != null
      ) {

        cancelAnimationFrame(
          rafRef.current
        );

      }


      lastRef.current =
        performance.now();


      rafRef.current =
        requestAnimationFrame(
          runFrame
        );

    }, [runFrame]);


  /* =======================================================
     POINTER MOVE

     Original proximity animation.
  ======================================================= */

  const handlePointerMove =
    useCallback(
      (e) => {

        const list =
          listRef.current;


        if (!list) {
          return;
        }


        const rect =
          list.getBoundingClientRect();


        const pointerY =
          e.clientY -
          rect.top;


        const ease =
          FALLOFF_CURVES[falloff] ??
          FALLOFF_CURVES.linear;


        const items =
          itemRefs.current;


        for (
          let i = 0;
          i < items.length;
          i++
        ) {

          const el =
            items[i];


          if (!el) {
            continue;
          }


          const center =
            el.offsetTop +
            el.offsetHeight / 2;


          const distance =
            Math.abs(
              pointerY - center
            );


          targetsRef.current[i] =
            ease(
              Math.max(
                0,
                1 -
                  distance /
                    proximityRadius
              )
            );

        }


        startLoop();

      },

      [
        falloff,
        proximityRadius,
        startLoop,
      ]
    );


  /* =======================================================
     POINTER LEAVE
  ======================================================= */

  const handlePointerLeave =
    useCallback(() => {

      targetsRef.current =
        targetsRef.current.map(
          () => 0
        );


      startLoop();

    }, [startLoop]);


  /* =======================================================
     CHANGE ACTIVE ITEM
  ======================================================= */

  const changeActive =
    useCallback(
      (nextIndex) => {

        if (
          nextIndex < 0 ||
          nextIndex >= items.length
        ) {
          return;
        }


        if (
          nextIndex ===
          activeRef.current
        ) {
          return;
        }


        activeRef.current =
          nextIndex;


        setActiveIndex(
          nextIndex
        );


        onActiveChange?.(
          nextIndex,
          items[nextIndex]
        );


        startLoop();

      },

      [
        items,
        onActiveChange,
        startLoop,
      ]
    );


  /* =======================================================
     WHEEL NAVIGATION

     IMPORTANT:

     Scrolling while the pointer is over the sidebar
     changes the sidebar item instead of immediately
     scrolling the entire page.

     At the first/last item we allow the page to continue
     scrolling naturally.
  ======================================================= */

  const handleWheel =
    useCallback(
      (event) => {

        if (!items.length) {
          return;
        }


        if (
          Math.abs(event.deltaY) < 8
        ) {
          return;
        }


        const current =
          activeRef.current;


        const goingDown =
          event.deltaY > 0;


        const goingUp =
          event.deltaY < 0;


        const next =
          goingDown
            ? current + 1
            : current - 1;


        const canMove =
          next >= 0 &&
          next < items.length;


        /*
         * If there is another sidebar item,
         * consume the wheel event.
         */

        if (canMove) {

          event.preventDefault();

          event.stopPropagation();


          changeActive(next);

          return;

        }


        /*
         * At the beginning/end of the sidebar,
         * allow normal page scrolling.
         *
         * We still stop the global navigation gesture
         * detector so it doesn't unexpectedly activate
         * the Dock while the user is navigating the sidebar.
         */

        event.stopPropagation();

      },

      [
        items.length,
        changeActive,
      ]
    );


  /* =======================================================
     CLICK
  ======================================================= */

  const handleClick =
    useCallback(
      (index, label) => {

        setActiveIndex(index);

        activeRef.current =
          index;


        onActiveChange?.(
          index,
          label
        );


        onItemClick?.(
          index,
          label
        );


        startLoop();

      },

      [
        onItemClick,
        onActiveChange,
        startLoop,
      ]
    );


  /* =======================================================
     START LOOP WHEN ACTIVE ITEM CHANGES
  ======================================================= */

  useEffect(() => {

    startLoop();

  }, [
    activeIndex,
    startLoop,
  ]);


  /* =======================================================
     CLEANUP
  ======================================================= */

  useEffect(() => {

    return () => {

      if (
        rafRef.current != null
      ) {

        cancelAnimationFrame(
          rafRef.current
        );

      }


      rafRef.current =
        null;

    };

  }, []);


  /* =======================================================
     RETURN
  ======================================================= */

  return (

    <nav

      ref={sidebarRef}

      className={`
        line-sidebar
        ${showMarker
          ? 'line-sidebar--markers'
          : ''
        }
        ${scaleTick
          ? 'line-sidebar--scale-tick'
          : ''
        }
        ${className
          ? ` ${className}`
          : ''
        }
      `}

      style={{

        '--accent-color':
          accentColor,

        '--text-color':
          textColor,

        '--marker-color':
          markerColor,

        '--marker-length':
          `${markerLength}px`,

        '--marker-gap':
          `${markerGap}px`,

        '--tick-scale':
          tickScale,

        '--max-shift':
          `${maxShift}px`,

        '--item-gap':
          `${itemGap}px`,

        '--font-size':
          `${fontSize}rem`,

        '--smoothing':
          `${smoothing}ms`,

      }}

      onWheel={handleWheel}

    >

      <ul

        ref={listRef}

        className="line-sidebar__list"

        onPointerMove={
          handlePointerMove
        }

        onPointerLeave={
          handlePointerLeave
        }

      >

        {items.map(
          (label, index) => (

            <li

              key={`${label}-${index}`}

              ref={(el) => {

                itemRefs.current[index] =
                  el;

              }}

              className="
                line-sidebar__item
              "

              aria-current={
                activeIndex === index
                  ? 'true'
                  : undefined
              }

              onClick={() =>
                handleClick(
                  index,
                  label
                )
              }

            >

              {showMarker && (

                <span

                  className="
                    line-sidebar__marker
                  "

                  aria-hidden="true"

                />

              )}


              <span
                className="
                  line-sidebar__label
                "
              >

                {showIndex && (

                  <span
                    className="
                      line-sidebar__index
                    "
                  >

                    {String(
                      index + 1
                    ).padStart(
                      2,
                      '0'
                    )}

                  </span>

                )}


                <span
                  className="
                    line-sidebar__text
                  "
                >

                  {label}

                </span>

              </span>

            </li>

          )
        )}

      </ul>

    </nav>

  );
};


export default LineSidebar;