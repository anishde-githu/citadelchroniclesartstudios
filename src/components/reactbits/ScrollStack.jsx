import { Children, cloneElement, useEffect, useRef } from 'react';
import './ScrollStack.css';

export const ScrollStackItem = ({ children, itemClassName = '', index = 0 }) => (
  <div
    className={`scroll-stack-card ${itemClassName}`.trim()}
    style={{ '--ss-i': index, zIndex: index + 1 }}
  >
    {children}
  </div>
);

/**
 * ScrollStack — cards pin near the top while you scroll, and the ones
 * underneath shrink (and optionally blur) as new cards slide over them.
 *
 * Window-scroll version: no inner scroll container, so it composes with
 * the rest of the page and with Lenis smooth scrolling.
 */
export default function ScrollStack({
  children,
  className = '',
  stackTop = 112,          // px from the viewport top where the first card pins
  itemStackDistance = 26,  // px each later card pins lower than the previous one
  itemDistance = 90,       // px of scroll runway between cards
  itemScale = 0.035,       // scale lost for every card stacked on top
  baseScale = 0.82,        // smallest allowed scale
  blurAmount = 0,          // px of blur per stacked card (0 = off)
}) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const cards = Array.from(root.children);
    if (!cards.length) return undefined;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;

      // 0 → 1: how far card j has slid into its pinned slot
      const arrived = cards.map((card, j) => {
        const pinned = stackTop + j * itemStackDistance;
        const top = card.getBoundingClientRect().top;
        return Math.min(1, Math.max(0, (vh - top) / Math.max(1, vh - pinned)));
      });

      cards.forEach((card, i) => {
        let covered = 0;
        for (let j = i + 1; j < cards.length; j += 1) covered += arrived[j];
        const scale = reduce ? 1 : Math.max(baseScale, 1 - covered * itemScale);
        card.style.transform = scale === 1 ? '' : `scale(${scale.toFixed(4)})`;
        card.style.filter =
          blurAmount && covered > 0.05 ? `blur(${Math.min(covered * blurAmount, 8).toFixed(2)}px)` : '';
      });
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [children, stackTop, itemStackDistance, itemScale, baseScale, blurAmount]);

  return (
    <div
      ref={rootRef}
      className={`scroll-stack ${className}`.trim()}
      style={{
        '--ss-top': `${stackTop}px`,
        '--ss-step': `${itemStackDistance}px`,
        '--ss-gap': `${itemDistance}px`,
      }}
    >
      {Children.toArray(children).map((child, i) => cloneElement(child, { index: i }))}
    </div>
  );
}
