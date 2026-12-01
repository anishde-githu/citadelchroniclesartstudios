import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import './GooeyNav.css';

/**
 * GooeyNav — React Bits style gooey navigation, restyled as an iOS
 * "liquid glass" bar. The active blob is two trailing pills merged by
 * an SVG goo filter, so it stretches like liquid while it travels.
 *
 * items: [{ label, href, icon? }]
 * activeIndex: index of the active item (-1 = none)
 * onSelect(index, item)
 */
export default function GooeyNav({
  items,
  activeIndex = 0,
  onSelect,
  particleCount = 9,
  particleDistances = [70, 12],
  particleR = 70,
  colors = ['#c9a24d', '#e6c978', '#8f6a1c', '#ffffff'],
  className = '',
}) {
  const navRef = useRef(null);
  const listRef = useRef(null); // track (content-sized)
  const scrollRef = useRef(null);
  const gooRef = useRef(null);
  const blobARef = useRef(null);
  const blobBRef = useRef(null);
  const itemRefs = useRef([]);

  const placeBlobs = useCallback(() => {
    const list = listRef.current;
    const el = itemRefs.current[activeIndex];
    const a = blobARef.current;
    const b = blobBRef.current;
    if (!list || !a || !b) return;

    if (!el || activeIndex < 0) {
      a.style.opacity = '0';
      b.style.opacity = '0';
      return;
    }

    const listBox = list.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const left = box.left - listBox.left;
    const apply = (node) => {
      node.style.opacity = '1';
      node.style.width = `${box.width}px`;
      node.style.height = `${box.height}px`;
      node.style.transform = `translate(${left}px, ${box.top - listBox.top}px)`;
    };
    apply(a);
    apply(b);

    // keep the active item visible when the list scrolls (small screens)
    const scroller = scrollRef.current;
    if (scroller && scroller.scrollWidth > scroller.clientWidth) {
      const target = el.offsetLeft - (scroller.clientWidth - el.offsetWidth) / 2;
      scroller.scrollTo({ left: target, behavior: 'smooth' });
    }
  }, [activeIndex]);

  useLayoutEffect(() => {
    placeBlobs();
  }, [placeBlobs, items]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const ro = new ResizeObserver(placeBlobs);
    ro.observe(list);
    if (scrollRef.current) ro.observe(scrollRef.current);
    window.addEventListener('resize', placeBlobs);
    document.fonts?.ready?.then(placeBlobs);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', placeBlobs);
    };
  }, [placeBlobs]);

  const rand = (n, m) => n + Math.random() * (m - n);

  const burst = (el) => {
    const goo = gooRef.current;
    const list = listRef.current;
    if (!goo || !list || !el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const listBox = list.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const cx = box.left - listBox.left + box.width / 2;
    const cy = box.top - listBox.top + box.height / 2;

    for (let i = 0; i < particleCount; i += 1) {
      const dot = document.createElement('span');
      const angle = (Math.PI * 2 * i) / particleCount + rand(-0.4, 0.4);
      const dist = rand(particleDistances[1], particleDistances[0]);
      const size = rand(5, 11);
      dot.className = 'gn-particle';
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${cx - size / 2}px`;
      dot.style.top = `${cy - size / 2}px`;
      dot.style.background = colors[Math.floor(rand(0, colors.length))];
      goo.appendChild(dot);

      const dx = Math.cos(angle) * dist * (particleR / 70);
      const dy = Math.sin(angle) * dist * 0.55;
      const anim = dot.animate(
        [
          { transform: 'translate(0,0) scale(0.4)', opacity: 1 },
          { transform: `translate(${dx * 0.6}px, ${dy * 0.6}px) scale(1)`, opacity: 1, offset: 0.4 },
          { transform: `translate(${dx}px, ${dy}px) scale(0)`, opacity: 0 },
        ],
        { duration: rand(520, 820), easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      );
      anim.onfinish = () => dot.remove();
    }
  };

  const handleClick = (event, index) => {
    event.preventDefault();
    if (index !== activeIndex) burst(itemRefs.current[index]);
    onSelect?.(index, items[index]);
  };

  return (
    <nav ref={navRef} className={`gn ${className}`} aria-label="Main">
      {/* SVG goo filter (zero size, referenced by CSS) */}
      <svg className="gn-svg" aria-hidden="true" focusable="false">
        <defs>
          <filter id="gn-goo" x="-30%" y="-150%" width="160%" height="400%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div className="gn-glass" aria-hidden="true" />

      <div className="gn-scroll" ref={scrollRef}>
        <div className="gn-track" ref={listRef}>
        <div className="gn-goo" ref={gooRef} aria-hidden="true">
          <span className="gn-blob gn-blob--a" ref={blobARef} />
          <span className="gn-blob gn-blob--b" ref={blobBRef} />
        </div>

        <ul className="gn-list">
          {items.map((item, index) => (
            <li
              key={item.href}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              className={index === activeIndex ? 'is-active' : ''}
            >
              <a
                href={item.href}
                onClick={(e) => handleClick(e, index)}
                aria-current={index === activeIndex ? 'page' : undefined}
              >
                {item.icon ? <span className="gn-icon">{item.icon}</span> : null}
                <span>{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
        </div>
      </div>
    </nav>
  );
}
