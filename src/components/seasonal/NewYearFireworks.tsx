import React, { useCallback, useEffect, useRef, useState } from 'react';

const SEASON_START = new Date('2026-12-20T00:00:00').getTime();
const SEASON_END = new Date('2027-01-11T00:00:00').getTime();
const FIREWORKS_EVENT = 'zinger:newyear-fireworks';

export function isNewYearSeason(now = Date.now()): boolean {
  return now >= SEASON_START && now < SEASON_END;
}

export function triggerNewYearFireworks(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(FIREWORKS_EVENT));
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  gravity: number;
}

const FIREWORK_COLORS = ['#FFD000', '#FFF4B8', '#FFFFFF', '#FFB800', '#FF9100'];

export const NewYearFireworks: React.FC = () => {
  const [isCelebrating, setIsCelebrating] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const burstTimersRef = useRef<number[]>([]);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    burstTimersRef.current.forEach((id) => window.clearTimeout(id));
    burstTimersRef.current = [];
    particlesRef.current = [];
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setIsCelebrating(false);
  }, []);

  const spawnBurst = useCallback((cx: number, cy: number, count = 48) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 2.2 + Math.random() * 5.2;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.1,
        alpha: 1,
        decay: 0.012 + Math.random() * 0.012,
        size: 2 + Math.random() * 2.8,
        color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
        gravity: 0.08 + Math.random() * 0.04,
      });
    }
  }, []);

  const launchFireworks = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    setIsCelebrating(true);

    burstTimersRef.current.forEach((id) => window.clearTimeout(id));
    burstTimersRef.current = [];

    spawnBurst(w * 0.5, h * 0.34, 60);
    burstTimersRef.current.push(
      window.setTimeout(() => spawnBurst(w * 0.25, h * 0.28, 44), 260),
      window.setTimeout(() => spawnBurst(w * 0.75, h * 0.3, 44), 520),
      window.setTimeout(() => spawnBurst(w * 0.42, h * 0.22, 38), 820),
      window.setTimeout(() => spawnBurst(w * 0.62, h * 0.4, 38), 1080),
      window.setTimeout(() => {
        burstTimersRef.current = [];
      }, 1250)
    );

    if (rafRef.current !== null) return;

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      const next: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.alpha -= p.decay;
        if (p.alpha > 0.02) {
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          next.push(p);
        }
      }
      ctx.globalAlpha = 1;
      particlesRef.current = next;

      if (next.length > 0 || burstTimersRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setIsCelebrating(false);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [spawnBurst]);

  useEffect(() => {
    const handleTrigger = () => launchFireworks();
    window.addEventListener(FIREWORKS_EVENT, handleTrigger);
    return () => {
      window.removeEventListener(FIREWORKS_EVENT, handleTrigger);
      stopAnimation();
    };
  }, [launchFireworks, stopAnimation]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 z-[60] w-screen h-screen pointer-events-none transition-opacity duration-300 ${
        isCelebrating ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
};
