import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './ChromaGrid.css';

/**
 * ChromaGrid — a grid of cards. Everything outside a soft spotlight that
 * follows the pointer is desaturated, so colour appears only where you look.
 *
 * items: [{ image, title, subtitle, handle, url, borderColor, gradient }]
 */
export default function ChromaGrid({
  items,
  className = '',
  radius = 320,
  columns = 4,
  damping = 0.45,
  fadeOut = 0.6,
  ease = 'power3.out',
  onItemClick,
}) {
  const rootRef = useRef(null);
  const fadeRef = useRef(null);
  const setX = useRef(null);
  const setY = useRef(null);
  const pos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    setX.current = gsap.quickSetter(el, '--x', 'px');
    setY.current = gsap.quickSetter(el, '--y', 'px');
    const { width, height } = el.getBoundingClientRect();
    pos.current = { x: width / 2, y: height / 2 };
    setX.current(pos.current.x);
    setY.current(pos.current.y);
  }, []);

  const moveTo = (x, y) => {
    gsap.to(pos.current, {
      x,
      y,
      duration: damping,
      ease,
      onUpdate: () => {
        setX.current?.(pos.current.x);
        setY.current?.(pos.current.y);
      },
      overwrite: true,
    });
  };

  const handleMove = (e) => {
    const r = rootRef.current.getBoundingClientRect();
    moveTo(e.clientX - r.left, e.clientY - r.top);
    gsap.to(fadeRef.current, { opacity: 0, duration: 0.25, overwrite: true });
  };

  const handleLeave = () => {
    gsap.to(fadeRef.current, { opacity: 1, duration: fadeOut, overwrite: true });
  };

  const handleCardClick = (item) => {
    if (onItemClick) onItemClick(item);
    else if (item.url) window.open(item.url, '_blank', 'noopener,noreferrer');
  };

  const handleCardMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={rootRef}
      className={`chroma-grid ${className}`.trim()}
      style={{ '--r': `${radius}px`, '--cols': columns }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {items.map((item, i) => (
        <article
          key={item.title + i}
          className="chroma-card"
          onClick={() => handleCardClick(item)}
          onMouseMove={handleCardMove}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleCardClick(item);
            }
          }}
          role="link"
          tabIndex={0}
          style={{
            '--card-border': item.borderColor || 'transparent',
            '--card-gradient': item.gradient,
          }}
        >
          <div className="chroma-img-wrapper">
            <img src={item.image} alt={item.title} loading="lazy" />
          </div>
          <footer className="chroma-info">
            <h3 className="name">{item.title}</h3>
            {item.handle && <span className="handle">{item.handle}</span>}
            <p className="role">{item.subtitle}</p>
            {item.location && <span className="location">{item.location}</span>}
          </footer>
        </article>
      ))}
      <div className="chroma-overlay" />
      <div ref={fadeRef} className="chroma-fade" />
    </div>
  );
}
