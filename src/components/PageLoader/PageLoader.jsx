import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  Cloud,
  Cpu,
  Factory,
  Globe,
  Radio,
  ShieldCheck,
  Smartphone,
  Terminal,
} from 'lucide-react';
import './PageLoader.scss';

const SERVICE_ICONS = [
  { id: 'embedded-hardware', icon: Cpu, tone: 'amber' },
  { id: 'edge-firmware', icon: Terminal, tone: 'teal' },
  { id: 'wireless-rf', icon: Radio, tone: 'ember' },
  { id: 'mobile-apps', icon: Smartphone, tone: 'amber' },
  { id: 'web-platforms', icon: Globe, tone: 'teal' },
  { id: 'iot-cloud', icon: Cloud, tone: 'ember' },
  { id: 'industrial-edge', icon: Factory, tone: 'amber' },
  { id: 'security-ota', icon: ShieldCheck, tone: 'teal' },
];

const TOTAL_BOOT_SECONDS = 4.56;
const EXIT_DURATION_SECONDS = 0.44;
const SAFETY_TIMEOUT_MS = 5250;

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function PageLoader({
  variant = 'fullscreen',
  label = 'Loading view',
  onComplete,
}) {
  const [isDone, setIsDone] = useState(false);

  const overlayRef = useRef(null);
  const stageRef = useRef(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const isFullscreenActive = variant === 'fullscreen' && !isDone;

  useEffect(() => {
    if (!isFullscreenActive) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreenActive]);

  useEffect(() => {
    if (variant !== 'fullscreen' || isDone) return undefined;

    const overlayEl = overlayRef.current;
    const stageEl = stageRef.current;
    if (!overlayEl || !stageEl) return undefined;

    let cancelled = false;

    const finish = () => {
      if (cancelled) return;
      cancelled = true;
      window.clearTimeout(safetyTimeoutId);
      setIsDone(true);
      onCompleteRef.current?.();
    };

    const safetyTimeoutId = window.setTimeout(finish, SAFETY_TIMEOUT_MS);

    const ctx = gsap.context(() => {
      const icons = Array.from(stageEl.querySelectorAll('.page-loader__icon-card'));
      if (icons.length === 0) {
        finish();
        return;
      }

      if (prefersReducedMotion()) {
        gsap.set(icons, { autoAlpha: 0 });
        gsap.set(icons[0], { autoAlpha: 1, scale: 1, z: 0 });
        overlayEl.style.pointerEvents = 'none';
        gsap.to(overlayEl, {
          autoAlpha: 0,
          duration: 0.2,
          ease: 'power1.out',
          onComplete: finish,
        });
        return;
      }

      gsap.set(icons, { autoAlpha: 0, scale: 0.22, z: -280 });

      const slotDuration = TOTAL_BOOT_SECONDS / SERVICE_ICONS.length;
      const enterDuration = slotDuration * 0.42;
      const holdDuration = slotDuration * 0.3;
      const leaveDuration = slotDuration * 0.28;

      const tl = gsap.timeline({
        onComplete: finish,
      });

      icons.forEach((iconEl, idx) => {
        const startTime = idx * slotDuration;
        tl.to(
          iconEl,
          {
            autoAlpha: 1,
            scale: 1,
            z: 0,
            duration: enterDuration,
            ease: 'power3.out',
          },
          startTime
        ).to(
          iconEl,
          {
            autoAlpha: 0,
            scale: 1.18,
            z: 80,
            duration: leaveDuration,
            ease: 'power2.in',
          },
          startTime + enterDuration + holdDuration
        );
      });

      tl.set(overlayEl, { pointerEvents: 'none' }, TOTAL_BOOT_SECONDS).to(
        overlayEl,
        {
          autoAlpha: 0,
          duration: EXIT_DURATION_SECONDS,
          ease: 'power2.inOut',
        },
        TOTAL_BOOT_SECONDS
      );
    }, overlayRef);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimeoutId);
      ctx.revert();
    };
  }, [variant, isDone]);

  if (variant === 'inline') {
    return (
      <div
        className="page-loader page-loader--inline min-h-[70vh]"
        role="status"
        aria-live="polite"
        aria-label={label}
      >
        <div className="page-loader__card">
          <span className="page-loader__inline-label">{label}</span>

          <div className="page-loader__sweep-track" aria-hidden="true">
            <span className="page-loader__sweep-bar" />
          </div>
        </div>
      </div>
    );
  }

  if (isDone) {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      className="page-loader page-loader--fullscreen"
      role="status"
      aria-live="polite"
      aria-label="Loading application"
    >
      <div className="page-loader__content">
        <div ref={stageRef} className="page-loader__stage" aria-hidden="true">
          {SERVICE_ICONS.map(({ id, icon: IconComponent, tone }) => (
            <div
              key={id}
              className={`page-loader__icon-card page-loader__icon-card--${tone}`}
            >
              <IconComponent size={54} strokeWidth={1.6} />
            </div>
          ))}
        </div>

        <span className="page-loader__wordmark">SCHIRAY</span>
      </div>
    </div>
  );
}

export default PageLoader;
