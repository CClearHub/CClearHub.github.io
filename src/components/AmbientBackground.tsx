import { useEffect, useRef } from 'react';

interface LightBlob {
  baseX: number;
  baseY: number;
  ampX: number;
  ampY: number;
  freqX: number;
  freqY: number;
  phase: number;
  radius: number;
  alpha: number;
}

const LIGHT_BLOBS: LightBlob[] = [
  { baseX: 0.28, baseY: 0.24, ampX: 0.16, ampY: 0.12, freqX: 0.42, freqY: 0.31, phase: 0.0, radius: 0.58, alpha: 0.11 },
  { baseX: 0.74, baseY: 0.38, ampX: 0.14, ampY: 0.16, freqX: 0.33, freqY: 0.45, phase: 1.7, radius: 0.62, alpha: 0.09 },
  { baseX: 0.45, baseY: 0.72, ampX: 0.18, ampY: 0.12, freqX: 0.28, freqY: 0.37, phase: 3.1, radius: 0.65, alpha: 0.085 },
  { baseX: 0.62, baseY: 0.18, ampX: 0.12, ampY: 0.14, freqX: 0.51, freqY: 0.29, phase: 4.4, radius: 0.48, alpha: 0.07 },
];

export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerFine = window.matchMedia('(pointer: fine)').matches;

    const pointer = {
      targetX: 0.5,
      targetY: 0.5,
      x: 0.5,
      y: 0.5,
      active: false,
      strength: 0,
    };

    let rafId = 0;
    let disposed = false;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let lastW = 0;
    let lastH = 0;
    const startTime = performance.now();

    const resize = (force = false) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isMobile = !pointerFine || w <= 768;
      // Ignore mobile address bar show/hide height changes during scroll
      if (!force && w === lastW && (isMobile || Math.abs(h - lastH) < 160)) {
        return;
      }
      lastW = w;
      lastH = h;
      width = w;
      height = h;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize(true);

    const drawFrame = (now: number) => {
      if (pointerFine) {
        pointer.x += (pointer.targetX - pointer.x) * 0.055;
        pointer.y += (pointer.targetY - pointer.y) * 0.055;
        const targetStrength = pointer.active ? 1 : 0;
        pointer.strength += (targetStrength - pointer.strength) * 0.06;
      }

      ctx.fillStyle = '#050608';
      ctx.fillRect(0, 0, width, height);

      const speed = motionQuery.matches ? 0 : 0.00045;
      const t = (now - startTime) * speed;
      const isNarrow = width <= 768;
      // Scale blob radii relative to viewport so soft gradients fade well before edges
      const baseDim = isNarrow ? Math.max(width * 1.15, height * 0.68) : Math.max(width, height);
      const motionScale = isNarrow ? 0.65 : 1.0;

      for (const blob of LIGHT_BLOBS) {
        const cx = (blob.baseX + Math.sin(t * blob.freqX + blob.phase) * blob.ampX * motionScale) * width;
        const cy = (blob.baseY + Math.cos(t * blob.freqY + blob.phase * 1.3) * blob.ampY * motionScale) * height;
        const r = baseDim * blob.radius;

        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, `rgba(235, 240, 248, ${blob.alpha})`);
        g.addColorStop(0.35, `rgba(195, 204, 218, ${(blob.alpha * 0.45).toFixed(4)})`);
        g.addColorStop(0.68, 'rgba(120, 130, 145, 0.012)');
        g.addColorStop(1, 'rgba(5, 6, 8, 0)');

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (pointerFine && pointer.strength > 0.005) {
        const px = pointer.x * width;
        const py = pointer.y * height;
        const pr = baseDim * 0.34;
        const pg = ctx.createRadialGradient(px, py, 0, px, py, pr);
        pg.addColorStop(0, `rgba(240, 244, 250, ${(0.09 * pointer.strength).toFixed(4)})`);
        pg.addColorStop(0.5, `rgba(190, 200, 214, ${(0.03 * pointer.strength).toFixed(4)})`);
        pg.addColorStop(1, 'rgba(5, 6, 8, 0)');

        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      if (disposed || document.hidden || motionQuery.matches) {
        rafId = 0;
        return;
      }
      drawFrame(now);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (disposed) return;
      if (motionQuery.matches) {
        drawFrame(startTime);
        return;
      }
      if (!document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const onMotionChange = () => {
      stopLoop();
      startLoop();
    };

    const onResize = () => {
      resize(false);
      if (motionQuery.matches) {
        drawFrame(startTime);
      }
    };

    const onPointerMove = (e: MouseEvent) => {
      pointer.targetX = e.clientX / Math.max(window.innerWidth, 1);
      pointer.targetY = e.clientY / Math.max(window.innerHeight, 1);
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery.addEventListener('change', onMotionChange);

    if (pointerFine) {
      window.addEventListener('mousemove', onPointerMove, { passive: true });
      document.addEventListener('mouseleave', onPointerLeave);
    }

    startLoop();

    return () => {
      disposed = true;
      stopLoop();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener('change', onMotionChange);
      if (pointerFine) {
        window.removeEventListener('mousemove', onPointerMove);
        document.removeEventListener('mouseleave', onPointerLeave);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 -z-10 h-[100lvh] w-full pointer-events-none"
    />
  );
}
