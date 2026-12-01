import { useRef } from 'react';
import './SpotlightCard.css';

/** SpotlightCard — a soft gold spotlight follows the pointer across the card. */
export default function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(201, 162, 77, 0.28)',
  ...rest
}) {
  const ref = useRef(null);

  const handleMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    ref.current.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      className={`spotlight-card ${className}`.trim()}
      style={{ '--spot': spotlightColor }}
      {...rest}
    >
      {children}
    </div>
  );
}
