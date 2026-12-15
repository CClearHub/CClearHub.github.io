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
  { baseX: 0.25, baseY: 0.28, ampX: 0.2, ampY: 0.15, freqX: 0.45, freqY: 0.32, phase: 0.0, radius: 0.62, alpha: 0.2 },
  { baseX: 0.76, baseY: 0.42, ampX: 0.18, ampY: 0.18, freqX: 0.34, freqY: 0.48, phase: 1.7, radius: 0.65, alpha: 0.17 },
  { baseX: 0.48, baseY: 0.74, ampX: 0.22, ampY: 0.14, freqX: 0.31, freqY: 0.39, phase: 3.1, radius: 0.68, alpha: 0.16 },
  { baseX: 0.58, baseY: 0.16, ampX: 0.16, ampY: 0.16, freqX: 0.52, freqY: 0.3, phase: 4.4, radius: 0.52, alpha: 0.14 },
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

      const speed = motionQuery.matches ? 0 : 0.001;
      const t = (now - startTime) * speed;
      const isNarrow = width <= 768;
      const baseDim = isNarrow ? Math.max(width * 1.15, height * 0.68) : Math.max(width, height);
      const motionScale = isNarrow ? 0.7 : 1.0;

      // 1. Soft drifting ambient glow blobs (fade to transparent well before edges)
      for (const blob of LIGHT_BLOBS) {
        const cx = (blob.baseX + Math.sin(t * blob.freqX + blob.phase) * blob.ampX * motionScale) * width;
        const cy = (blob.baseY + Math.cos(t * blob.freqY + blob.phase * 1.3) * blob.ampY * motionScale) * height;
        const r = baseDim * blob.radius;

        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, `rgba(235, 240, 248, ${blob.alpha})`);
        g.addColorStop(0.35, `rgba(195, 204, 218, ${(blob.alpha * 0.45).toFixed(4)})`);
        g.addColorStop(0.68, 'rgba(120, 130, 145, 0.015)');
        g.addColorStop(1, 'rgba(5, 6, 8, 0)');

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Flowing elliptical silk waves (smooth radial gradients, zero polygonal segments or banding)
      const waveConfigs = [
        { cx: 0.3, cy: 0.25, rx: 0.72, ry: 0.22, angle: -0.35, speed: 0.55, alpha: 0.16 },
        { cx: 0.7, cy: 0.5, rx: 0.8, ry: 0.24, angle: 0.42, speed: -0.45, alpha: 0.15 },
        { cx: 0.45, cy: 0.78, rx: 0.76, ry: 0.22, angle: -0.25, speed: 0.38, alpha: 0.14 },
      ];

      for (let i = 0; i < waveConfigs.length; i++) {
        const w = waveConfigs[i];
        const x = (w.cx + Math.sin(t * w.speed + i * 2.1) * 0.22 * motionScale) * width;
        const y = (w.cy + Math.cos(t * w.speed * 0.8 + i * 1.4) * 0.16 * motionScale) * height;
        const ang = w.angle + Math.sin(t * 0.25 + i) * 0.18;
        const rx = baseDim * w.rx;
        const ry = baseDim * w.ry;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.scale(1, ry / rx);

        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, `rgba(235, 240, 248, ${w.alpha})`);
        g.addColorStop(0.38, `rgba(205, 214, 228, ${(w.alpha * 0.48).toFixed(4)})`);
        g.addColorStop(0.7, 'rgba(130, 140, 155, 0.015)');
        g.addColorStop(1, 'rgba(5, 6, 8, 0)');

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Subtle desktop cursor spotlight
      if (pointerFine && pointer.strength > 0.005) {
        const px = pointer.x * width;
        const py = pointer.y * height;
        const pr = baseDim * 0.36;
        const pg = ctx.createRadialGradient(px, py, 0, px, py, pr);
        pg.addColorStop(0, `rgba(240, 244, 250, ${(0.14 * pointer.strength).toFixed(4)})`);
        pg.addColorStop(0.5, `rgba(190, 200, 214, ${(0.045 * pointer.strength).toFixed(4)})`);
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
