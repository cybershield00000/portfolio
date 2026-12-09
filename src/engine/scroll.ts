'use client';

import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);

export interface ScrollState {
  y: number;
  velocity: number;
  progress: number;
}

const state: ScrollState = { y: 0, velocity: 0, progress: 0 };
const listeners = new Set<(s: ScrollState) => void>();

let lenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;
let initialized = false;

function notify() {
  listeners.forEach((fn) => fn(state));
}

function handleNativeScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const currentY = window.scrollY;
  state.velocity = currentY - state.y;
  state.y = currentY;
  state.progress = max > 0 ? Math.min(1, Math.max(0, currentY / max)) : 0;
  notify();
}

/**
 * Initializes smooth scrolling synced to GSAP's single ticker clock.
 * Falls back to native scrolling automatically under prefers-reduced-motion.
 */
export function initScroll(): () => void {
  if (typeof window === 'undefined' || initialized) {
    return () => {};
  }
  initialized = true;

  if (prefersReducedMotion()) {
    window.addEventListener('scroll', handleNativeScroll, { passive: true });
    handleNativeScroll();
    return () => {
      window.removeEventListener('scroll', handleNativeScroll);
      initialized = false;
    };
  }

  lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.15,
    anchors: true,
  });

  lenis.on('scroll', (instance: Lenis) => {
    state.y = instance.scroll;
    state.velocity = instance.velocity;
    state.progress = instance.limit > 0 ? instance.scroll / instance.limit : 0;
    ScrollTrigger.update();
    notify();
  });

  tickerFn = (time: number) => {
    lenis?.raf(time * 1000);
  };

  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);

  return () => {
    if (tickerFn) {
      gsap.ticker.remove(tickerFn);
      tickerFn = null;
    }
    lenis?.destroy();
    lenis = null;
    initialized = false;
  };
}

export function onScroll(fn: (s: ScrollState) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function stopScroll(): void {
  lenis?.stop();
}

export function startScroll(): void {
  lenis?.start();
}

export function scrollToTarget(target: string | HTMLElement | number): void {
  if (typeof window === 'undefined') return;

  if (lenis && !prefersReducedMotion()) {
    lenis.scrollTo(target, {
      duration: 1.25,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    });
    return;
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target });
    return;
  }

  const el = typeof target === 'string' ? document.querySelector(target) : target;
  el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}
