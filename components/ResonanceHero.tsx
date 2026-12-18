/**
 * Portada: esfera de cristal dorado con un universo dentro, sobre anillos de resonancia.
 * La imagen es fija (ligera); encima van animaciones sutiles: brillo, destellos y ondas.
 */
import React from 'react';
import { motion, useReducedMotion, useMotionValue, useSpring, useTransform } from 'framer-motion';

// Coordenadas en % de la imagen (2000 x 1753)
const STARS = [
  { x: 47, y: 24.5, s: 1.3, d: 0 },
  { x: 58.3, y: 34.2, s: 1.1, d: 1.2 },
  { x: 38.5, y: 36, s: 0.9, d: 2.1 },
  { x: 50.3, y: 53.9, s: 0.7, d: 0.6 },
  { x: 30, y: 58.5, s: 0.6, d: 2.8 },
  { x: 41.5, y: 19.7, s: 0.5, d: 1.7 },
  { x: 20.8, y: 31.4, s: 0.55, d: 3.3 },
];

const Sparkle: React.FC<{ x: number; y: number; s: number; d: number }> = ({ x, y, s, d }) => (
  <motion.div
    className="absolute pointer-events-none mix-blend-screen"
    style={{ left: `${x}%`, top: `${y}%`, width: `${6 * s}%`, aspectRatio: '1', translateX: '-50%', translateY: '-50%' }}
    animate={{ opacity: [0.15, 1, 0.15], scale: [0.7, 1.15, 0.7], rotate: [0, 20, 0] }}
    transition={{ duration: 3.6, repeat: Infinity, delay: d, ease: 'easeInOut' }}
  >
    <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,250,230,0.95)_0%,rgba(255,215,130,0.5)_18%,transparent_55%)]" />
    <div className="absolute left-1/2 top-0 h-full w-[3%] -translate-x-1/2 bg-[linear-gradient(to_bottom,transparent,rgba(255,245,215,0.9),transparent)]" />
    <div className="absolute top-1/2 left-0 w-full h-[3%] -translate-y-1/2 bg-[linear-gradient(to_right,transparent,rgba(255,245,215,0.9),transparent)]" />
  </motion.div>
);

export const ResonanceHero: React.FC<{ className?: string }> = ({ className }) => {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 20 });
  const sy = useSpring(my, { stiffness: 40, damping: 20 });
  const tx = useTransform(sx, (v) => v * 14);
  const ty = useTransform(sy, (v) => v * 10);

  return (
    <div
      className={className}
      onMouseMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onMouseLeave={() => { mx.set(0); my.set(0); }}
      style={{
        WebkitMaskImage: 'radial-gradient(ellipse 50% 52% at 48% 46%, #000 62%, transparent 100%)',
        maskImage: 'radial-gradient(ellipse 50% 52% at 48% 46%, #000 62%, transparent 100%)',
      }}
    >
      <motion.div
        className="relative w-full"
        style={{ aspectRatio: '2000 / 1753', x: tx, y: ty }}
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <picture>
          <source type="image/webp" srcSet="/esfera-resonancia-1000.webp 1000w, /esfera-resonancia-1800.webp 1800w" sizes="(min-width: 1024px) 62vw, 100vw" />
          <img src="/esfera-resonancia.jpg" alt="" fetchPriority="high" className="absolute inset-0 w-full h-full object-cover select-none" draggable={false} />
        </picture>

        {!reduce && (
          <>
            {/* respiración de la luz dentro de la esfera */}
            <motion.div
              className="absolute pointer-events-none mix-blend-screen rounded-full"
              style={{ left: '14%', top: '9%', width: '52%', aspectRatio: '1', background: 'radial-gradient(circle at 48% 45%, rgba(255,226,150,0.55), rgba(255,210,120,0.15) 45%, transparent 70%)' }}
              animate={{ opacity: [0.2, 0.75, 0.2] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* ondas de resonancia sobre los anillos */}
            <svg viewBox="0 0 2000 1753" className="absolute inset-0 w-full h-full pointer-events-none">
              {[0, 1, 2].map((k) => (
                <motion.ellipse
                  key={k}
                  cx={760}
                  cy={1370}
                  fill="none"
                  stroke="#E8C36A"
                  strokeWidth={5}
                  initial={{ rx: 300, ry: 100, opacity: 0 }}
                  animate={{ rx: [300, 1300], ry: [100, 440], opacity: [0, 0.8, 0] }}
                  transition={{ duration: 7, repeat: Infinity, delay: k * 2.33, ease: 'easeOut' }}
                />
              ))}
            </svg>
            {STARS.map((s, i) => <Sparkle key={i} {...s} />)}
          </>
        )}
      </motion.div>
    </div>
  );
};
