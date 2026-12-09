'use client';

import { useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import { ease, hasFinePointer } from '@/engine/env';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SERVICE_ARTWORKS = [
  '/images/skills/specialized.jpg',
  '/images/cyber-core.jpg',
  '/images/skills/specialized.jpg',
  '/images/skills/programming.jpg',
  '/images/skills/design.jpg',
  '/images/skills/programming.jpg',
] as const;

export function ServicesSection() {
  const t = useTranslations('services');
  const locale = useLocale();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const emblemInnerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const servicesList = Array.from({ length: 6 }, (_, i) => t(`items.${i}`));
  const activeArtwork = SERVICE_ARTWORKS[activeIndex] ?? '/images/cyber-core.jpg';

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktopMotion: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
          allowMotion: '(prefers-reduced-motion: no-preference)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { desktopMotion, allowMotion, reduceMotion } = context.conditions as {
            desktopMotion: boolean;
            allowMotion: boolean;
            reduceMotion: boolean;
          };

          if (reduceMotion) {
            gsap.set('[data-service-row]', { clearProps: 'all', autoAlpha: 1 });
            return;
          }

          if (allowMotion) {
            gsap.from('[data-service-head]', {
              y: 28,
              autoAlpha: 0,
              duration: 0.75,
              stagger: 0.08,
              ease: ease.out,
              clearProps: 'transform,opacity,visibility',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 80%',
                once: true,
              },
            });

            const rows = gsap.utils.toArray<HTMLElement>('[data-service-row]');
            gsap.from(rows, {
              y: 26,
              autoAlpha: 0,
              duration: 0.65,
              stagger: 0.07,
              ease: ease.out,
              clearProps: 'transform,opacity,visibility',
              scrollTrigger: {
                trigger: listRef.current,
                start: 'top 82%',
                once: true,
              },
            });

            rows.forEach((row, index) => {
              ScrollTrigger.create({
                trigger: row,
                start: 'top 56%',
                end: 'bottom 56%',
                onEnter: () => setActiveIndex(index),
                onEnterBack: () => setActiveIndex(index),
              });
            });

            // Smooth scroll-scrubbed rotation & scale inside the crisp squircle mask
            if (emblemInnerRef.current) {
              gsap.to(emblemInnerRef.current, {
                rotation: 24,
                scale: 1.12,
                ease: 'none',
                scrollTrigger: {
                  trigger: listRef.current,
                  start: 'top 75%',
                  end: 'bottom 35%',
                  scrub: 0.75,
                },
              });
            }
          }

          if (desktopMotion && stageRef.current && listRef.current) {
            ScrollTrigger.create({
              trigger: listRef.current,
              pin: stageRef.current,
              start: 'top 18%',
              end: 'bottom 70%',
              pinSpacing: false,
              invalidateOnRefresh: true,
            });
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
      id="services"
      className="relative py-28 px-6 md:px-14 lg:px-20 lg:py-36"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-14 md:mb-20">
          <p
            data-service-head
            className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.28em] text-signal"
          >
            {t('label')}
          </p>
          <h2
            data-service-head
            className="font-heading text-4xl font-bold text-primary sm:text-5xl md:text-6xl"
          >
            {t('title')}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Pinned Foreground Stage with Razor-Straight Frame & Scroll-Morphing Emblem */}
          <div className="lg:col-span-5">
            <div ref={stageRef} className="glass-card rounded-3xl p-7 md:p-9">
              <div className="flex items-center justify-between border-b border-line pb-5">
                <span className="font-mono text-xs uppercase tracking-widest text-secondary">
                  {t('activeIndex')}
                </span>
                <span className="font-mono text-sm font-semibold text-signal tabular-nums">
                  0{activeIndex + 1} / 0{servicesList.length}
                </span>
              </div>

              <div className="mt-7 flex items-center gap-5">
                <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl border border-signal/40 bg-[#07080b] shadow-md">
                  <div ref={emblemInnerRef} className="relative h-full w-full">
                    <Image
                      src={activeArtwork}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                </div>
                <p className="font-heading text-xl font-bold leading-snug text-primary md:text-2xl">
                  {servicesList[activeIndex]}
                </p>
              </div>

              <p className="mt-6 text-sm leading-relaxed text-secondary">
                {t('stageNote')}
              </p>

              <div className="mt-8 grid grid-cols-6 gap-2" aria-hidden="true">
                {servicesList.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1 rounded-full transition-colors duration-200 ${
                      i === activeIndex ? 'bg-signal' : 'bg-line'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Index Rows */}
          <div
            ref={listRef}
            className="flex flex-col border-t border-line lg:col-span-7"
          >
            {servicesList.map((service, i) => {
              const isActive = activeIndex === i;
              const thumb = SERVICE_ARTWORKS[i] ?? '/images/cyber-core.jpg';
              return (
                <button
                  key={i}
                  type="button"
                  data-service-row
                  onClick={() => setActiveIndex(i)}
                  onFocus={() => setActiveIndex(i)}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse' && hasFinePointer()) {
                      setActiveIndex(i);
                    }
                  }}
                  aria-pressed={isActive}
                  className={`press-target group flex w-full items-center justify-between gap-4 border-b border-line py-7 text-start transition-colors duration-200 md:py-10 ${
                    isActive
                      ? 'text-primary'
                      : 'text-secondary hover:text-primary'
                  }`}
                >
                  <div className="flex items-start gap-4 md:items-center md:gap-6">
                    <span
                      className={`font-mono text-sm font-semibold tabular-nums transition-colors duration-200 md:text-base ${
                        isActive ? 'text-signal' : 'text-secondary/60'
                      }`}
                    >
                      0{i + 1}
                    </span>

                    <span
                      className={`relative hidden h-11 w-11 flex-shrink-0 overflow-hidden rounded-xl border bg-[#07080b] transition-transform duration-200 sm:block ${
                        isActive
                          ? 'scale-105 border-signal/70'
                          : 'border-line opacity-80'
                      }`}
                    >
                      <Image
                        src={thumb}
                        alt=""
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </span>

                    <h3 className="font-heading text-xl font-semibold leading-snug sm:text-2xl md:text-3xl">
                      {service}
                    </h3>
                  </div>

                  <span
                    className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                      isActive
                        ? 'border-signal/60 bg-signal/15 text-signal'
                        : 'border-line text-secondary'
                    }`}
                    aria-hidden="true"
                  >
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
