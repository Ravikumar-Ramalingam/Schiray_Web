import { useCallback, useEffect, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  BentoCapabilities,
  CareersBand,
  ConversionFooter,
  HeroStage,
  MetricsMarquee,
  PlatformWorkflowTabs,
  StickySystemStory,
} from '../../sections';
import { setupSectionAnimations } from '../../animations/gsapEffects';
import { scrollToTarget } from '../../animations/smoothScroll';
import { careerMock } from '../../mocks';
import { navigate } from '../../utils/router';
import './LandingPage.scss';

function resolveRoleSlug(roleInput) {
  if (!roleInput) return '';
  if (typeof roleInput === 'object') {
    return roleInput.slug || roleInput.id || '';
  }

  const normalized = String(roleInput).trim().toLowerCase();
  const matched = (careerMock?.roles ?? []).find(
    (role) =>
      role.slug?.toLowerCase() === normalized ||
      role.id?.toLowerCase() === normalized ||
      role.title?.toLowerCase() === normalized
  );
  return matched?.slug || matched?.id || '';
}

export default function LandingPage({ onNavigate }) {
  const pageRef = useRef(null);

  useEffect(() => {
    let active = true;
    const cleanupAnimations = setupSectionAnimations(pageRef.current);

    const frameId = window.requestAnimationFrame(() => {
      if (active) {
        ScrollTrigger.refresh();
      }
    });

    document.fonts?.ready?.then(() => {
      if (active) {
        ScrollTrigger.refresh();
      }
    });

    return () => {
      active = false;
      window.cancelAnimationFrame(frameId);
      cleanupAnimations();
    };
  }, []);

  const handleSelectRole = useCallback(
    (roleInput) => {
      const slug = resolveRoleSlug(roleInput);
      const target = slug ? `/career/${encodeURIComponent(slug)}` : '/career';

      if (typeof onNavigate === 'function') {
        onNavigate(target);
        return;
      }

      if (typeof window !== 'undefined') {
        navigate(target);
        scrollToTarget(0, { immediate: true });
      }
    },
    [onNavigate]
  );

  return (
    <div ref={pageRef} className="landing-page">
      <HeroStage onNavigate={onNavigate} />
      <MetricsMarquee />
      <StickySystemStory />
      <PlatformWorkflowTabs />
      <BentoCapabilities />
      <CareersBand onSelectRole={handleSelectRole} onNavigate={onNavigate} />
      <ConversionFooter onNavigate={onNavigate} />
    </div>
  );
}
