'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initScroll, scrollToTarget } from '@/engine/scroll';
import { ParticleCanvas } from '@/components/ParticleCanvas';
import { MagneticCursor } from '@/components/MagneticCursor';
import { FloatingNavbar } from '@/components/FloatingNavbar';
import { HeroSection } from '@/components/sections/HeroSection';
import { ServicesSection } from '@/components/sections/ServicesSection';
import { SkillsSection } from '@/components/sections/SkillsSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { ContactSection } from '@/components/sections/ContactSection';

const sections = ['hero', 'services', 'skills', 'projects', 'contact'] as const;

export default function HomePage() {
  const locale = useLocale();
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
    const destroyScroll = initScroll();
    return destroyScroll;
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(raf);
  }, [locale]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = sections.indexOf(
              entry.target.id as (typeof sections)[number],
            );
            if (index !== -1) {
              setActiveSection(index);
            }
          }
        });
      },
      { threshold: 0.35 },
    );

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleNavClick = (index: number) => {
    setActiveSection(index);
    const id = sections[index];
    if (id) {
      scrollToTarget(`#${id}`);
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* Pure White Light / Obsidian Dark Backdrop + Subtle Particle Canvas */}
      <div className="studio-backdrop fixed inset-0 z-0 pointer-events-none" aria-hidden="true" />
      <ParticleCanvas />

      {/* Fine-Pointer Magnetic Follower (preserves native cursor) */}
      <MagneticCursor />

      {/* Navigation */}
      <FloatingNavbar activeSection={activeSection} onNavigate={handleNavClick} />

      {/* Main Content */}
      <main id="main-content" tabIndex={-1} className="relative z-10">
        <HeroSection />
        <ServicesSection />
        <SkillsSection />
        <ProjectsSection />
        <ContactSection />
      </main>
    </div>
  );
}
