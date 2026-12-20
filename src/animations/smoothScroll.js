import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance = null;
let tickerCallback = null;

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Initializes Lenis smooth scrolling synchronized with GSAP ScrollTrigger.
 * Returns the Lenis instance, or null when reduced motion is preferred.
 */
export function initButterScroll() {
  if (typeof window === 'undefined') return null;

  if (prefersReducedMotion()) {
    destroyButterScroll();
    return null;
  }

  if (lenisInstance) {
    return lenisInstance;
  }

  lenisInstance = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
  });

  lenisInstance.on('scroll', ScrollTrigger.update);

  tickerCallback = (time) => {
    lenisInstance?.raf(time * 1000);
  };

  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  return lenisInstance;
}

/**
 * Smoothly scrolls to a selector, DOM element, or numeric y-offset.
 */
export function scrollToTarget(target, options = {}) {
  if (typeof window === 'undefined' || target == null) return;

  const isTopTarget = target === 0 || target === '#hero' || target === '#top';
  const defaultOffset = isTopTarget ? 0 : -84;
  const offset = options.offset ?? defaultOffset;

  if (lenisInstance && !prefersReducedMotion()) {
    if (options.immediate && isTopTarget) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
    lenisInstance.scrollTo(target, {
      offset,
      duration: options.duration ?? 1.05,
      immediate: options.immediate ?? false,
      force: options.immediate ? true : (options.force ?? false),
      ...options,
    });
    if (options.immediate && isTopTarget) {
      lenisInstance.reset();
    }
    return;
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: Math.max(0, target + offset), behavior: 'auto' });
    return;
  }

  const element =
    typeof target === 'string' ? document.querySelector(target) : target;

  if (element instanceof Element) {
    const top = element.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
  }
}

/**
 * Pauses Lenis wheel/touch scrolling (e.g., while PageLoader blocks the viewport).
 */
export function pauseButterScroll() {
  lenisInstance?.stop();
}

/**
 * Resumes Lenis smooth scrolling and recalculates document dimensions.
 */
export function resumeButterScroll() {
  if (!lenisInstance) return;
  lenisInstance.start();
  lenisInstance.resize();
}

/**
 * Immediately resets native scroll, Lenis state, and GSAP ScrollTrigger memory to y = 0.
 */
export function resetScrollToTop() {
  if (typeof window === 'undefined') return;

  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  if (document.documentElement) {
    document.documentElement.scrollTop = 0;
  }
  if (document.body) {
    document.body.scrollTop = 0;
  }

  if (lenisInstance) {
    lenisInstance.scrollTo(0, { immediate: true, force: true });
    lenisInstance.reset();
  }

  ScrollTrigger.clearScrollMemory?.('manual');
}

/**
 * Tears down the active Lenis instance and GSAP ticker listener.
 */
export function destroyButterScroll() {
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }

  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}
