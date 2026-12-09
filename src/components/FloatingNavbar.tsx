'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { onScroll, startScroll, stopScroll } from '@/engine/scroll';

interface FloatingNavbarProps {
  activeSection: number;
  onNavigate: (index: number) => void;
}

const sections = ['hero', 'services', 'skills', 'projects', 'contact'] as const;

function subscribeTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });
  window.addEventListener('storage', callback);
  return () => {
    observer.disconnect();
    window.removeEventListener('storage', callback);
  };
}

function getThemeSnapshot() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function getThemeServerSnapshot() {
  return 'dark';
}

export function FloatingNavbar({ activeSection, onNavigate }: FloatingNavbarProps) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const router = useRouter();
  const currentLocale = useLocale();
  const otherLocale = currentLocale === 'en' ? 'ar' : 'en';

  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot,
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [navAway, setNavAway] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstDrawerLinkRef = useRef<HTMLButtonElement>(null);
  const lastYRef = useRef(0);
  const upAccumRef = useRef(0);
  const suppressRevealRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);

  // Frame steps aside on downward scroll & section navigation so fixed nav never covers headings
  useEffect(() => {
    const unsubscribe = onScroll(({ y }) => {
      const dy = y - lastYRef.current;
      lastYRef.current = y;

      if (y < 88) {
        upAccumRef.current = 0;
        setNavAway(false);
        return;
      }

      if (suppressRevealRef.current) {
        return;
      }

      if (dy > 4) {
        upAccumRef.current = 0;
        if (y > 110) setNavAway(true);
      } else if (dy < -2) {
        upAccumRef.current += -dy;
        if (upAccumRef.current >= 90) {
          setNavAway(false);
        }
      }
    });

    return () => {
      unsubscribe();
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
    };
  }, []);

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    if (isDark) {
      document.documentElement.classList.remove('dark');
      try {
        localStorage.setItem('theme', 'light');
      } catch {
        // ignore storage restrictions
      }
    } else {
      document.documentElement.classList.add('dark');
      try {
        localStorage.setItem('theme', 'dark');
      } catch {
        // ignore storage restrictions
      }
    }
  };

  const switchLanguage = () => {
    setMenuOpen(false);
    startScroll();
    router.replace(pathname, { locale: otherLocale });
  };

  useEffect(() => {
    if (!menuOpen) return;

    stopScroll();
    firstDrawerLinkRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        startScroll();
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      startScroll();
    };
  }, [menuOpen]);

  const handleSectionSelect = (index: number) => {
    upAccumRef.current = 0;
    if (suppressTimerRef.current !== null) {
      window.clearTimeout(suppressTimerRef.current);
      suppressTimerRef.current = null;
    }
    if (index > 0) {
      suppressRevealRef.current = true;
      suppressTimerRef.current = window.setTimeout(() => {
        suppressRevealRef.current = false;
        suppressTimerRef.current = null;
      }, 1450);
      setNavAway(true);
    } else {
      suppressRevealRef.current = false;
      setNavAway(false);
    }
    onNavigate(index);
  };

  const handleMobileNav = (index: number) => {
    setMenuOpen(false);
    startScroll();
    handleSectionSelect(index);
  };

  const navHidden = navAway && !menuOpen;
  const themeAriaLabel =
    theme === 'dark' ? t('toggleThemeLight') : t('toggleThemeDark');

  return (
    <>
      <header
        onFocusCapture={() => setNavAway(false)}
        className={`fixed inset-x-0 top-4 z-50 flex justify-center px-4 md:top-5 pointer-events-none transition-all duration-300 ${
          navHidden ? '-translate-y-24 opacity-0' : 'translate-y-0 opacity-100'
        }`}
      >
        {/* Desktop Floating Pill Navigation */}
        <nav
          aria-label="Primary navigation"
          aria-hidden={navHidden}
          className={`${navHidden ? 'pointer-events-none' : 'pointer-events-auto'} hidden md:flex glass-navbar items-center gap-1.5 rounded-full px-3 py-2`}
        >
          {sections.map((key, index) => {
            const isActive = activeSection === index;
            return (
              <button
                key={key}
                type="button"
                tabIndex={navHidden ? -1 : undefined}
                onClick={() => handleSectionSelect(index)}
                aria-current={isActive ? 'page' : undefined}
                data-magnetic="0.18"
                className={`press-target relative rounded-full px-4 py-2 text-sm font-medium ${
                  isActive
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'text-secondary hover:text-primary hover:bg-highlight/70'
                }`}
              >
                {t(key)}
              </button>
            );
          })}

          <div className="mx-1.5 h-5 w-px bg-line" aria-hidden="true" />

          <button
            type="button"
            onClick={toggleTheme}
            data-magnetic="0.22"
            aria-label={themeAriaLabel}
            title={themeAriaLabel}
            className="press-target flex h-9 w-9 items-center justify-center rounded-full bg-highlight text-primary hover:bg-primary hover:text-primary-foreground"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-signal" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={switchLanguage}
            data-magnetic="0.22"
            aria-label={t('switchLang')}
            className="press-target rounded-full bg-highlight px-3.5 py-2 font-mono text-xs font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
          >
            {currentLocale === 'en' ? 'عربي' : 'EN'}
          </button>
        </nav>

        {/* Mobile Compact Bar (390px composed navigation, >= 44px tap targets) */}
        <nav
          aria-label="Mobile navigation"
          aria-hidden={navHidden}
          className={`${navHidden ? 'pointer-events-none' : 'pointer-events-auto'} flex md:hidden w-full max-w-md items-center justify-between gap-2 glass-navbar rounded-full px-3 py-1.5`}
        >
          <button
            type="button"
            onClick={() => onNavigate(0)}
            className="press-target flex h-11 items-center gap-2 rounded-full px-3 font-mono text-xs font-semibold tracking-wider text-primary"
          >
            <span className="h-2 w-2 rounded-full bg-signal" aria-hidden="true" />
            <span>AH</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeAriaLabel}
              className="press-target flex h-11 w-11 items-center justify-center rounded-full bg-highlight text-primary"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-signal" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={switchLanguage}
              aria-label={t('switchLang')}
              className="press-target flex h-11 items-center justify-center rounded-full bg-highlight px-3.5 font-mono text-xs font-semibold text-primary"
            >
              {currentLocale === 'en' ? 'عربي' : 'EN'}
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={t('menu')}
              className="press-target flex h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span>{t('menu')}</span>
            </button>
          </div>
        </nav>
      </header>

      {/* Accessible Fullscreen Mobile Drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={t('menu')}
          className="fixed inset-0 z-[60] flex flex-col justify-between bg-background/95 backdrop-blur-2xl p-6 md:hidden"
          style={{ overscrollBehavior: 'contain' }}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-widest text-secondary">
              {t('menu')}
            </span>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                menuButtonRef.current?.focus();
              }}
              aria-label={t('closeMenu')}
              className="press-target flex h-11 w-11 items-center justify-center rounded-full border border-line bg-highlight text-primary"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {sections.map((key, index) => {
              const isActive = activeSection === index;
              return (
                <button
                  key={key}
                  ref={index === 0 ? firstDrawerLinkRef : undefined}
                  type="button"
                  onClick={() => handleMobileNav(index)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`press-target flex items-center justify-between rounded-2xl border px-5 py-4 text-start text-2xl font-bold ${
                    isActive
                      ? 'border-signal/60 bg-highlight text-primary'
                      : 'border-line bg-card-bg text-secondary hover:text-primary'
                  }`}
                >
                  <span>{t(key)}</span>
                  <span className="font-mono text-xs text-signal tabular-nums">
                    0{index + 1}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between border-t border-line pt-4">
            <button
              type="button"
              onClick={toggleTheme}
              className="press-target flex h-11 items-center gap-2 rounded-full border border-line px-4 text-sm text-primary"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-signal" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{themeAriaLabel}</span>
            </button>
            <button
              type="button"
              onClick={switchLanguage}
              className="press-target flex h-11 items-center rounded-full bg-primary px-5 font-mono text-xs font-semibold text-primary-foreground"
            >
              {currentLocale === 'en' ? 'عربي' : 'EN'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
