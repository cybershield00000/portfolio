'use client';

import { useRef } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUp, Mail, Send } from 'lucide-react';
import { FaGithub, FaInstagram, FaTelegramPlane, FaWhatsapp } from 'react-icons/fa';
import { ease } from '@/engine/env';
import { scrollToTarget } from '@/engine/scroll';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function ContactSection() {
  const t = useTranslations('contact');
  const footerT = useTranslations('footer');
  const locale = useLocale();
  const sectionRef = useRef<HTMLElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);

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
            gsap.set('[data-contact-reveal]', { clearProps: 'all', autoAlpha: 1 });
            return;
          }

          gsap.from('[data-contact-reveal]', {
            y: 28,
            autoAlpha: 0,
            duration: 0.72,
            stagger: 0.08,
            ease: ease.out,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 82%',
              once: true,
            },
          });

          if (sealRef.current) {
            gsap.fromTo(
              sealRef.current,
              { scale: 0.85, rotation: -12 },
              {
                scale: 1,
                rotation: 0,
                ease: 'none',
                scrollTrigger: {
                  trigger: sectionRef.current,
                  start: 'top 85%',
                  end: 'top 35%',
                  scrub: 0.7,
                },
              },
            );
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
      id="contact"
      className="relative pt-28 pb-16 px-6 md:px-14 lg:px-20 lg:pt-36"
    >
      <div className="mx-auto w-full max-w-5xl">
        <div
          data-contact-reveal
          className="glass-card rounded-3xl p-7 sm:p-10 md:p-12"
        >
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
            <div>
              <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.28em] text-signal">
                {t('label')}
              </p>
              <h2 className="font-heading text-4xl font-bold text-primary md:text-5xl">
                {t('title')}
              </h2>
              <p className="mt-4 max-w-xl text-base text-secondary">
                {t('subtitle')}
              </p>
            </div>

            <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-2xl border border-signal/45 bg-[#07080b] shadow-md">
              <div ref={sealRef} className="relative h-full w-full">
                <Image
                  src="/images/cyber-core.jpg"
                  alt=""
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <form
            action="https://formsubmit.co/cybershield00000@gmail.com"
            method="POST"
            className="mt-10 space-y-6"
          >
            <input type="hidden" name="_captcha" value="false" />
            <input
              type="hidden"
              name="_subject"
              value="رسالة جديدة من البورتفوليو الخاص بك!"
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-2 block text-sm font-medium text-primary"
                >
                  {t('form.name')}
                </label>
                <input
                  type="text"
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  required
                  placeholder={t('form.namePlaceholder')}
                  className="w-full rounded-xl border border-line bg-highlight px-4 py-3 text-sm text-primary placeholder:text-secondary/60 focus-visible:border-signal"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-2 block text-sm font-medium text-primary"
                >
                  {t('form.email')}
                </label>
                <input
                  type="email"
                  id="contact-email"
                  name="email"
                  autoComplete="email"
                  spellCheck={false}
                  required
                  placeholder={t('form.emailPlaceholder')}
                  className="w-full rounded-xl border border-line bg-highlight px-4 py-3 text-sm text-primary placeholder:text-secondary/60 focus-visible:border-signal"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-2 block text-sm font-medium text-primary"
              >
                {t('form.message')}
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={5}
                placeholder={t('form.messagePlaceholder')}
                className="w-full resize-none rounded-xl border border-line bg-highlight px-4 py-3 text-sm text-primary placeholder:text-secondary/60 focus-visible:border-signal"
              />
            </div>

            <button
              type="submit"
              data-magnetic="0.2"
              className="press-target inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{t('form.submit')}</span>
            </button>
          </form>
        </div>

        {/* Accessible Semantic Footer */}
        <footer
          data-contact-reveal
          className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-line pt-8 sm:flex-row sm:items-center"
        >
          <div>
            <p className="text-sm font-medium text-primary">{footerT('rights')}</p>
            <p className="mt-1 font-mono text-xs text-secondary">
              cybershield00000@gmail.com
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="mailto:cybershield00000@gmail.com"
              aria-label="Email"
              className="press-target flex h-11 w-11 items-center justify-center rounded-full border border-line text-secondary hover:border-signal/60 hover:text-primary"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="https://github.com/cybershield00000"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="press-target flex h-11 w-11 items-center justify-center rounded-full border border-line text-secondary hover:border-signal/60 hover:text-primary"
            >
              <FaGithub className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="https://instagram.com/anas.div"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="press-target flex h-11 w-11 items-center justify-center rounded-full border border-line text-secondary hover:border-signal/60 hover:text-primary"
            >
              <FaInstagram className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="https://wa.me/972593296420"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="press-target flex h-11 w-11 items-center justify-center rounded-full border border-line text-secondary hover:border-signal/60 hover:text-primary"
            >
              <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="https://t.me/Anas_div"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Telegram"
              className="press-target flex h-11 w-11 items-center justify-center rounded-full border border-line text-secondary hover:border-signal/60 hover:text-primary"
            >
              <FaTelegramPlane className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => scrollToTarget('#hero')}
              data-magnetic="0.18"
              className="press-target ms-2 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-card-bg px-4 py-2 font-mono text-xs font-medium text-primary hover:border-signal/60"
            >
              <ArrowUp className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
              <span>{footerT('backToTop')}</span>
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
