import { useEffect, useRef } from 'react';
import './ScrollVelocity.css';

/**
 * ScrollVelocity — marquee rows that drift on their own and speed up
 * (and flip direction) with the page's scroll velocity.
 * rows: [{ text, direction: 1 | -1, speed }]
 */
export default function ScrollVelocity({ rows, className = '' }) {
  const rowRefs = useRef([]);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = rows.map((r) => ({ x: 0, dir: r.direction ?? 1, base: r.speed ?? 60 }));
    let lastY = window.scrollY;
    let vel = 0;
    let last = performance.now();
    let raf = 0;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const y = window.scrollY;
      const raw = dt > 0 ? (y - lastY) / dt : 0;
      lastY = y;
      vel += (raw - vel) * 0.12; // smooth
      const boost = Math.min(Math.abs(vel) / 450, 5);
      const flip = vel < -40 ? -1 : 1;

      rowRefs.current.forEach((node, i) => {
        if (!node) return;
        const s = state[i];
        const half = node.scrollWidth / 2;
        if (!half) return;
        const speed = reduce ? 0 : s.base * (1 + boost) * flip * s.dir;
        s.x -= speed * dt;
        s.x = ((s.x % half) - half) % half; // wrap into [-half, 0)
        node.style.transform = `translate3d(${s.x}px,0,0)`;
      });
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [rows]);

  return (
    <div className={`scroll-velocity ${className}`.trim()} aria-hidden="true">
      {rows.map((row, i) => (
        <div className="scroll-velocity-row" key={row.text}>
          <div
            className="scroll-velocity-track"
            ref={(n) => {
              rowRefs.current[i] = n;
            }}
          >
            {/* two identical halves → seamless loop */}
            {[0, 1].map((half) => (
              <div className="scroll-velocity-half" key={half}>
                {Array.from({ length: 4 }).map((_, k) => (
                  <span key={k}>
                    {row.text}
                    <i className="scroll-velocity-dot" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
