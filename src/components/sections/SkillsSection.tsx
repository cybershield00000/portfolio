'use client';

import { ReactNode, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { FaServer } from 'react-icons/fa';
import { SiVercel } from 'react-icons/si';
import {
  AlertTriangle,
  BarChart3,
  BrainCircuit,
  Clock,
  Globe,
  Handshake,
  Languages,
  Layout,
  MessageSquare,
  Palette,
  Pen,
  Shield,
  Shuffle,
  Target,
  Users,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const BrandIcon = ({ name, type = 'original' }: { name: string; type?: string }) => (
  <Image
    width={20}
    height={20}
    unoptimized
    src={`/icons/${name}-${type}.svg`}
    alt=""
    className="h-4 w-4 object-contain"
  />
);

const iconMap: Record<string, ReactNode> = {
  js: <BrandIcon name="javascript" />,
  python: <BrandIcon name="python" />,
  php: <BrandIcon name="php" />,
  csharp: <BrandIcon name="csharp" />,
  rust: <BrandIcon name="rust" />,
  react: <BrandIcon name="react" />,
  nextjs: <BrandIcon name="nextjs" />,
  sql: <BrandIcon name="postgresql" />,
  supabase: <BrandIcon name="supabase" />,
  git: <BrandIcon name="git" />,
  api: <FaServer className="h-4 w-4" aria-hidden="true" />,
  communicate: <MessageSquare className="h-4 w-4" aria-hidden="true" />,
  problem: <BrainCircuit className="h-4 w-4" aria-hidden="true" />,
  team: <Users className="h-4 w-4" aria-hidden="true" />,
  flexible: <Shuffle className="h-4 w-4" aria-hidden="true" />,
  time: <Clock className="h-4 w-4" aria-hidden="true" />,
  strategy: <Target className="h-4 w-4" aria-hidden="true" />,
  risk: <AlertTriangle className="h-4 w-4" aria-hidden="true" />,
  lead: <Users className="h-4 w-4" aria-hidden="true" />,
  negotiate: <Handshake className="h-4 w-4" aria-hidden="true" />,
  cyber: <Shield className="h-4 w-4" aria-hidden="true" />,
  cloud: <SiVercel className="h-4 w-4" aria-hidden="true" />,
  firebase: <BrandIcon name="firebase" type="plain" />,
  data: <BarChart3 className="h-4 w-4" aria-hidden="true" />,
  arabic: <Languages className="h-4 w-4" aria-hidden="true" />,
  english: <Globe className="h-4 w-4" aria-hidden="true" />,
  uidesign: <Layout className="h-4 w-4" aria-hidden="true" />,
  graphic: <Palette className="h-4 w-4" aria-hidden="true" />,
  poster: <Pen className="h-4 w-4" aria-hidden="true" />,
};

const CATEGORY_ORDER = [
  'programming',
  'specialized',
  'leadership',
  'soft',
  'design',
  'languages',
] as const;

const CATEGORY_COUNTS: Record<(typeof CATEGORY_ORDER)[number], number> = {
  soft: 5,
  programming: 11,
  leadership: 4,
  specialized: 4,
  languages: 2,
  design: 3,
};

export function SkillsSection() {
  const t = useTranslations('skills');
  const locale = useLocale();
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = CATEGORY_ORDER.map((key) => ({
    key,
    title: t(`categories.${key}.title`),
    artwork: `/images/skills/${key}.jpg`,
    items: Array.from({ length: CATEGORY_COUNTS[key] }, (_, i) => ({
      name: t(`categories.${key}.items.${i}.name`),
      icon: t(`categories.${key}.items.${i}.icon`),
    })),
  }));

  const visibleCategories =
    selectedCategory === 'all'
      ? categories
      : categories.filter((c) => c.key === selectedCategory);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          allowMotion: '(prefers-reduced-motion: no-preference)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { reduceMotion } = context.conditions as { reduceMotion: boolean };
          if (reduceMotion) {
            gsap.set('[data-skill-card]', { clearProps: 'all', autoAlpha: 1 });
            return;
          }

          // Scroll-scrubbed structural unfolding: cards reshape from angled depth into grid alignment
          const cards = gsap.utils.toArray<HTMLElement>('[data-skill-card]');
          cards.forEach((card, index) => {
            const xOffset = index % 2 === 0 ? -18 : 18;
            gsap.fromTo(
              card,
              {
                y: 36,
                x: xOffset,
                scale: 0.94,
                rotationX: 10,
                autoAlpha: 0.25,
              },
              {
                y: 0,
                x: 0,
                scale: 1,
                rotationX: 0,
                autoAlpha: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 92%',
                  end: 'top 58%',
                  scrub: 0.6,
                },
              },
            );
          });
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [locale, selectedCategory], revertOnUpdate: true },
  );

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="relative py-28 px-6 md:px-14 lg:px-20 lg:py-36"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div>
          <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.28em] text-signal">
            {t('label')}
          </p>
          <h2 className="font-heading text-4xl font-bold text-primary sm:text-5xl md:text-6xl">
            {t('title')}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-secondary">
            {t('subtitle')}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label={t('title')}
          className="mt-10 flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`press-target min-h-10 rounded-full px-4 py-2 text-xs font-semibold ${
              selectedCategory === 'all'
                ? 'bg-primary text-primary-foreground'
                : 'border border-line bg-card-bg text-secondary hover:text-primary'
            }`}
          >
            {t('allCategories')}
          </button>

          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(cat.key)}
                className={`press-target inline-flex min-h-10 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  isSelected
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-line bg-card-bg text-secondary hover:text-primary'
                }`}
              >
                <span className="relative h-5 w-5 overflow-hidden rounded-md bg-[#07080b]" aria-hidden="true">
                  <Image src={cat.artwork} alt="" fill sizes="20px" className="object-cover" />
                </span>
                <span>{cat.title}</span>
              </button>
            );
          })}
        </div>

        {/* Scroll-Unfolding Skills Matrix */}
        <div
          ref={gridRef}
          style={{ perspective: 1100 }}
          className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          {visibleCategories.map((cat) => (
            <div
              key={cat.key}
              data-skill-card
              className="glass-card rounded-3xl p-6 md:p-8 will-change-transform"
            >
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-line pb-4">
                <div className="flex items-center gap-3.5">
                  <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-2xl border border-signal/35 bg-[#07080b] shadow-sm">
                    <Image
                      src={cat.artwork}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <h3 className="text-base font-bold text-primary">
                    {cat.title}
                  </h3>
                </div>
                <span className="font-mono text-xs font-semibold text-signal tabular-nums">
                  {String(cat.items.length).padStart(2, '0')}
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {cat.items.map((item, i) => (
                  <div
                    key={`${cat.key}-${i}`}
                    className="inline-flex items-center gap-2 rounded-full border border-line bg-highlight px-3.5 py-2 text-xs font-medium text-primary transition-colors duration-200 hover:border-signal/50 sm:text-sm"
                  >
                    {iconMap[item.icon] && (
                      <span className="flex items-center justify-center text-secondary">
                        {iconMap[item.icon]}
                      </span>
                    )}
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
