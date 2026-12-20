import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import './ValidationMessage.scss';

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Animated inline validation feedback with smooth CSS grid-row collapse,
 * GSAP entrance & shake pulse, optional valid-state indicator, and reduced-motion support.
 */
export function ValidationMessage({
  id,
  error = '',
  validMessage = '',
  showValid = false,
  shakeKey = 0,
  className = '',
}) {
  const contentRef = useRef(null);
  const wasErrorVisibleRef = useRef(false);
  const wasValidVisibleRef = useRef(false);
  const prevShakeKeyRef = useRef(shakeKey);

  const hasError = Boolean(error);
  const hasValid = !hasError && Boolean(showValid && validMessage);
  const isOpen = hasError || hasValid;

  const [snapshot, setSnapshot] = useState(() => ({
    kind: hasError ? 'error' : hasValid ? 'valid' : 'none',
    text: hasError ? error : hasValid ? validMessage : '',
  }));

  if (hasError && (snapshot.kind !== 'error' || snapshot.text !== error)) {
    setSnapshot({ kind: 'error', text: error });
  } else if (hasValid && (snapshot.kind !== 'valid' || snapshot.text !== validMessage)) {
    setSnapshot({ kind: 'valid', text: validMessage });
  }

  useEffect(() => {
    const el = contentRef.current;
    if (!el) {
      wasErrorVisibleRef.current = hasError;
      wasValidVisibleRef.current = hasValid;
      return;
    }

    const reduced = prefersReducedMotion();

    if (hasError && !wasErrorVisibleRef.current) {
      if (reduced) {
        gsap.set(el, { clearProps: 'all' });
      } else {
        gsap.killTweensOf(el);
        gsap.fromTo(
          el,
          { y: -6, autoAlpha: 0, filter: 'blur(4px)' },
          {
            y: 0,
            autoAlpha: 1,
            filter: 'blur(0px)',
            duration: 0.28,
            ease: 'power3.out',
            clearProps: 'transform,opacity,filter,visibility',
          }
        );
      }
    } else if (hasValid && !wasValidVisibleRef.current) {
      if (reduced) {
        gsap.set(el, { clearProps: 'all' });
      } else {
        gsap.killTweensOf(el);
        gsap.fromTo(
          el,
          { y: -4, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.24,
            ease: 'power2.out',
            clearProps: 'transform,opacity,visibility',
          }
        );
      }
    }

    wasErrorVisibleRef.current = hasError;
    wasValidVisibleRef.current = hasValid;
  }, [hasError, hasValid, error, validMessage]);

  useEffect(() => {
    const el = contentRef.current;
    const prevKey = prevShakeKeyRef.current;
    prevShakeKeyRef.current = shakeKey;

    if (!el || !hasError || shakeKey === prevKey || shakeKey <= 0 || prefersReducedMotion()) {
      return;
    }

    gsap.killTweensOf(el, 'x');
    gsap.fromTo(
      el,
      { x: 0 },
      {
        keyframes: [
          { x: -6, duration: 0.055 },
          { x: 6, duration: 0.055 },
          { x: -4, duration: 0.05 },
          { x: 3, duration: 0.05 },
          { x: 0, duration: 0.06 },
        ],
        ease: 'power2.out',
        clearProps: 'transform',
      }
    );
  }, [shakeKey, hasError]);

  const activeKind = hasError ? 'error' : hasValid ? 'valid' : snapshot.kind;
  const activeText = hasError ? error : hasValid ? validMessage : snapshot.text;

  const rootClassName = [
    'validation-message',
    isOpen ? 'is-open' : '',
    hasError ? 'is-error' : '',
    hasValid ? 'is-valid' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      id={id}
      className={rootClassName}
      role={hasError ? 'alert' : hasValid ? 'status' : undefined}
      aria-live={hasError ? 'assertive' : hasValid ? 'polite' : undefined}
      aria-hidden={!isOpen}
    >
      <div className="validation-message__inner">
        <div ref={contentRef} className="validation-message__content">
          {activeText ? (
            <>
              <span className="validation-message__icon" aria-hidden="true">
                {activeKind === 'valid' ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
              </span>
              <span className="validation-message__text">{activeText}</span>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default ValidationMessage;
