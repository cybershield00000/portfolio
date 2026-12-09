'use client';

import { gsap } from 'gsap';
import { hasFinePointer, prefersReducedMotion } from './env';

/**
 * Attaches subtle GSAP quickTo magnetic pull to `[data-magnetic]` elements
 * strictly on fine-pointer hover-capable devices without reduced motion.
 */
export function initMagneticTargets(root: ParentNode = document): () => void {
  if (typeof window === 'undefined' || !hasFinePointer() || prefersReducedMotion()) {
    return () => {};
  }

  const cleanups: (() => void)[] = [];
  const targets = root.querySelectorAll<HTMLElement>('[data-magnetic]');

  targets.forEach((el) => {
    const rawStrength = Number.parseFloat(el.dataset.magnetic || '0.28');
    const strength = Number.isFinite(rawStrength) ? rawStrength : 0.28;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      xTo(dx * strength);
      yTo(dy * strength);
    };

    const onReset = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerleave', onReset);
    el.addEventListener('blur', onReset);

    cleanups.push(() => {
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onReset);
      el.removeEventListener('blur', onReset);
      gsap.set(el, { clearProps: 'x,y' });
    });
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
