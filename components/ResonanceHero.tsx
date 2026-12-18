/**
 * Portada: esfera de cristal que desciende sobre oro líquido y genera ondas.
 * Video 3 veces más lento (cuadros interpolados) y con fundido en el corte del loop. Sin sonido.
 * Se presenta en un marco de arco, como una ventana.
 * Si la persona pidió reducir movimiento, se muestra solo la imagen fija.
 */
import React from 'react';
import { motion, useReducedMotion, useMotionValue, useSpring, useTransform } from 'framer-motion';

const POSTER = '/esfera-resonancia-poster.webp';

export const ResonanceHero: React.FC<{ className?: string }> = ({ className }) => {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 20 });
  const sy = useSpring(my, { stiffness: 40, damping: 20 });
  const tx = useTransform(sx, (v) => v * 12);
  const ty = useTransform(sy, (v) => v * 8);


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
    >
      <motion.div
        className="relative w-full overflow-hidden rounded-t-full ring-1 ring-tk-gold/40 shadow-[0_40px_90px_-40px_rgba(139,110,48,0.55)]"
        style={{ aspectRatio: '474 / 592', x: tx, y: ty }}
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {reduce ? (
          <img src={POSTER} alt="" className="absolute inset-0 w-full h-full object-cover select-none" draggable={false} />
        ) : (
          <video
            className="absolute inset-0 w-full h-full object-cover"
            poster={POSTER}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
            disablePictureInPicture
          >
            <source src="/esfera-resonancia.webm" type="video/webm" />
            <source src="/esfera-resonancia.mp4" type="video/mp4" />
          </video>
        )}
      </motion.div>
    </div>
  );
};
