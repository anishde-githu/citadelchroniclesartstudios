import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

/** BlurText — words (or letters) fade in out of a blur, staggered, once in view. */
export default function BlurText({
  text = '',
  delay = 90,
  className = '',
  animateBy = 'words',
  direction = 'top',
  threshold = 0.1,
  stepDuration = 0.45,
  as: Tag = 'p',
  style,
}) {
  const parts = animateBy === 'words' ? text.split(' ') : text.split('');
  const [inView, setInView] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [threshold]);

  const from = {
    filter: 'blur(10px)',
    opacity: 0,
    y: direction === 'top' ? -28 : 28,
  };
  const mid = {
    filter: 'blur(4px)',
    opacity: 0.6,
    y: direction === 'top' ? 6 : -6,
  };
  const to = { filter: 'blur(0px)', opacity: 1, y: 0 };

  return (
    <Tag ref={ref} className={className} style={{ display: 'flex', flexWrap: 'wrap', ...style }}>
      {parts.map((part, i) => (
        <motion.span
          key={`${part}-${i}`}
          style={{ display: 'inline-block', willChange: 'transform, filter, opacity' }}
          initial={from}
          animate={inView ? [from, mid, to] : from}
          transition={{
            duration: stepDuration * 2,
            times: [0, 0.5, 1],
            delay: (i * delay) / 1000,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {part === ' ' ? '\u00A0' : part}
          {animateBy === 'words' && i < parts.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </Tag>
  );
}
