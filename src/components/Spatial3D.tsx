import React, { useRef, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface TiltCard3DProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
  onClick?: () => void;
}

/**
 * GPU-accelerated 3D tilt card using CSS custom properties so mouse movement
 * updates smoothly at 60fps with zero React re-renders.
 */
export const TiltCard3D: React.FC<TiltCard3DProps> = ({
  children,
  className = '',
  maxTilt = 4.5,
  glare = true,
  onClick,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * maxTilt * 2;
    const ry = (px - 0.5) * maxTilt * 2;
    ref.current.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    ref.current.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    ref.current.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    ref.current.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    ref.current.style.setProperty('--glare-opacity', glare ? '1' : '0');
  };

  const handleLeave = () => {
    if (!ref.current) return;
    ref.current.style.setProperty('--rx', '0deg');
    ref.current.style.setProperty('--ry', '0deg');
    ref.current.style.setProperty('--glare-opacity', '0');
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      className={`spatial-card relative ${className}`}
    >
      {glare && <span aria-hidden="true" className="spatial-glare pointer-events-none absolute inset-0 rounded-[inherit]" />}
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  strength?: number;
}

/**
 * Subtle magnetic button pull with tactile spring press feedback.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  strength = 0.16,
  ...rest
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setOffset({
      x: Math.max(-5, Math.min(5, dx * strength)),
      y: Math.max(-5, Math.min(5, dy * strength)),
    });
  };

  const handleLeave = () => setOffset({ x: 0, y: 0 });

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      animate={{ x: offset.x, y: offset.y }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24, mass: 0.5 }}
      className={className}
      {...(rest as React.ComponentProps<typeof motion.button>)}
    >
      {children}
    </motion.button>
  );
};

interface SpatialBackdropProps {
  route: string;
  themeMode: 'dark' | 'light';
}

/**
 * Ultra-lightweight compositor-only parallax depth backdrop with delicate
 * Islamic geometric SVG lattice and theme-synced atmospheric orbs.
 * Consumes minimal GPU/CPU on integrated Windows graphics.
 */
export const SpatialBackdrop: React.FC<SpatialBackdropProps> = ({ route, themeMode }) => {
  const layerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const isIslamicContext = route === 'islamic' || route === 'quran' || route === 'reciters' || route === 'adhkar' || route === 'duas';

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const onMove = (e: MouseEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 26;
      ty = (e.clientY / window.innerHeight - 0.5) * 20;
    };

    const tick = () => {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      if (layerRef.current) {
        layerRef.current.style.setProperty('--px', `${cx.toFixed(2)}px`);
        layerRef.current.style.setProperty('--py', `${cy.toFixed(2)}px`);
      }
      raf = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
      {/* Floating atmospheric depth orbs synced to active theme accent */}
      <div
        className="absolute -top-32 -left-24 h-[520px] w-[520px] rounded-full blur-[90px] transition-opacity duration-700"
        style={{
          background: 'var(--accent-primary)',
          opacity: themeMode === 'dark' ? (isIslamicContext ? 0.16 : 0.12) : 0.09,
          transform: 'translate3d(calc(var(--px, 0px) * -0.9), calc(var(--py, 0px) * -0.7), 0)',
        }}
      />
      <div
        className="absolute -right-28 -bottom-36 h-[560px] w-[560px] rounded-full blur-[110px] transition-opacity duration-700"
        style={{
          background: 'var(--accent-secondary)',
          opacity: themeMode === 'dark' ? (isIslamicContext ? 0.18 : 0.10) : 0.10,
          transform: 'translate3d(calc(var(--px, 0px) * 1.1), calc(var(--py, 0px) * 0.8), 0)',
        }}
      />

      {/* Delicate floating 8-point Islamic geometric lattice in Islamic sections */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: isIslamicContext ? (themeMode === 'dark' ? 0.09 : 0.06) : 0.025,
          transform: 'translate3d(calc(var(--px, 0px) * 0.35), calc(var(--py, 0px) * 0.25), 0)',
        }}
      >
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="redora-geo" width="120" height="120" patternUnits="userSpaceOnUse">
              <g fill="none" stroke="currentColor" strokeWidth="0.65" className="text-[#b48a3e] dark:text-[#d4af63]">
                <polygon points="60,12 73,47 108,60 73,73 60,108 47,73 12,60 47,47" />
                <rect x="34" y="34" width="52" height="52" transform="rotate(45 60 60)" />
                <circle cx="60" cy="60" r="14" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#redora-geo)" />
        </svg>
      </div>
    </div>
  );
};
