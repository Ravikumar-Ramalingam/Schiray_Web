import { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Mail,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { SubmissionModal, ValidationMessage, VistaBackdrop } from '../../components';
import { validateEmail, validatePersonName } from '../../hooks/useFieldValidation';
import { submitProjectEnquiry } from '../../services/enquiryService';
import './ConversionFooter.scss';

gsap.registerPlugin(ScrollTrigger);

const ASSURANCE_PILLS = [
  { label: 'Signed OTA Ready', icon: ShieldCheck },
  { label: 'Hardware to Cloud', icon: Cpu },
  { label: 'Reply in 1 Business Day', icon: Clock },
];

const FOOTER_COLUMNS = [
  {
    title: 'Architecture',
    links: [
      { label: 'Silicon & Stack', href: '#architecture' },
      { label: 'Live Diagnostics', href: '#solutions' },
      { label: 'Core Capabilities', href: '#capabilities' },
      { label: 'Delivery Metrics', href: '#metrics' },
    ],
  },
  {
    title: 'Company & Careers',
    links: [
      { label: 'Open Roles Band', href: '#careers' },
      { label: 'Full Careers & Specs', href: '#/career' },
      { label: 'Project Enquiry', href: '#/enquiry' },
      { label: 'Direct Contact', href: '#contact' },
    ],
  },
];

function buildQuickCapturePayload(email) {
  const [localPart = '', domainPart = ''] = email.split('@');
  const cleanLocal = localPart
    .replace(/[^a-zA-Z\s'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
  const firstName = !validatePersonName(cleanLocal, 'First name', { min: 2, max: 40 })
    ? cleanLocal
    : 'Project';
  const companyToken = (domainPart.split('.')[0] || '').replace(/[^a-zA-Z0-9-]/g, ' ').trim();
  const company = companyToken.length >= 2 ? companyToken.slice(0, 80) : 'Direct Enquiry';

  return {
    firstName,
    lastName: 'Lead',
    email,
    company,
    message: `Quick project enquiry initiated from landing page capsule for ${email}.`,
  };
}

export default function ConversionFooter({ onNavigate }) {
  const sectionRef = useRef(null);
  const windowClipRef = useRef(null);
  const wordmarkRef = useRef(null);
  const capsuleRef = useRef(null);
  const emailInputRef = useRef(null);
  const sendingRef = useRef(false);
  const mountedRef = useRef(true);
  const uid = useId();

  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !sectionRef.current) {
      return undefined;
    }

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      if (windowClipRef.current) {
        mm.add('(min-width: 641px)', () => {
          gsap.fromTo(
            windowClipRef.current,
            { clipPath: 'inset(12% 9% 12% 9% round 40px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 14px)',
              ease: 'none',
              scrollTrigger: {
                trigger: windowClipRef.current,
                start: 'top 88%',
                end: 'top 28%',
                scrub: 0.7,
              },
            }
          );
        });

        mm.add('(max-width: 640px)', () => {
          gsap.fromTo(
            windowClipRef.current,
            { clipPath: 'inset(6% 4% 6% 4% round 28px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 14px)',
              ease: 'none',
              scrollTrigger: {
                trigger: windowClipRef.current,
                start: 'top 90%',
                end: 'top 42%',
                scrub: 0.6,
              },
            }
          );
        });
      }

      if (wordmarkRef.current) {
        gsap.fromTo(
          wordmarkRef.current,
          { yPercent: 70 },
          {
            yPercent: 0,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.conversion-footer__wordmark-mask',
              start: 'top 96%',
              end: 'bottom 95%',
              scrub: 0.85,
            },
          }
        );
      }
    }, sectionRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const handleNav = (event, href) => {
    event.preventDefault();
    if (typeof onNavigate === 'function') {
      onNavigate(href);
      return;
    }
    if (href.startsWith('#/')) {
      window.location.assign(href);
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const triggerCapsuleShake = () => {
    setShakeKey((prev) => prev + 1);
    emailInputRef.current?.focus?.({ preventScroll: true });

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !capsuleRef.current) return;

    gsap.killTweensOf(capsuleRef.current, 'x');
    gsap.fromTo(
      capsuleRef.current,
      { x: 0 },
      {
        keyframes: [
          { x: -7, duration: 0.055 },
          { x: 7, duration: 0.055 },
          { x: -5, duration: 0.05 },
          { x: 4, duration: 0.05 },
          { x: 0, duration: 0.06 },
        ],
        ease: 'power2.out',
        clearProps: 'transform',
      }
    );
  };

  const handleEmailChange = (event) => {
    const nextValue = event.target.value;
    setEmail(nextValue);
    if (touched || fieldError) {
      setFieldError(validateEmail(nextValue.trim()));
    }
  };

  const handleEmailBlur = () => {
    setTouched(true);
    setFieldError(validateEmail(email.trim()));
  };

  const handleQuickSubmit = async (event) => {
    event.preventDefault();
    if (sendingRef.current) return;

    setTouched(true);
    const trimmed = email.trim();
    const validationError = validateEmail(trimmed);
    if (validationError) {
      setFieldError(validationError);
      triggerCapsuleShake();
      return;
    }

    sendingRef.current = true;
    setSending(true);
    setResult(null);
    setFieldError('');

    try {
      const response = await submitProjectEnquiry(buildQuickCapturePayload(trimmed));
      if (!mountedRef.current) return;
      setResult({ ...response, email: trimmed });
      setEmail('');
      setTouched(false);
      setFieldError('');
      setShakeKey(0);
    } catch (err) {
      if (!mountedRef.current) return;
      setFieldError(err?.message || 'Unable to log request right now. Please try again.');
      triggerCapsuleShake();
    } finally {
      sendingRef.current = false;
      if (mountedRef.current) {
        setSending(false);
      }
    }
  };

  const handleDismissReceipt = () => {
    setResult(null);
    emailInputRef.current?.focus?.({ preventScroll: true });
  };

  const isEmailValid = Boolean(
    touched && !fieldError && email.trim().length > 0 && !validateEmail(email.trim())
  );

  const currentYear = new Date().getFullYear();

  return (
    <footer
      id="contact"
      ref={sectionRef}
      className="conversion-footer"
      aria-labelledby="conversion-heading"
    >
      <div className="conversion-footer__stage">
        <div ref={windowClipRef} className="conversion-footer__window-clip">
          <VistaBackdrop variant="night" className="conversion-footer__window">
            <div className="conversion-footer__window-inner">
              <span className="ember-kicker conversion-footer__kicker">Start a Project</span>

              <h2 id="conversion-heading" className="ember-serif conversion-footer__title">
                One engineering roof.
                <br />
                Zero hand-off seams.
              </h2>

              <p className="conversion-footer__subtitle">
                Drop your work email for a direct architecture follow-up, or open our full scoping
                desk for multi-discipline hardware, firmware, and cloud programs.
              </p>

              <form
                className="conversion-footer__capsule-form"
                autoComplete="off"
                onSubmit={handleQuickSubmit}
                noValidate
              >
                <div
                  ref={capsuleRef}
                  className={`conversion-footer__capsule ${
                    fieldError ? 'has-error' : isEmailValid ? 'is-valid' : ''
                  }`}
                >
                  <label htmlFor={`${uid}-quick-email`} className="sr-only">
                    Work email address
                  </label>
                  <input
                    ref={emailInputRef}
                    id={`${uid}-quick-email`}
                    name="email"
                    type="email"
                    autoComplete="off"
                    placeholder="you@company.com"
                    value={email}
                    aria-invalid={Boolean(fieldError)}
                    aria-describedby={
                      fieldError || isEmailValid ? `${uid}-quick-email-err` : undefined
                    }
                    className="conversion-footer__capsule-input"
                    onChange={handleEmailChange}
                    onBlur={handleEmailBlur}
                  />
                  {isEmailValid && (
                    <span className="conversion-footer__capsule-valid" aria-hidden="true">
                      <CheckCircle2 size={16} />
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={sending}
                    className={`rolling-pill rolling-pill--ember conversion-footer__capsule-btn ${
                      sending ? 'is-loading' : ''
                    }`.trim()}
                  >
                    <span className="rolling-pill__track" aria-hidden="true">
                      <span className="rolling-pill__label">
                        {sending ? 'Logging' : 'Get in touch'}
                      </span>
                      <span className="rolling-pill__label">
                        {sending ? 'Logging' : 'Get in touch'}
                      </span>
                    </span>
                    <span className="sr-only">
                      {sending ? 'Logging project enquiry' : 'Get in touch'}
                    </span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </button>
                </div>

                <ValidationMessage
                  id={`${uid}-quick-email-err`}
                  error={fieldError}
                  shakeKey={shakeKey}
                  showValid={isEmailValid}
                  validMessage="Work email looks good"
                  className="conversion-footer__validation"
                />
              </form>

              <div className="conversion-footer__secondary-routes">
                <a
                  href="#/enquiry"
                  className="conversion-footer__route-link"
                  onClick={(e) => handleNav(e, '#/enquiry')}
                >
                  <span>Rather scope full requirements? Open Project Enquiry</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <span className="conversion-footer__route-sep" aria-hidden="true">
                  ·
                </span>
                <a
                  href="#/career"
                  className="conversion-footer__route-link"
                  onClick={(e) => handleNav(e, '#/career')}
                >
                  <span>Explore Open Roles</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>

              <ul className="conversion-footer__assurances" aria-label="Engineering assurances">
                {ASSURANCE_PILLS.map(({ label, icon: Icon }) => (
                  <li key={label} className="conversion-footer__assurance-pill">
                    <Icon size={13} aria-hidden="true" />
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </VistaBackdrop>
        </div>
      </div>

      <div className="conversion-footer__bottom">
        <div className="conversion-footer__grid">
          <div className="conversion-footer__brand-col">
            <a
              href="#hero"
              className="conversion-footer__brand-lockup"
              onClick={(e) => handleNav(e, '#hero')}
            >
              <span className="conversion-footer__brand-mark" aria-hidden="true">
                <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect
                    x="3"
                    y="4"
                    width="22"
                    height="5"
                    rx="2.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <rect
                    x="6"
                    y="11.5"
                    width="16"
                    height="5"
                    rx="2.5"
                    fill="currentColor"
                    fillOpacity="0.24"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <rect
                    x="3"
                    y="19"
                    width="22"
                    height="5"
                    rx="2.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                </svg>
              </span>
              <span className="conversion-footer__brand-name">Schiray Technologies</span>
            </a>

            <p className="conversion-footer__brand-tagline">
              Custom circuit boards, deterministic firmware, wireless companion apps, and industrial
              cloud telemetry engineered by one unified lab.
            </p>

            <div className="conversion-footer__status-pill">
              <span className="conversion-footer__status-dot" aria-hidden="true" />
              <span>All engineering labs normal</span>
            </div>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <nav key={col.title} className="conversion-footer__nav-col" aria-label={col.title}>
              <span className="conversion-footer__col-title">{col.title}</span>
              <ul className="conversion-footer__col-list">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="conversion-footer__col-link"
                      onClick={(e) => handleNav(e, link.href)}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="conversion-footer__nav-col">
            <span className="conversion-footer__col-title">Direct Channels</span>
            <ul className="conversion-footer__col-list">
              <li>
                <a href="mailto:info@schiray.com" className="conversion-footer__email-chip">
                  <Mail size={13} aria-hidden="true" />
                  <span>info@schiray.com</span>
                </a>
              </li>
              <li>
                <a href="mailto:jobs@schiray.com" className="conversion-footer__email-chip">
                  <Mail size={13} aria-hidden="true" />
                  <span>jobs@schiray.com</span>
                </a>
              </li>
              <li>
                <a
                  href="#/enquiry"
                  className="conversion-footer__col-link"
                  onClick={(e) => handleNav(e, '#/enquiry')}
                >
                  Open Scoping Desk
                </a>
              </li>
              <li>
                <a
                  href="#/career"
                  className="conversion-footer__col-link"
                  onClick={(e) => handleNav(e, '#/career')}
                >
                  Talent Engineering
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="conversion-footer__legal">
          <p className="conversion-footer__copyright">
            &copy; {currentYear} Schiray Technologies. All rights reserved.
          </p>
          <span className="conversion-footer__spec-tag">
            SILICON · RTOS · WIRELESS · CLOUD · ZERO HAND-OFF SEAMS
          </span>
        </div>
      </div>

      <div className="conversion-footer__wordmark-mask" aria-hidden="true">
        <span ref={wordmarkRef} className="conversion-footer__wordmark">
          SCHIRAY
        </span>
      </div>

      <SubmissionModal
        open={Boolean(result)}
        kicker=""
        title="Thank you, your enquiry is on its way"
        subtitle="We have received your enquiry and our engineering team will be in touch shortly."
        insertMessage={result?.response || ''}
        receipt={[]}
        secondaryAction={null}
        onClose={handleDismissReceipt}
      />
    </footer>
  );
}
