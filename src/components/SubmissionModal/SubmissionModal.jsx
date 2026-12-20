import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import './SubmissionModal.scss';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled') && el.getClientRects().length > 0
  );
}

export function SubmissionModal({
  open = false,
  kicker = '',
  title = '',
  subtitle = '',
  insertMessage = '',
  receipt = [],
  primaryLabel = 'Done',
  secondaryAction = null,
  onClose,
}) {
  const titleId = useId();
  const kickerId = useId();
  const subtitleId = useId();

  const overlayRef = useRef(null);
  const backdropRef = useRef(null);
  const cardRef = useRef(null);
  const primaryBtnRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const receiptRows = Array.isArray(receipt)
    ? receipt.filter((row) => Boolean(row && row.label && row.value))
    : [];

  const hasSecondaryAction = Boolean(secondaryAction && secondaryAction.label);

  /* Body overflow lock, focus capture/restore, and Escape + Tab focus trap */
  useEffect(() => {
    if (!open || typeof document === 'undefined') return undefined;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const initialFocusTarget =
      primaryBtnRef.current || closeBtnRef.current || cardRef.current;
    initialFocusTarget?.focus?.({ preventScroll: true });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }

      if (event.key !== 'Tab') return;

      const cardEl = cardRef.current;
      if (!cardEl) return;

      const focusables = getFocusableElements(cardEl);
      if (focusables.length === 0) {
        event.preventDefault();
        cardEl.focus({ preventScroll: true });
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !cardEl.contains(active)) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        }
      } else if (active === last || !cardEl.contains(active)) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;

      const prevFocus = previousFocusRef.current;
      previousFocusRef.current = null;
      if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function') {
        prevFocus.focus({ preventScroll: true });
      }
    };
  }, [open]);

  /* GSAP entrance animation with reduced-motion guard and context cleanup */
  useEffect(() => {
    if (!open || typeof window === 'undefined') return undefined;
    const overlayEl = overlayRef.current;
    const backdropEl = backdropRef.current;
    const cardEl = cardRef.current;
    if (!overlayEl || !backdropEl || !cardEl) return undefined;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      gsap.set([backdropEl, cardEl], { clearProps: 'transform,opacity,visibility' });
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        backdropEl,
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          duration: 0.28,
          ease: 'power2.out',
          clearProps: 'opacity,visibility',
        }
      );

      gsap.fromTo(
        cardEl,
        { y: 18, scale: 0.94, autoAlpha: 0 },
        {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.44,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
        }
      );
    }, overlayRef);

    return () => {
      ctx.revert();
    };
  }, [open]);

  if (!open || typeof document === 'undefined') {
    return null;
  }

  const labelledBy = title ? titleId : kicker ? kickerId : undefined;
  const describedBy = subtitle ? subtitleId : undefined;

  const handleCloseClick = () => {
    onCloseRef.current?.();
  };

  const handleViewportClick = (event) => {
    if (event.target === event.currentTarget) {
      handleCloseClick();
    }
  };

  return createPortal(
    <div
      ref={overlayRef}
      className="submission-modal"
      data-lenis-prevent
    >
      <div
        ref={backdropRef}
        className="submission-modal__backdrop"
        aria-hidden="true"
        onClick={handleCloseClick}
      />

      <div
        className="submission-modal__viewport"
        onClick={handleViewportClick}
      >
        <div
          ref={cardRef}
          className="submission-modal__card"
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelledBy}
          aria-label={!labelledBy ? 'Submission confirmed' : undefined}
          aria-describedby={describedBy}
          tabIndex={-1}
        >
          <div className="submission-modal__header">
            <div className="submission-modal__header-main">
              <span className="submission-modal__badge" aria-hidden="true">
                <CheckCircle2 size={20} strokeWidth={2.1} />
              </span>

              {kicker && (
                <div className="submission-modal__kicker-wrap">
                  <span id={kickerId} className="submission-modal__kicker">
                    {kicker}
                  </span>
                </div>
              )}
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              className="submission-modal__close-btn"
              onClick={handleCloseClick}
              aria-label="Close confirmation dialog"
              title="Close"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="submission-modal__body">
            {title && (
              <h2 id={titleId} className="submission-modal__title">
                {title}
              </h2>
            )}

            {subtitle && (
              <p id={subtitleId} className="submission-modal__subtitle">
                {subtitle}
              </p>
            )}

            {insertMessage && (
              <p className="submission-modal__insert-message" role="status">
                <span className="submission-modal__insert-dot" aria-hidden="true" />
                <span>{insertMessage}</span>
              </p>
            )}

            {receiptRows.length > 0 && (
              <dl className="submission-modal__receipt">
                {receiptRows.map((row, index) => (
                  <div
                    key={`${row.label}-${index}`}
                    className="submission-modal__receipt-row"
                  >
                    <dt className="submission-modal__receipt-label">{row.label}</dt>
                    <dd className="submission-modal__receipt-value">{row.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="submission-modal__footer">
            {hasSecondaryAction && (
              secondaryAction.href ? (
                <a
                  href={secondaryAction.href}
                  className="submission-modal__secondary-action"
                  onClick={secondaryAction.onClick}
                >
                  <span>{secondaryAction.label}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  className="submission-modal__secondary-action"
                  onClick={secondaryAction.onClick}
                >
                  <span>{secondaryAction.label}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              )
            )}

            <button
              ref={primaryBtnRef}
              type="button"
              className="rolling-pill rolling-pill--accent submission-modal__primary-btn"
              onClick={handleCloseClick}
            >
              <span className="rolling-pill__clip">
                <span className="rolling-pill__label">{primaryLabel}</span>
                <span className="rolling-pill__label" aria-hidden="true">
                  {primaryLabel}
                </span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default SubmissionModal;
