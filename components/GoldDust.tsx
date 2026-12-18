/**
 * Estela de polvo de oro que sigue al cursor (o al dedo) dentro de la portada.
 * Canvas ligero, sin librerías. Se desactiva con "reducir movimiento".
 */
import React, { useEffect, useRef } from 'react';

type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; tw: number };

export const GoldDust: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const parts: P[] = [];
    let raf = 0;
    let last = { x: -1, y: -1 };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = r.width * dpr;
      canvas.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const spawn = (x: number, y: number, n: number, burst = false) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = burst ? 0.6 + Math.random() * 1.8 : Math.random() * 0.35;
        const max = 50 + Math.random() * 50;
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (burst ? 0 : 0.15), life: max, max, r: 0.6 + Math.random() * 1.6, tw: Math.random() * 6 });
      }
      if (parts.length > 400) parts.splice(0, parts.length - 400);
    };

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, inside: e.clientY >= r.top && e.clientY <= r.bottom };
    };
    const move = (e: PointerEvent) => {
      const p = local(e);
      if (!p.inside) return;
      const d = last.x < 0 ? 0 : Math.hypot(p.x - last.x, p.y - last.y);
      spawn(p.x, p.y, Math.min(6, 1 + Math.floor(d / 8)));
      last = p;
    };
    const down = (e: PointerEvent) => {
      const p = local(e);
      if (p.inside) spawn(p.x, p.y, 40, true);
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });

    const tick = () => {
      const w = canvas.width / dpr, h = canvas.height / dpr;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy; p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.01;
        p.life -= 1;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        const t = p.life / p.max;
        const tw = 0.6 + 0.4 * Math.sin(p.tw + p.life * 0.3);
        const a = t * tw;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, `rgba(255,236,180,${a})`);
        g.addColorStop(0.35, `rgba(214,170,80,${a * 0.6})`);
        g.addColorStop(1, 'rgba(197,160,89,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none z-[5]" aria-hidden="true" />;
};
