'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { ease, hasFinePointer, prefersReducedMotion } from '@/engine/env';
import { startScroll, stopScroll } from '@/engine/scroll';

gsap.registerPlugin(Draggable, InertiaPlugin, ScrollTrigger, useGSAP);

type ProjectLinkKey = 'live' | 'github' | 'video';

interface ProjectItem {
  key: string;
  image: string;
  video: string;
  hasImage: boolean;
  links?: Partial<Record<ProjectLinkKey, string>>;
}

const projects: ProjectItem[] = [
  {
    key: 'routeShield',
    image: '/images/routeshield.png',
    video: '/videos/routeshield.mp4',
    hasImage: true,
    links: {
      live: 'https://spotter-weather-routing-rho.vercel.app',
      github: 'https://github.com/cybershield00000/spotter-weather-routing',
      video: 'https://youtu.be/nKDcZV4uDAg',
    },
  },
  {
    key: 'snapGaza',
    image: '/images/snap-gaza.jpg',
    video: '/videos/snap-gaza.mp4',
    hasImage: true,
  },
  {
    key: 'portfolio',
    image: '/images/portfolio.png',
    video: '/videos/portfolio.mp4',
    hasImage: true,
    links: {
      live: 'https://portfolio-anas1012.vercel.app',
      github: 'https://github.com/cybershield00000/portfolio',
    },
  },
  {
    key: 'eliteAcademy',
    image: '/images/elite-academy.jpg',
    video: '/videos/elite-academy.mp4',
    hasImage: true,
  },
];

const LINK_ICONS: Record<ProjectLinkKey, typeof ExternalLink | typeof FaGithub> = {
  live: ExternalLink,
  github: FaGithub,
  video: Play,
};

function ProjectLinks({
  links,
  t,
  stopPropagation = false,
}: {
  links?: Partial<Record<ProjectLinkKey, string>>;
  t: (key: string) => string;
  stopPropagation?: boolean;
}) {
  if (!links) return null;

  const entries = (Object.entries(links) as [ProjectLinkKey, string | undefined][]).filter(
    (entry): entry is [ProjectLinkKey, string] => Boolean(entry[1]),
  );
  if (entries.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {entries.map(([key, href]) => {
        const Icon = LINK_ICONS[key];
        const isPrimary = key === 'live';
        return (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            data-magnetic="0.18"
            onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
            className={
              isPrimary
                ? 'press-target inline-flex min-h-9 items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90'
                : 'press-target inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-highlight px-3.5 py-1.5 text-xs font-medium text-primary hover:border-signal/60'
            }
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t(key)}</span>
          </a>
        );
      })}
    </div>
  );
}

