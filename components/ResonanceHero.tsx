/**
 * Portada: esfera de oro pulido que refleja el cosmos, sobre anillos de resonancia.
 * La imagen es fija (ligera); encima van animaciones sutiles: brillo, destellos y ondas.
 */
import React, { useRef } from 'react';
import { motion, useReducedMotion, useMotionValue, useSpring, useTransform, useAnimationFrame } from 'framer-motion';

/* Geometría de los anillos de la imagen (ajustada sobre el dibujo, coordenadas 2000 x 1753).
   Cada anillo más grande baja y se abre un poco por la perspectiva, y todos están girados 3.5°. */
const ring = (rx: number) => {
  const D = rx - 475;
  return { rx, ry: 172 + D * 0.36, cx: 757 + D * 0.1, cy: 1376 + D * 0.12 };
};
const TILT = 3.5;
const RINGS = [475, 657, 910];

/** Onda que nace en el anillo interior y se expande siguiendo la perspectiva. */
const Ripple: React.FC<{ offset: number; period: number }> = ({ offset, period }) => {
  const ref = useRef<SVGGElement>(null);
  useAnimationFrame((t) => {
    const el = ref.current;
    if (!el) return;
    const p = (((t / 1000 + offset) % period) + period) % period / period; // 0..1
    const e = 1 - Math.pow(1 - p, 2.2); // desacelera al abrirse
    const g = ring(475 + e * 900);
    const w = 9 - 6 * e;
    el.querySelectorAll('ellipse').forEach((c, i) => {
      c.setAttribute('cx', String(g.cx));
      c.setAttribute('cy', String(g.cy));
      c.setAttribute('rx', String(g.rx));
      c.setAttribute('ry', String(g.ry));
      c.setAttribute('stroke-width', String(i === 0 ? w * 4 : w));
    });
    el.setAttribute('transform', `rotate(${TILT} ${g.cx} ${g.cy})`);
    el.setAttribute('opacity', String(Math.pow(Math.sin(Math.PI * Math.min(p * 1.15, 1)), 1.4) * 0.85));
  });
  return (
    <g ref={ref as any} opacity={0}>
      <ellipse data-r fill="none" stroke="#F2C65E" filter="url(#tk-glow)" />
      <ellipse data-r fill="none" stroke="url(#tk-ripple)" />
    </g>
  );
};


// Coordenadas en % de la imagen (2000 x 1753)
const STARS = [
  { x: 58.6, y: 34.1, s: 1.4, d: 0 },   // destello principal en la esfera
  { x: 36.8, y: 75.6, s: 1.0, d: 1.4 }, // galaxia del anillo interior
  { x: 37.2, y: 59.1, s: 0.7, d: 2.3 }, // galaxia reflejada en la esfera
  { x: 16.3, y: 36, s: 0.45, d: 0.8 },
  { x: 22.2, y: 41.5, s: 0.4, d: 3.1 },
  { x: 47, y: 13.5, s: 0.4, d: 1.9 },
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
              style={{ left: '14%', top: '9%', width: '52%', aspectRatio: '1', background: 'radial-gradient(circle at 48% 45%, rgba(255,226,150,0.35), rgba(255,210,120,0.1) 45%, transparent 70%)' }}
              animate={{ opacity: [0.2, 0.75, 0.2] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* ondas y reflejos que recorren los anillos */}
            <svg viewBox="0 0 2000 1753" className="absolute inset-0 w-full h-full pointer-events-none">
              <defs>
                <linearGradient id="tk-ripple" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#9C7024" />
                  <stop offset="50%" stopColor="#E3B85C" />
                  <stop offset="100%" stopColor="#9C7024" />
                </linearGradient>
                <filter id="tk-glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="8" />
                </filter>
                {/* la esfera tapa las ondas que pasan detrás */}
                <mask id="tk-behind">
                  <rect width="2000" height="1753" fill="white" />
                  <ellipse cx="792" cy="641" rx="522" ry="496" fill="black" />
                </mask>
              </defs>
              <g mask="url(#tk-behind)">
              {[0, 2.6, 5.2].map((o) => <Ripple key={o} offset={o} period={7.8} />)}
              {RINGS.map((rx, i) => {
                const g = ring(rx);
                return (
                  <g key={rx} transform={`rotate(${TILT} ${g.cx} ${g.cy})`}>
                    <motion.ellipse
                      cx={g.cx} cy={g.cy} rx={g.rx} ry={g.ry}
                      fill="none" stroke="#F5C860" strokeWidth={30} strokeLinecap="round" opacity={0.9}
                      pathLength={1} strokeDasharray="0.09 0.91" filter="url(#tk-glow)"
                      animate={{ strokeDashoffset: i % 2 ? [0, 1] : [1, 0] }}
                      transition={{ duration: 9 + i * 3, repeat: Infinity, ease: 'linear' }}
                    />
                    <motion.ellipse
                      cx={g.cx} cy={g.cy} rx={g.rx} ry={g.ry}
                      fill="none" stroke="#FFFDF4" strokeWidth={7} strokeLinecap="round"
                      pathLength={1} strokeDasharray="0.05 0.95"
                      animate={{ strokeDashoffset: i % 2 ? [0.02, 1.02] : [1.02, 0.02] }}
                      transition={{ duration: 9 + i * 3, repeat: Infinity, ease: 'linear' }}
                    />
                  </g>
                );
              })}
              </g>
            </svg>
            {STARS.map((s, i) => <Sparkle key={i} {...s} />)}
          </>
        )}
      </motion.div>
    </div>
  );
};
