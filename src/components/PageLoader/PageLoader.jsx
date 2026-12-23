import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import './PageLoader.scss';

const SCHIRAY_LOGO_PATH =
  'M 2 15 C 30 5 60 0 86 0 C 118 0 152 6 176 16 L 176 57 C 176 66 175 72 173 77 Q 148 81 122 84 L 122 86 L 154 120 L 68 73 L 70 71 L 151 56 L 151 37 C 130 29 108 26 88 26 C 68 26 42 30 25 37 L 26 67 L 150 131 L 150 134 C 140 158 119 178 94 190 Q 87 194 80 189 C 68 181 49 167 35 148 C 24 132 12 114 8 95 L 86 167 L 89 167 L 119 141 L 5 82 C 3 77 0 68 0 55 L 0 18 Q 0 15 2 15 Z';

const DRAW_DURATION_SECONDS = 1.6;
const FILL_START_SECONDS = 1.45;
const FILL_DURATION_SECONDS = 0.65;
const TOTAL_BOOT_SECONDS = 2.65;
const EXIT_DURATION_SECONDS = 0.32;
const SAFETY_TIMEOUT_MS = 3800;

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

let activeLoaderCount = 0;
let savedBodyOverflow = '';

function acquireBodyScrollLock() {
  if (typeof document === 'undefined') return;
  if (activeLoaderCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  activeLoaderCount += 1;
}

function releaseBodyScrollLock() {
  if (typeof document === 'undefined' || activeLoaderCount === 0) return;
  activeLoaderCount -= 1;
  if (activeLoaderCount === 0) {
    document.body.style.overflow = savedBodyOverflow;
  }
}

export function PageLoader({
  persist = false,
  label = 'Loading application',
  onComplete,
}) {
  const [isDone, setIsDone] = useState(false);

  const overlayRef = useRef(null);
  const logoRef = useRef(null);
  const pathRef = useRef(null);
  const brandTextRef = useRef(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const isActive = persist || !isDone;

  useEffect(() => {
    if (!isActive) return undefined;

    acquireBodyScrollLock();
    return () => {
      releaseBodyScrollLock();
    };
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return undefined;

    const overlayEl = overlayRef.current;
    const logoEl = logoRef.current;
    const pathEl = pathRef.current;
    const brandTextEl = brandTextRef.current;
    if (!overlayEl || !logoEl || !pathEl || !brandTextEl) return undefined;

    let cancelled = false;
    let safetyTimeoutId = 0;

    const finish = () => {
      if (cancelled || persist) return;
      cancelled = true;
      window.clearTimeout(safetyTimeoutId);
      setIsDone(true);
      onCompleteRef.current?.();
    };

    if (!persist) {
      safetyTimeoutId = window.setTimeout(finish, SAFETY_TIMEOUT_MS);
    }

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        gsap.set(logoEl, { autoAlpha: 1 });
        gsap.set(brandTextEl, { autoAlpha: 1, y: 0 });
        gsap.set(pathEl, {
          fillOpacity: 1,
          strokeOpacity: 0,
          strokeDashoffset: 0,
        });

        if (!persist) {
          overlayEl.style.pointerEvents = 'none';
          gsap.to(overlayEl, {
            autoAlpha: 0,
            duration: 0.2,
            ease: 'power1.out',
            onComplete: finish,
          });
        }
        return;
      }

      const totalLength = pathEl.getTotalLength();

      gsap.set(logoEl, { autoAlpha: 1, scale: 1, force3D: true });
      gsap.set(brandTextEl, { autoAlpha: 0, y: 8, force3D: true });
      gsap.set(pathEl, {
        strokeDasharray: totalLength,
        strokeDashoffset: totalLength,
        strokeOpacity: 1,
        fillOpacity: 0,
      });

      const tl = gsap.timeline(
        persist ? { repeat: -1, repeatDelay: 0.25 } : { onComplete: finish }
      );

      /* Step 1: Draw the Schiray emblem outline stroke-by-stroke */
      tl.to(
        pathEl,
        {
          strokeDashoffset: 0,
          duration: DRAW_DURATION_SECONDS,
          ease: 'power2.inOut',
        },
        0
      )
        /* Step 2: Fill the emblem in while fading the stroke out */
        .to(
          pathEl,
          {
            fillOpacity: 1,
            strokeOpacity: 0,
            duration: FILL_DURATION_SECONDS,
            ease: 'power2.out',
          },
          FILL_START_SECONDS
        )
        .to(
          brandTextEl,
          {
            autoAlpha: 1,
            y: 0,
            duration: FILL_DURATION_SECONDS,
            ease: 'power2.out',
            force3D: true,
          },
          FILL_START_SECONDS
        );

      if (persist) {
        tl.to(
          [logoEl, brandTextEl],
          {
            autoAlpha: 0,
            duration: EXIT_DURATION_SECONDS,
            ease: 'sine.inOut',
            force3D: true,
          },
          TOTAL_BOOT_SECONDS
        );
      } else {
        tl.set(overlayEl, { pointerEvents: 'none' }, TOTAL_BOOT_SECONDS).to(
          overlayEl,
          {
            autoAlpha: 0,
            duration: EXIT_DURATION_SECONDS,
            ease: 'sine.inOut',
            force3D: true,
          },
          TOTAL_BOOT_SECONDS
        );
      }
    }, overlayRef);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimeoutId);
      ctx.revert();
    };
  }, [isActive, persist]);

  if (!isActive) {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      className="page-loader page-loader--fullscreen"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="page-loader__content">
        <div ref={logoRef} className="page-loader__logo" aria-hidden="true">
          <svg
            className="page-loader__logo-svg"
            viewBox="-6 -6 188 208"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              ref={pathRef}
              className="page-loader__logo-path"
              d={SCHIRAY_LOGO_PATH}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <span ref={brandTextRef} className="page-loader__brand-text">
          Schiray Technologies
        </span>
      </div>
    </div>
  );
}

export default PageLoader;