function ProjectCard({
  project,
  index,
  isCenter,
  t,
  wasDraggedRef,
  onFocusCard,
  onOpenModal,
}: {
  project: ProjectItem;
  index: number;
  isCenter: boolean;
  t: (key: string) => string;
  wasDraggedRef: React.MutableRefObject<boolean>;
  onFocusCard: (index: number) => void;
  onOpenModal: (key: string) => void;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const startVideo = useCallback(() => {
    if (prefersReducedMotion()) return;
    const video = videoRef.current;
    if (!video) return;
    video
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, []);

  const stopVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) {
          stopVideo();
        }
      },
      { threshold: 0.1 },
    );

    io.observe(el);
    return () => {
      io.disconnect();
      stopVideo();
    };
  }, [stopVideo]);

  useEffect(() => {
    if (!isCenter) {
      stopVideo();
    }
  }, [isCenter, stopVideo]);

  const handleActivate = () => {
    if (wasDraggedRef.current) return;
    if (!isCenter) {
      onFocusCard(index);
      return;
    }
    onOpenModal(project.key);
  };

  return (
    <article
      ref={cardRef}
      data-coverflow-card
      data-cursor={isCenter ? t('inspect') : t('dragHint')}
      onPointerEnter={(e) => {
        if (isCenter && e.pointerType === 'mouse' && hasFinePointer()) {
          startVideo();
        }
      }}
      onPointerLeave={stopVideo}
      onClick={handleActivate}
      className="glass-card col-start-1 row-start-1 flex w-[86vw] max-w-[540px] cursor-grab flex-col justify-between rounded-3xl p-4 active:cursor-grabbing sm:w-[70vw] sm:p-5 md:w-[520px] lg:w-[540px] will-change-transform"
    >
      {/* Media Stage: crisp static poster + hover video preview */}
      <div className="relative mb-4 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-line bg-[#0b0c10]">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleActivate();
          }}
          aria-label={`${t('inspect')}: ${t(`items.${project.key}.title`)}`}
          className="relative block h-full w-full cursor-pointer text-start"
        >
          <Image
            src={project.image}
            alt=""
            fill
            aria-hidden="true"
            className="pointer-events-none scale-110 object-cover opacity-20 blur-xl"
          />
          <Image
            src={project.image}
            alt={t(`items.${project.key}.alt`)}
            fill
            sizes="(max-width: 640px) 86vw, (max-width: 1024px) 70vw, 540px"
            className={`object-contain p-1.5 transition-opacity duration-300 ${
              isPlaying ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <video
            ref={videoRef}
            src={project.video}
            poster={project.image}
            muted
            playsInline
            loop
            preload="none"
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${
              isPlaying ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </button>

        {/* Preview Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (isPlaying) stopVideo();
            else startVideo();
          }}
          aria-pressed={isPlaying}
          aria-label={`${t('previewPlay')}: ${t(`items.${project.key}.title`)}`}
          className="press-target absolute bottom-2.5 end-2.5 z-10 inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/15 bg-black/75 px-3 py-1 font-mono text-[11px] font-medium text-white backdrop-blur-md hover:border-signal/60"
        >
          {isPlaying ? (
            <Pause className="h-3 w-3 text-signal" aria-hidden="true" />
          ) : (
            <Play className="h-3 w-3 text-signal" aria-hidden="true" />
          )}
          <span>{t('previewPlay')}</span>
        </button>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between">
        <div>
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-signal tabular-nums">
              {t('project')} 0{index + 1}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenModal(project.key);
              }}
              className="press-target inline-flex min-h-8 items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs font-medium text-secondary hover:border-signal/60 hover:text-primary"
            >
              <span>{t('inspect')}</span>
              <Maximize2 className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>

          <h3 className="font-heading text-xl font-bold text-primary sm:text-2xl">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleActivate();
              }}
              aria-haspopup="dialog"
              className="cursor-pointer text-start transition-colors duration-200 hover:text-signal"
            >
              {t(`items.${project.key}.title`)}
            </button>
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-secondary line-clamp-2">
            {t(`items.${project.key}.short`)}
          </p>
        </div>

        <div className="mt-4">
          <div className="flex flex-wrap gap-1.5">
            {t(`items.${project.key}.tech`)
              .split(', ')
              .slice(0, 5)
              .map((tech, i) => (
                <span
                  key={i}
                  className="rounded-full border border-line bg-highlight px-2.5 py-0.5 text-[11px] font-medium text-primary"
                >
                  {tech}
                </span>
              ))}
          </div>
          <ProjectLinks links={project.links} t={t} stopPropagation />
        </div>
      </div>
    </article>
  );
}

export function ProjectsSection() {
  const t = useTranslations('projects');
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const dirSign = isRtl ? -1 : 1;

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const proxyRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const draggableRef = useRef<Draggable | null>(null);
  const wasDraggedRef = useRef(false);
  const wheelLockRef = useRef(0);

  const [selected, setSelected] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const selectedProject = projects.find((p) => p.key === selected);

  const getStep = useCallback(() => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1200;
    if (w < 640) return Math.round(w * 0.84);
    if (w < 1024) return 440;
    return 470;
  }, []);

  const applyCoverflow = useCallback(
    (progress: number, velocityX = 0, syncActive = true) => {
      const stage = stageRef.current;
      if (!stage) return;

      const cards = stage.querySelectorAll<HTMLElement>('[data-coverflow-card]');
      const w = window.innerWidth;
      const mobile = w < 640;
      const slotSpacing = mobile ? Math.round(w * 0.84) : w < 1024 ? 420 : 460;
      const lean = Math.max(-9, Math.min(9, velocityX * 0.0045));

      cards.forEach((card, i) => {
        const delta = i - progress;
        const absD = Math.abs(delta);
        const tx = delta * slotSpacing * dirSign;
        const tz = -Math.min(2.2, absD) * (mobile ? 80 : 150);
        const rotY = Math.max(-24, Math.min(24, -delta * 17 * dirSign + lean));
        const rotZ = Math.max(-4, Math.min(4, delta * 2 * dirSign));
        const scale = Math.max(0.72, 1 - Math.min(2, absD) * 0.14);
        const opacity =
          absD > 1.75
            ? mobile
              ? 0
              : 0.28
            : Math.max(0.32, 1 - absD * 0.34);
        const zIndex = 40 - Math.round(absD * 10);

        gsap.set(card, {
          x: tx,
          z: tz,
          rotationY: rotY,
          rotationZ: rotZ,
          scale,
          opacity,
          zIndex,
          force3D: true,
        });
      });

      const clampedProgress = Math.max(0, Math.min(projects.length - 1, progress));
      if (progressBarRef.current) {
        const ratio = (clampedProgress + 1) / projects.length;
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }

      if (syncActive) {
        const nearest = Math.max(0, Math.min(projects.length - 1, Math.round(progress)));
        activeIndexRef.current = nearest;
        setActiveIndex(nearest);
      }
    },
    [dirSign],
  );

  const slideToIndex = useCallback(
    (index: number) => {
      const proxy = proxyRef.current;
      if (!proxy) return;
      const clamped = Math.max(0, Math.min(projects.length - 1, index));
      activeIndexRef.current = clamped;
      setActiveIndex(clamped);

      const step = getStep();
      const targetX = isRtl ? clamped * step : -clamped * step;

      gsap.to(proxy, {
        x: targetX,
        duration: prefersReducedMotion() ? 0 : 0.62,
        ease: ease.out,
        overwrite: true,
        onUpdate: () => {
          const curX = Number(gsap.getProperty(proxy, 'x')) || 0;
          const vel = InertiaPlugin.getVelocity(proxy, 'x') || 0;
          const p = (isRtl ? curX : -curX) / Math.max(1, step);
          applyCoverflow(p, vel, false);
        },
        onComplete: () => {
          applyCoverflow(clamped, 0, true);
        },
      });
    },
    [applyCoverflow, getStep, isRtl],
  );

  useGSAP(
    () => {
      const stage = stageRef.current;
      const proxy = proxyRef.current;
      if (!stage || !proxy) return;

      gsap.set(proxy, { x: 0 });
      applyCoverflow(0, 0);

      const mm = gsap.matchMedia();

      mm.add(
        {
          allowMotion: '(prefers-reduced-motion: no-preference)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { reduceMotion } = context.conditions as { reduceMotion: boolean };

          if (!reduceMotion) {
            gsap.from('[data-projects-head]', {
              y: 26,
              autoAlpha: 0,
              duration: 0.7,
              stagger: 0.08,
              ease: ease.out,
              clearProps: 'transform,opacity,visibility',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 82%',
                once: true,
              },
            });
          }

          const buildBounds = () => {
            const step = getStep();
            const maxOffset = step * (projects.length - 1);
            return isRtl
              ? { minX: 0, maxX: maxOffset }
              : { minX: -maxOffset, maxX: 0 };
          };

          const updateFromProxy = () => {
            const step = Math.max(1, getStep());
            const curX = Number(gsap.getProperty(proxy, 'x')) || 0;
            const vel = InertiaPlugin.getVelocity(proxy, 'x') || 0;
            const progress = (isRtl ? curX : -curX) / step;
            applyCoverflow(progress, vel);
          };

          const instances = Draggable.create(proxy, {
            trigger: stage,
            type: 'x',
            bounds: buildBounds(),
            inertia: !reduceMotion,
            throwResistance: 1400,
            maxDuration: 0.85,
            minDuration: 0.25,
            edgeResistance: 0.72,
            dragClickables: false,
            allowNativeTouchScrolling: true,
            minimumMovement: 8,
            snap: (endValue) => {
              const step = Math.max(1, getStep());
              return Math.round(endValue / step) * step;
            },
            onDragStart() {
              wasDraggedRef.current = true;
            },
            onDrag: updateFromProxy,
            onThrowUpdate: updateFromProxy,
            onDragEnd() {
              window.setTimeout(() => {
                wasDraggedRef.current = false;
              }, 60);
              updateFromProxy();
            },
            onThrowComplete() {
              wasDraggedRef.current = false;
              updateFromProxy();
            },
          });

          draggableRef.current = instances[0] ?? null;

          const ro = new ResizeObserver(() => {
            const bounds = buildBounds();
            draggableRef.current?.applyBounds(bounds);
            const step = Math.max(1, getStep());
            const clampedIdx = Math.max(0, Math.min(projects.length - 1, activeIndexRef.current));
            const newX = isRtl ? clampedIdx * step : -clampedIdx * step;
            gsap.set(proxy, { x: newX });
            applyCoverflow(clampedIdx, 0);
          });
          ro.observe(stage);

          return () => {
            ro.disconnect();
            draggableRef.current?.kill();
            draggableRef.current = null;
          };
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [locale], revertOnUpdate: true },
  );

  // Horizontal trackpad/Shift+wheel navigation across the coverflow stage
  const handleStageWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const horizontalDelta =
      Math.abs(e.deltaX) > Math.abs(e.deltaY)
        ? e.deltaX
        : e.shiftKey
          ? e.deltaY
          : 0;

    if (Math.abs(horizontalDelta) < 18) return;

    e.preventDefault();
    const now = performance.now();
    if (now - wheelLockRef.current < 340) return;
    wheelLockRef.current = now;

    const deltaIndex = (horizontalDelta > 0 ? 1 : -1) * (isRtl ? -1 : 1);
    slideToIndex(activeIndex + deltaIndex);
  };

  // Modal scroll lock & Escape key
  useEffect(() => {
    if (!selected) return;

    stopScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelected(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      startScroll();
    };
  }, [selected]);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative pt-24 pb-20 lg:pt-28 lg:pb-24"
    >
      {/* Header Container */}
      <div className="mx-auto w-full max-w-7xl px-6 md:px-14 lg:px-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p
              data-projects-head
              className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.28em] text-signal"
            >
              {t('label')}
            </p>
            <h2
              data-projects-head
              className="font-heading text-4xl font-bold text-primary sm:text-5xl md:text-6xl"
            >
              {t('title')}
            </h2>
            <p data-projects-head className="mt-3 font-mono text-xs text-secondary">
              {t('dragHint')}
            </p>
          </div>

          <div
            data-projects-head
            className="flex items-center gap-3 self-start md:self-auto"
          >
            <span className="font-mono text-xs font-semibold text-signal tabular-nums">
              0{activeIndex + 1} / 0{projects.length}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => slideToIndex(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label={t('previous')}
                data-magnetic="0.18"
                className="press-target flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card-bg text-primary disabled:opacity-35 hover:border-signal/60"
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => slideToIndex(activeIndex + 1)}
                disabled={activeIndex === projects.length - 1}
                aria-label={t('next')}
                data-magnetic="0.18"
                className="press-target flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card-bg text-primary disabled:opacity-35 hover:border-signal/60"
              >
                <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Viewport Width 3D Tilted Coverflow Stage */}
      <div
        ref={stageRef}
        onWheel={handleStageWheel}
        style={{ perspective: 1400, transformStyle: 'preserve-3d' }}
        className="relative mt-5 grid w-full place-items-center overflow-hidden py-5 select-none sm:mt-7"
      >
        <div ref={proxyRef} className="sr-only" aria-hidden="true" />
        {projects.map((project, index) => (
          <ProjectCard
            key={project.key}
            project={project}
            index={index}
            isCenter={activeIndex === index}
            t={t}
            wasDraggedRef={wasDraggedRef}
            onFocusCard={slideToIndex}
            onOpenModal={setSelected}
          />
        ))}
      </div>

      {/* Progress Bar + Index Pills */}
      <div className="mx-auto mt-6 flex w-full max-w-7xl flex-col gap-4 px-6 md:px-14 sm:flex-row sm:items-center sm:justify-between lg:px-20">
        <div className="h-1 w-full max-w-sm overflow-hidden rounded-full bg-line">
          <div
            ref={progressBarRef}
            className="h-full origin-left rtl:origin-right rounded-full bg-signal transition-transform duration-150"
            style={{ transform: 'scaleX(0.25)' }}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {projects.map((p, i) => (
            <button
              key={p.key}
              type="button"
              onClick={() => slideToIndex(i)}
              className={`press-target min-h-9 rounded-full px-3.5 py-1.5 font-mono text-xs font-medium ${
                activeIndex === i
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-line bg-card-bg text-secondary hover:text-primary'
              }`}
            >
              0{i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Expanded Case Study Modal */}
      {selected && selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md sm:p-6"
          onClick={() => setSelected(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t(`items.${selected}.title`)}
            className="glass-card relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 sm:p-8 md:p-10"
            style={{ overscrollBehavior: 'contain' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label={t('close')}
              onClick={() => setSelected(null)}
              className="press-target absolute end-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-line bg-highlight text-primary hover:border-signal/60"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="relative mb-6 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-line bg-[#0b0c10]">
              <Image
                src={selectedProject.image}
                alt={t(`items.${selected}.alt`)}
                fill
                sizes="(max-width: 768px) 100vw, 760px"
                className="object-contain p-2.5"
              />
            </div>

            <h2 className="font-heading text-2xl font-bold text-primary sm:text-3xl md:text-4xl">
              {t(`items.${selected}.title`)}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-secondary">
              {t(`items.${selected}.description`)}
            </p>

            <div className="mt-8 border-t border-line pt-6">
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-signal">
                {t('techStack')}
              </h4>
              <p className="mt-2 text-sm text-secondary">
                {t(`items.${selected}.tech`)}
              </p>
              <ProjectLinks links={selectedProject.links} t={t} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
