import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Sets up ScrollTrigger reveal and parallax animations within `rootEl`.
 * Returns a cleanup function that reverts the GSAP context.
 */
export function setupSectionAnimations(rootEl) {
  if (typeof window === 'undefined' || !rootEl) {
    return () => {};
  }

  if (prefersReducedMotion()) {
    return () => {};
  }

  const ctx = gsap.context(() => {
    const fadeUps = gsap.utils.toArray('[data-gsap="fade-up"]', rootEl);
    fadeUps.forEach((el) => {
      gsap.from(el, {
        y: 28,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      });
    });

    const staggerGroups = gsap.utils.toArray('[data-gsap="stagger"]', rootEl);
    staggerGroups.forEach((group) => {
      const explicitItems = group.querySelectorAll('[data-gsap-item]');
      const targets =
        explicitItems.length > 0
          ? Array.from(explicitItems)
          : Array.from(group.children);

      if (targets.length === 0) return;

      gsap.from(targets, {
        y: 24,
        opacity: 0,
        duration: 0.68,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top 84%',
          once: true,
        },
      });
    });

    const parallaxEls = gsap.utils.toArray('[data-gsap="parallax"]', rootEl);
    parallaxEls.forEach((el) => {
      const speed = Number(el.dataset.parallaxSpeed ?? -12);
      gsap.to(el, {
        yPercent: Number.isFinite(speed) ? speed : -12,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      });
    });
  }, rootEl);

  return () => {
    ctx.revert();
  };
}
