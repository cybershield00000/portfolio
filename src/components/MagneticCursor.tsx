'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useLocale } from 'next-intl';
import { hasFinePointer, prefersReducedMotion } from '@/engine/env';
import { initMagneticTargets } from '@/engine/magnetic';

/**
 * Subtle pointer follower ring & magnetic button driver.
 * Strictly enabled only on `(hover: hover) and (pointer: fine)` devices
 * with reduced motion disabled, and never hides the native cursor.
 */
export function MagneticCursor() {
  const locale = useLocale();
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const syncCapability = () => {
      setEnabled(hasFinePointer() && !prefersReducedMotion());
    };

    syncCapability();
    const pointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    pointerMq.addEventListener('change', syncCapability);
    motionMq.addEventListener('change', syncCapability);

    return () => {
      pointerMq.removeEventListener('change', syncCapability);
      motionMq.removeEventListener('change', syncCapability);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const cleanupMagnetic = initMagneticTargets(document);
    const ring = ringRef.current;
    const labelEl = labelRef.current;
    if (!ring || !labelEl) {
      return cleanupMagnetic;
    }

    gsap.set(ring, { xPercent: -50, yPercent: -50, autoAlpha: 0, scale: 0.7 });

    const xTo = gsap.quickTo(ring, 'x', { duration: 0.34, ease: 'power3.out' });
    const yTo = gsap.quickTo(ring, 'y', { duration: 0.34, ease: 'power3.out' });

    let visible = false;
    let currentLabel = '';
    let activeInteractive = false;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;

      xTo(e.clientX);
      yTo(e.clientY);

      if (!visible) {
        visible = true;
        gsap.to(ring, { autoAlpha: 1, scale: 1, duration: 0.2, ease: 'power3.out' });
      }

      const el = e.target as HTMLElement | null;
      const cursorHost = el?.closest<HTMLElement>('[data-cursor]');
      const interactive = Boolean(
        el?.closest('a, button, [role="button"], [data-magnetic]'),
      );

      const nextLabel = cursorHost?.dataset.cursor || '';
      if (nextLabel !== currentLabel) {
        currentLabel = nextLabel;
        labelEl.textContent = nextLabel;
        if (nextLabel) {
          ring.dataset.mode = 'label';
          gsap.to(ring, { scale: 1, duration: 0.22, ease: 'power3.out' });
        } else {
          delete ring.dataset.mode;
          gsap.to(ring, {
            scale: interactive ? 1.55 : 1,
            duration: 0.22,
            ease: 'power3.out',
          });
        }
      } else if (interactive !== activeInteractive && !currentLabel) {
        activeInteractive = interactive;
        gsap.to(ring, {
          scale: interactive ? 1.55 : 1,
          duration: 0.2,
          ease: 'power3.out',
        });
      }
      activeInteractive = interactive;
    };

    const onLeave = () => {
      visible = false;
      currentLabel = '';
      labelEl.textContent = '';
      delete ring.dataset.mode;
      gsap.to(ring, { autoAlpha: 0, scale: 0.7, duration: 0.18, ease: 'power3.out' });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      cleanupMagnetic();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled, locale]);

  if (!enabled) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9998] flex h-8 w-8 items-center justify-center rounded-full border border-signal/70 bg-signal/10 transition-[width,height,background-color,border-color] duration-200 will-change-transform data-[mode=label]:h-auto data-[mode=label]:w-auto data-[mode=label]:border-signal data-[mode=label]:bg-primary data-[mode=label]:px-3 data-[mode=label]:py-1 data-[mode=label]:shadow-lg"
    >
      <span
        ref={labelRef}
        className="font-mono text-[10px] font-semibold uppercase tracking-wider text-primary-foreground select-none"
      />
    </div>
  );
}
