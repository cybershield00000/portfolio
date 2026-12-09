'use client';

import { useRef } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { ArrowDown, Download, Mail } from 'lucide-react';
import {
  FaFacebookF,
  FaGithub,
  FaInstagram,
  FaTelegramPlane,
  FaWhatsapp,
} from 'react-icons/fa';
import { ease, hasFinePointer } from '@/engine/env';
import { scrollToTarget } from '@/engine/scroll';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export function HeroSection() {
  const t = useTranslations('hero');
  const locale = useLocale();
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const outerTrackRef = useRef<HTMLDivElement>(null);
  const coreSealRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          reduceMotion: '(prefers-reduced-motion: reduce)',
          allowMotion: '(prefers-reduced-motion: no-preference)',
        },
        (context) => {
          const { reduceMotion } = context.conditions as {
            reduceMotion: boolean;
            allowMotion: boolean;
          };

          if (reduceMotion) {
            gsap.set('[data-hero-item]', { clearProps: 'all', autoAlpha: 1 });
            return;
          }

          const titleEl = titleRef.current;
          const introTl = gsap.timeline({ defaults: { ease: ease.out } });

          if (titleEl) {
            // Use lines,words (never chars) so Arabic ligatures stay intact in RTL
            const split = SplitText.create(titleEl, {
              type: 'lines,words',
              mask: 'lines',
              linesClass: 'split-line',
              autoSplit: true,
              onSplit(self) {
                return gsap.from(self.words, {
                  yPercent: 112,
                  duration: 0.95,
                  stagger: 0.06,
                  ease: ease.out,
                });
              },
            });
            void split;
          }

          introTl.from(
            '[data-hero-item]',
            {
              y: 22,
              autoAlpha: 0,
              duration: 0.72,
              stagger: 0.06,
              clearProps: 'transform,opacity,visibility',
            },
            0.12,
          );

          // Foreground portrait + Nano Banana Cyber-Core medallion react directly to scroll
          if (portraitWrapRef.current) {
            gsap.to(portraitWrapRef.current, {
              yPercent: -6,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            });
          }

          if (outerTrackRef.current) {
            gsap.to(outerTrackRef.current, {
              rotation: 65,
              scale: 1.08,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.6,
              },
            });
          }

          if (coreSealRef.current) {
            gsap.to(coreSealRef.current, {
              rotation: -65,
              y: -24,
              scale: 1.12,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.6,
              },
            });
          }

          if (ringRef.current && hasFinePointer()) {
            const rotX = gsap.quickTo(ringRef.current, 'rotationX', {
              duration: 0.55,
              ease: 'power3.out',
            });
            const rotY = gsap.quickTo(ringRef.current, 'rotationY', {
              duration: 0.55,
              ease: 'power3.out',
            });

            const host = portraitWrapRef.current;
            const onMove = (e: PointerEvent) => {
              if (!host || e.pointerType !== 'mouse') return;
              const rect = host.getBoundingClientRect();
              const nx = (e.clientX - rect.left) / rect.width - 0.5;
              const ny = (e.clientY - rect.top) / rect.height - 0.5;
              rotY(nx * 10);
              rotX(-ny * 10);
            };
            const onLeave = () => {
              rotX(0);
              rotY(0);
            };

            host?.addEventListener('pointermove', onMove);
            host?.addEventListener('pointerleave', onLeave);
            return () => {
              host?.removeEventListener('pointermove', onMove);
              host?.removeEventListener('pointerleave', onLeave);
            };
          }
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [locale], revertOnUpdate: true },
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-[100svh] items-center justify-center px-6 pt-28 pb-16 md:px-14 lg:px-20"
    >
      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Editorial Text Column */}
        <div className="flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-start">
          <div
            data-hero-item
            className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-line bg-highlight px-4 py-1.5"
          >
            <span className="h-2 w-2 rounded-full bg-signal" aria-hidden="true" />
            <span className="font-mono text-[11px] font-medium text-secondary">
              {t('status')}
            </span>
          </div>

          <p
            data-hero-item
            className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.28em] text-signal"
          >
            {t('greeting')}
          </p>

          <h1
            ref={titleRef}
            className="font-heading text-5xl font-bold leading-[1.08] tracking-tight text-primary sm:text-6xl md:text-7xl xl:text-8xl"
          >
            {t('title')}
          </h1>

          <p
            data-hero-item
            className="mt-6 max-w-xl text-base leading-relaxed text-secondary sm:text-lg md:text-xl"
          >
            {t('subtitle')}
          </p>

          <p
            data-hero-item
            className="mt-3 font-mono text-xs font-medium text-signal sm:text-sm"
          >
            {t('role')}
          </p>

          <div
            data-hero-item
            className="mt-9 flex w-full flex-col flex-wrap items-center justify-center gap-3 sm:w-auto sm:flex-row lg:justify-start"
          >
            <button
              type="button"
              onClick={() => scrollToTarget('#projects')}
              data-magnetic="0.22"
              className="press-target inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 sm:w-auto"
            >
              <span>{t('cta_projects')}</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => scrollToTarget('#contact')}
              data-magnetic="0.22"
              className="press-target inline-flex min-h-11 w-full items-center justify-center rounded-full border border-line bg-card-bg px-7 py-3 text-sm font-semibold text-primary hover:border-signal/60 sm:w-auto"
            >
              {t('cta_contact')}
            </button>

            <a
              href="/Anas_Helles_CV.pdf"
              download="Anas_Helles_CV.pdf"
              data-magnetic="0.22"
              className="press-target inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-medium text-secondary hover:border-primary/40 hover:text-primary sm:w-auto"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{t('cta_cv')}</span>
            </a>
          </div>
        </div>

        {/* Portrait + Foreground Scroll-Reactive Nano Banana Cyber Core Emblem */}
        <div
          ref={portraitWrapRef}
          className="flex flex-col items-center gap-6 lg:col-span-5"
        >
          <div
            ref={ringRef}
            style={{ perspective: 900 }}
            className="relative aspect-square w-[270px] sm:w-[330px] md:w-[380px] lg:w-[420px]"
          >
            <div
              className="absolute inset-0 rounded-full border border-line"
              aria-hidden="true"
            />
            <div
              ref={outerTrackRef}
              className="absolute -inset-3 rounded-full border border-dashed border-signal/35"
              aria-hidden="true"
            >
              <div
                ref={coreSealRef}
                className="absolute bottom-3 end-3 h-16 w-16 overflow-hidden rounded-2xl border border-signal/60 bg-[#07080b] shadow-xl sm:h-20 sm:w-20"
              >
                <Image
                  src="/images/cyber-core.jpg"
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
            </div>
            <Image
              src="/images/portrait.png"
              alt={t('portrait_alt')}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 640px) 270px, (max-width: 1024px) 380px, 420px"
              className="object-contain p-3"
            />
          </div>

          <div
            data-hero-item
            className="flex flex-wrap items-center justify-center gap-2 rounded-full border border-line bg-card-bg px-3 py-2"
          >
            <a
              href="mailto:cybershield00000@gmail.com"
              data-magnetic="0.2"
              aria-label="Email"
              title="Email"
              className="press-target flex h-11 w-11 items-center justify-center rounded-full text-secondary hover:bg-highlight hover:text-primary"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="https://github.com/cybershield00000"
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic="0.2"
              aria-label="GitHub"
              title="GitHub"
              className="press-target flex h-11 w-11 items-center justify-center rounded-full text-secondary hover:bg-highlight hover:text-primary"
            >
              <FaGithub className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="https://instagram.com/anas.div"
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic="0.2"
              aria-label="Instagram"
              title="Instagram"
              className="press-target flex h-11 w-11 items-center justify-center rounded-full text-secondary hover:bg-highlight hover:text-primary"
            >
              <FaInstagram className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="https://www.facebook.com/share/19GfshZePu/"
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic="0.2"
              aria-label="Facebook"
              title="Facebook"
              className="press-target flex h-11 w-11 items-center justify-center rounded-full text-secondary hover:bg-highlight hover:text-primary"
            >
              <FaFacebookF className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="https://wa.me/972593296420"
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic="0.2"
              aria-label="WhatsApp"
              title="WhatsApp"
              className="press-target flex h-11 w-11 items-center justify-center rounded-full text-secondary hover:bg-highlight hover:text-primary"
            >
              <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="https://t.me/Anas_div"
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic="0.2"
              aria-label="Telegram"
              title="Telegram"
              className="press-target flex h-11 w-11 items-center justify-center rounded-full text-secondary hover:bg-highlight hover:text-primary"
            >
              <FaTelegramPlane className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <div
        data-hero-item
        className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 md:flex"
      >
        <span className="h-4 w-px bg-signal/60" aria-hidden="true" />
        <span className="font-mono text-[11px] text-secondary">{t('scrollHint')}</span>
      </div>
    </section>
  );
}
