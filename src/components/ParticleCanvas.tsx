'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { hasFinePointer, prefersReducedMotion } from '@/engine/env';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  accent: boolean;
}

/**
 * Interactive telemetry particle field synchronized with GSAP's single ticker clock.
 * Scales particle count to viewport area, pauses when hidden or off-screen,
 * restricts pointer interaction to fine pointers, and draws a static constellation
 * under prefers-reduced-motion.
 */
export function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = prefersReducedMotion();
    const finePointer = hasFinePointer();

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles: Particle[] = [];
    let isDark = document.documentElement.classList.contains('dark');
    let isVisible = !document.hidden;
    let isInViewport = true;
    let pointerActive = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let tickerAdded = false;

    const computeCount = (w: number, h: number) =>
      Math.min(64, Math.max(18, Math.round((w * h) / 25000)));

    const createParticles = (w: number, h: number): Particle[] => {
      const count = computeCount(w, h);
      return Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.32,
        radius: idx % 6 === 0 ? 1.8 : 1.1,
        accent: idx % 6 === 0,
      }));
    };

    const drawFrame = (stepScale: number) => {
      ctx.clearRect(0, 0, width, height);

      const linkDistance = width < 768 ? 90 : 126;
      const linkDistanceSq = linkDistance * linkDistance;
      const pointerRadiusSq = 150 * 150;

      // Keep pure crisp white light mode airy and subtle; obsidian dark mode luminous
      const nodeColor = isDark ? 'rgba(226, 232, 240, 0.42)' : 'rgba(13, 14, 18, 0.14)';
      const accentColor = isDark ? 'rgba(229, 193, 88, 0.72)' : 'rgba(154, 116, 9, 0.35)';
      const lineRgb = isDark ? '226, 232, 240' : '13, 14, 18';
      const accentRgb = isDark ? '229, 193, 88' : '154, 116, 9';

      if (!reduceMotion) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (finePointer && pointerActive) {
            const dx = p.x - pointerX;
            const dy = p.y - pointerY;
            const distSq = dx * dx + dy * dy;
            if (distSq > 4 && distSq < pointerRadiusSq) {
              const dist = Math.sqrt(distSq);
              const force = ((150 - dist) / 150) * 0.035 * stepScale;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.vx *= Math.pow(0.992, stepScale);
          p.vy *= Math.pow(0.992, stepScale);

          const speed = Math.hypot(p.vx, p.vy);
          if (speed < 0.12 && speed > 0) {
            p.vx *= 1.015;
            p.vy *= 1.015;
          } else if (speed > 0.95) {
            p.vx = (p.vx / speed) * 0.95;
            p.vy = (p.vy / speed) * 0.95;
          }

          p.x += p.vx * stepScale;
          p.y += p.vy * stepScale;

          if (p.x < 0) p.x += width;
          else if (p.x > width) p.x -= width;
          if (p.y < 0) p.y += height;
          else if (p.y > height) p.y -= height;
        }
      }

      ctx.lineWidth = 0.75;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < linkDistanceSq) {
            const alpha = (1 - Math.sqrt(distSq) / linkDistance) * (isDark ? 0.14 : 0.06);
            ctx.strokeStyle =
              a.accent || b.accent
                ? `rgba(${accentRgb}, ${alpha * 1.35})`
                : `rgba(${lineRgb}, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        if (finePointer && pointerActive && !reduceMotion) {
          const pdx = a.x - pointerX;
          const pdy = a.y - pointerY;
          const pDistSq = pdx * pdx + pdy * pdy;
          if (pDistSq < pointerRadiusSq) {
            const alpha = (1 - Math.sqrt(pDistSq) / 150) * (isDark ? 0.26 : 0.14);
            ctx.strokeStyle = `rgba(${accentRgb}, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointerX, pointerY);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.fillStyle = p.accent ? accentColor : nodeColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      if (!isVisible || !isInViewport) return;
      drawFrame(gsap.ticker.deltaRatio(60));
    };

    const syncTicker = () => {
      if (reduceMotion) return;
      const shouldRun = isVisible && isInViewport;
      if (shouldRun && !tickerAdded) {
        gsap.ticker.add(tick);
        tickerAdded = true;
      } else if (!shouldRun && tickerAdded) {
        gsap.ticker.remove(tick);
        tickerAdded = false;
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createParticles(width, height);
      drawFrame(1);
    };

    resize();
    syncTicker();

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains('dark');
      if (reduceMotion) drawFrame(1);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const io = new IntersectionObserver(
      (entries) => {
        isInViewport = entries.some((entry) => entry.isIntersecting);
        syncTicker();
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
      syncTicker();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    let resizeTimer: number | undefined;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 160);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive = true;
    };
    const onPointerLeave = () => {
      pointerActive = false;
    };

    if (finePointer && !reduceMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave);
    }

    return () => {
      if (tickerAdded) {
        gsap.ticker.remove(tick);
        tickerAdded = false;
      }
      window.clearTimeout(resizeTimer);
      themeObserver.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      if (finePointer && !reduceMotion) {
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}
