import { useRef } from 'react';
import './SpotlightCard.scss';

/**
 * 21st.dev cursor-tracking radial spotlight card.
 * Updates `--mouse-x` and `--mouse-y` directly on the DOM node for 60fps hover glow.
 */
export function SpotlightCard({
  as: Component = 'div',
  className = '',
  children,
  onPointerMove,
  ...props
}) {
  const cardRef = useRef(null);

  const handlePointerMove = (event) => {
    const el = cardRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      el.style.setProperty('--mouse-x', `${x}px`);
      el.style.setProperty('--mouse-y', `${y}px`);
    }

    if (onPointerMove) {
      onPointerMove(event);
    }
  };

  return (
    <Component
      ref={cardRef}
      className={`spotlight-card ${className}`.trim()}
      onPointerMove={handlePointerMove}
      {...props}
    >
      {children}
    </Component>
  );
}

export default SpotlightCard;
