import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Cloud, Cpu, Globe, Radio } from 'lucide-react';
import './PageLoader.scss';

const SERVICE_ICONS = [
  { id: 'embedded-hardware', icon: Cpu, tone: 'amber' },
  { id: 'wireless-rf', icon: Radio, tone: 'ember' },
  { id: 'web-platforms', icon: Globe, tone: 'teal' },
  { id: 'iot-cloud', icon: Cloud, tone: 'amber' },
];

const ICONS_TOTAL_SECONDS = 2.68;
const TOTAL_BOOT_SECONDS = ICONS_TOTAL_SECONDS;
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
  const ambientRef = useRef(null);
  const stageRef = useRef(null);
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
    const ambientEl = ambientRef.current;
    const stageEl = stageRef.current;
    if (!overlayEl || !ambientEl || !stageEl) return undefined;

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
      const ambientIcons = Array.from(
        ambientEl.querySelectorAll('.page-loader__ambient-icon')
      );
      const icons = Array.from(stageEl.querySelectorAll('.page-loader__icon-card'));
      if (icons.length === 0) {
        if (!persist) {
          finish();
        }
        return;
      }

      if (prefersReducedMotion()) {
        gsap.set(ambientIcons, { autoAlpha: 0 });
        gsap.set(icons, { autoAlpha: 0 });
        gsap.set(icons[0], { autoAlpha: 1, scale: 1 });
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

      gsap.set(ambientIcons, { autoAlpha: 0, scale: 0.94, force3D: true });
      gsap.set(icons, { autoAlpha: 0, scale: 0.9, force3D: true });

      /* Continuous very-low-opacity ambient background icon cycle */
      if (ambientIcons.length > 0) {
        const ambientSlot = 0.67;
        const ambientTl = gsap.timeline({ repeat: -1 });
        ambientIcons.forEach((bgIconEl, idx) => {
          const start = idx * ambientSlot;
          ambientTl
            .to(
              bgIconEl,
              {
                autoAlpha: 0.085,
                scale: 1,
                duration: ambientSlot * 0.45,
                ease: 'sine.inOut',
                force3D: true,
              },
              start
            )
            .to(
              bgIconEl,
              {
                autoAlpha: 0,
                scale: 1.04,
                duration: ambientSlot * 0.55,
                ease: 'sine.inOut',
                force3D: true,
              },
              start + ambientSlot * 0.55
            );
        });
      }

      const slotDuration = ICONS_TOTAL_SECONDS / SERVICE_ICONS.length;
      const enterDuration = slotDuration * 0.42;
      const holdDuration = slotDuration * 0.26;
      const leaveDuration = slotDuration * 0.32;

      const tl = gsap.timeline(
        persist ? { repeat: -1 } : { onComplete: finish }
      );

      icons.forEach((iconEl, idx) => {
        const startTime = idx * slotDuration;
        tl.to(
          iconEl,
          {
            autoAlpha: 1,
            scale: 1,
            duration: enterDuration,
            ease: 'power2.out',
            force3D: true,
          },
          startTime
        ).to(
          iconEl,
          {
            autoAlpha: 0,
            scale: 1.04,
            duration: leaveDuration,
            ease: 'sine.inOut',
            force3D: true,
          },
          startTime + enterDuration + holdDuration
        );
      });

      if (!persist) {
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
      <div ref={ambientRef} className="page-loader__ambient" aria-hidden="true">
        {SERVICE_ICONS.map(({ id, icon: IconComponent, tone }) => (
          <div
            key={`ambient-${id}`}
            className={`page-loader__ambient-icon page-loader__ambient-icon--${tone}`}
          >
            <IconComponent size={220} strokeWidth={1.1} />
          </div>
        ))}
      </div>

      <div className="page-loader__content">
        <div ref={stageRef} className="page-loader__stage" aria-hidden="true">
          {SERVICE_ICONS.map(({ id, icon: IconComponent, tone }) => (
            <div
              key={id}
              className={`page-loader__icon-card page-loader__icon-card--${tone}`}
            >
              <IconComponent size={56} strokeWidth={1.6} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PageLoader;
