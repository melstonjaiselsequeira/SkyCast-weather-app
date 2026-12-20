import { useRef } from 'react';

export default function SpotlightCard({
  children,
  className = '',
  as: Tag = 'div',
  tilt = false,
  onClick,
  ...props
}) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);

    if (tilt) {
      const px = (x / rect.width - 0.5) * 2;
      const py = (y / rect.height - 0.5) * 2;
      el.style.setProperty('--rx', `${(-py * 3.5).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(px * 3.5).toFixed(2)}deg`);
    }
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el || !tilt) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <Tag
      ref={cardRef}
      className={`spotlight-card ${tilt ? 'tilt-enabled' : ''} ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      {...props}
    >
      <div className="spotlight-glow" aria-hidden="true" />
      <div className="spotlight-content">{children}</div>
    </Tag>
  );
}
