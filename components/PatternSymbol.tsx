/**
 * Símbolo TIKUNN construido como líneas sueltas.
 * Cada línea parte "desordenada" y vuelve a su lugar: el patrón se corrige (Tikún).
 */
import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

type P = [number, number];
type Seg = [P, P];

const R = 100;
const pt = (deg: number, r: number): P => {
  const a = (deg * Math.PI) / 180;
  return [+(Math.cos(a) * r).toFixed(2), +(Math.sin(a) * r).toFixed(2)];
};

// Hexágono con punta arriba: -90 arriba, -30 sup-der, 30 inf-der, 90 abajo, 150 inf-izq, 210 sup-izq
const ANG = [-90, -30, 30, 90, 150, 210];
const O = ANG.map((a) => pt(a, R));
const I = ANG.map((a) => pt(a, R * 0.5));
const PT = pt(-90, R * 0.6);
const PB = pt(90, R * 0.6);

const SEGMENTS: Seg[] = [
  // hexágono exterior
  ...O.map((p, i) => [p, O[(i + 1) % 6]] as Seg),
  // estrella (dos triángulos)
  [O[0], O[2]], [O[2], O[4]], [O[4], O[0]],
  [O[1], O[3]], [O[3], O[5]], [O[5], O[1]],
  // hexágono interior
  ...I.map((p, i) => [p, I[(i + 1) % 6]] as Seg),
  // radios
  [O[0], PT], [PT, I[0]], [O[3], PB], [PB, I[3]],
  [O[1], I[1]], [O[2], I[2]], [O[4], I[4]], [O[5], I[5]],
  // hombros
  [O[5], PT], [PT, O[1]], [O[4], PB], [PB, O[2]],
];

// pseudo-aleatorio determinista
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const disorder = (i: number) => ({
  x: (rand(i) - 0.5) * 160,
  y: (rand(i + 50) - 0.5) * 160,
  rotate: (rand(i + 100) - 0.5) * 140,
});

/** Símbolo animado del hero: las líneas se reordenan al cargar. */
export const AnimatedSymbol: React.FC<{ className?: string }> = ({ className }) => {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="-130 -130 260 260" className={className} aria-hidden="true">
      {/* ondas de fondo */}
      {[0, 1, 2].map((k) => (
        <motion.circle
          key={k}
          cx={0}
          cy={0}
          r={70}
          fill="none"
          stroke="#C5A059"
          strokeWidth={0.4}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={reduce ? { opacity: 0.25, scale: 1 + k * 0.25 } : { scale: [0.6, 1.8], opacity: [0, 0.35, 0] }}
          transition={reduce ? { duration: 0 } : { duration: 7, repeat: Infinity, delay: 2.4 + k * 2.3, ease: 'easeOut' }}
        />
      ))}
      <motion.g
        animate={reduce ? undefined : { scale: [1, 1.025, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
      >
        {SEGMENTS.map(([a, b], i) => {
          const d = disorder(i);
          return (
            <motion.line
              key={i}
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              stroke="#C5A059"
              strokeWidth={2.2}
              strokeLinecap="round"
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              initial={reduce ? false : { ...d, opacity: 0 }}
              animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
              transition={{ duration: 2.2, delay: 0.3 + rand(i + 200) * 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          );
        })}
      </motion.g>
    </svg>
  );
};

/** Versión estática del símbolo con un grado de desorden (1 = caos, 0 = orden). */
export const PatternGlyph: React.FC<{ chaos: number; className?: string }> = ({ chaos, className }) => (
  <svg viewBox="-130 -130 260 260" className={className} aria-hidden="true">
    {SEGMENTS.map(([a, b], i) => {
      const d = disorder(i);
      const cx = (a[0] + b[0]) / 2;
      const cy = (a[1] + b[1]) / 2;
      return (
        <line
          key={i}
          x1={a[0]}
          y1={a[1]}
          x2={b[0]}
          y2={b[1]}
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.55 + 0.45 * (1 - chaos)}
          transform={`translate(${d.x * chaos} ${d.y * chaos}) rotate(${d.rotate * chaos} ${cx} ${cy})`}
        />
      );
    })}
  </svg>
);

/** Esfera dorada flotando sobre ondas de resonancia (portada). */
export const ResonanceSphere: React.FC<{ className?: string }> = ({ className }) => {
  const reduce = useReducedMotion();
  const CX = 250;
  const PLANE = 340;
  const STATIC = [70, 110, 150, 190, 230];
  return (
    <svg viewBox="0 0 500 500" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="tk-sphere" cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#FBF3DC" />
          <stop offset="22%" stopColor="#E6C985" />
          <stop offset="60%" stopColor="#C5A059" />
          <stop offset="100%" stopColor="#7A5C24" />
        </radialGradient>
        <radialGradient id="tk-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C5A059" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#C5A059" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tk-shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8B6E30" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#8B6E30" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tk-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
          <stop offset="40%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* ondas fijas */}
      {STATIC.map((rx, k) => (
        <ellipse key={rx} cx={CX} cy={PLANE} rx={rx} ry={rx * 0.3} fill="none" stroke="#A8A29E" strokeWidth={1} opacity={0.55 - k * 0.09} />
      ))}

      {/* ondas que se expanden */}
      {!reduce &&
        [0, 1, 2, 3].map((k) => (
          <motion.ellipse
            key={k}
            cx={CX}
            cy={PLANE}
            fill="none"
            stroke="#C5A059"
            strokeWidth={1.4}
            initial={{ rx: 40, ry: 12, opacity: 0 }}
            animate={{ rx: [40, 250], ry: [12, 75], opacity: [0, 0.9, 0] }}
            transition={{ duration: 8, repeat: Infinity, delay: k * 2, ease: 'easeOut' }}
          />
        ))}

      {/* sombra en el plano */}
      <motion.ellipse
        cx={CX}
        cy={PLANE}
        rx={70}
        ry={18}
        fill="url(#tk-shadow)"
        animate={reduce ? undefined : { rx: [70, 56, 70], opacity: [1, 0.6, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* esfera */}
      <motion.g animate={reduce ? undefined : { y: [0, -18, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
        <circle cx={CX} cy={215} r={130} fill="url(#tk-glow)" />
        <circle cx={CX} cy={215} r={72} fill="url(#tk-sphere)" />
        <ellipse cx={CX - 20} cy={188} rx={34} ry={20} fill="url(#tk-rim)" transform={`rotate(-30 ${CX - 20} 188)`} />
      </motion.g>
    </svg>
  );
};
