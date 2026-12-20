import { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Cpu,
  Layers,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { SubmissionModal, ValidationMessage, VistaBackdrop } from '../../components';
import { useEnquiryForm } from '../../hooks';
import { enquiryMock } from '../../mocks';
import { isLiveApiConfigured } from '../../services';
import { DELIVERY_PIPELINE } from '../../data/companyData';
import './EnquiryPage.scss';

const TRACK_DETAILS = [
  {
    id: 'discovery',
    badge: 'Track 01',
    detail: 'Architecture lock, schematic feasibility, BOM strategy & rapid lab proof-of-concept.',
  },
  {
    id: 'production',
    badge: 'Track 02',
    detail: 'Multi-layer Altium PCB, RTOS firmware, BLE/Wi-Fi apps & EVT/DVT factory fixtures.',
  },
  {
    id: 'enterprise',
    badge: 'Track 03',
    detail: 'Hardened fleet telemetry, signed OTA infrastructure, industrial PLC gateways & SLA.',
  },
];

export default function EnquiryPage({ onNavigate }) {
  const pageRef = useRef(null);
  const formRef = useRef(null);
  const uid = useId();

  const budgetsList = enquiryMock?.budgets ?? [];
  const sla = enquiryMock?.responseTemplate?.sla ?? '1 business day';
  const liveApi = isLiveApiConfigured();

  const [selectedTrack, setSelectedTrack] = useState(budgetsList[0] ?? 'Discovery / Prototype');
  const {
    values: enquiryValues,
    errors: enquiryErrors,
    touched: enquiryTouched = {},
    submitAttempts = 0,
    sending: enquirySending,
    done: enquiryDone,
    error: enquiryError,
    result: enquiryResult,
    handleChange,
    handleBlur,
    handleSubmit,
    dismissConfirmation,
  } = useEnquiryForm();

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !pageRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.from('.enquiry-page__reveal', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleNavClick = (event, target) => {
    event.preventDefault();
    if (typeof onNavigate === 'function') {
      onNavigate(target);
      return;
    }
    if (typeof window !== 'undefined') {
      window.location.assign(target);
    }
  };

  useEffect(() => {
    if (submitAttempts <= 0 || !formRef.current) return;

    const invalidControls = Array.from(
      formRef.current.querySelectorAll('input.has-error, textarea.has-error')
    );

    if (invalidControls.length === 0) return;

    invalidControls[0]?.focus?.({ preventScroll: false });

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    gsap.killTweensOf(invalidControls, 'x');
    gsap.fromTo(
      invalidControls,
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
  }, [submitAttempts]);

  const isFieldValid = (field) => {
    const val = String(enquiryValues[field] ?? '').trim();
    return Boolean(enquiryTouched[field] && !enquiryErrors[field] && val.length > 0);
  };

  const messageLength = String(enquiryValues.message ?? '').length;
  const messageCounterTone =
    messageLength > 2000
      ? 'is-over'
      : messageLength > 0 && messageLength < 10
        ? 'is-under'
        : messageLength >= 10
          ? 'is-ready'
          : '';

  return (
    <section ref={pageRef} className="enquiry-page" aria-labelledby="enquiry-page-heading">
      <div className="enquiry-page__container">
        <div className="enquiry-page__topbar enquiry-page__reveal">
          <a
            href="#/"
            className="enquiry-page__back-link"
            onClick={(e) => handleNavClick(e, '#/')}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Overview</span>
          </a>

          <div className="enquiry-page__topbar-right">
            <span
              className={`enquiry-page__mode-badge ${liveApi ? 'is-live' : 'is-mock'}`}
              title={
                liveApi
                  ? 'Connected to configured Schiray Enquiry API'
                  : 'Safe local mock mode — instant receipt without external submission'
              }
            >
              <ShieldCheck size={13} aria-hidden="true" />
              <span>{liveApi ? 'Live API Connected' : 'Safe Mock Mode · Instant Receipt'}</span>
            </span>

            <a
              href="#/career"
              className="enquiry-page__secondary-link"
              onClick={(e) => handleNavClick(e, '#/career')}
            >
              <span>Explore Careers</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="enquiry-page__hero-window enquiry-page__reveal">
          <VistaBackdrop variant="dusk" className="enquiry-page__vista">
            <header className="enquiry-page__hero">
              <span className="ember-kicker enquiry-page__kicker">
                Schiray Engineering Solutions
              </span>

              <h1 id="enquiry-page-heading" className="ember-serif enquiry-page__title">
                Architect your connected product from schematic to fleet.
              </h1>

              <p className="enquiry-page__subtitle">
                Share your hardware targets, firmware stack, connectivity goals, and launch horizon.
                Our principal engineers respond within <strong>{sla}</strong>.
              </p>
            </header>
          </VistaBackdrop>
        </div>

        <div className="enquiry-page__workspace">
          <aside className="enquiry-page__tracks-column enquiry-page__reveal">
            <div className="enquiry-page__panel">
              <div className="enquiry-page__panel-head">
                <Layers size={16} aria-hidden="true" />
                <h2 className="ember-serif">Engagement Tracks</h2>
              </div>
              <p className="enquiry-page__panel-sub">
                Select the engagement stage closest to your product roadmap.
              </p>

              <div className="enquiry-page__tracks-list" role="radiogroup" aria-label="Engagement track">
                {budgetsList.map((budget, index) => {
                  const meta = TRACK_DETAILS[index] ?? TRACK_DETAILS[0];
                  const isActive = selectedTrack === budget;
                  return (
                    <button
                      key={budget}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      className={`enquiry-page__track-card ${isActive ? 'is-active' : ''}`}
                      onClick={() => setSelectedTrack(budget)}
                    >
                      <div className="enquiry-page__track-top">
                        <span className="enquiry-page__track-badge">{meta.badge}</span>
                        <span className="enquiry-page__track-state">
                          {isActive ? 'Selected' : 'Select'}
                        </span>
                      </div>
                      <h3 className="enquiry-page__track-title">{budget}</h3>
                      <p className="enquiry-page__track-desc">{meta.detail}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="enquiry-page__panel">
              <div className="enquiry-page__panel-head">
                <Cpu size={16} aria-hidden="true" />
                <h2 className="ember-serif">5-Gate Engineering Delivery</h2>
              </div>
              <ol className="enquiry-page__gates-list">
                {DELIVERY_PIPELINE.map((item) => (
                  <li key={item.step} className="enquiry-page__gate-item">
                    <span className="enquiry-page__gate-num">{item.step}</span>
                    <div className="enquiry-page__gate-body">
                      <strong>{item.title}</strong>
                      <span>{item.artifact}</span>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="enquiry-page__direct-channel">
                <Mail size={14} aria-hidden="true" />
                <span>
                  Direct architecture desk: <a href="mailto:info@schiray.com">info@schiray.com</a>
                </span>
              </div>
            </div>
          </aside>

          <div className="enquiry-page__form-column enquiry-page__reveal">
            <div className="enquiry-page__form-card">
              <div className="enquiry-page__form-header">
                <div className="enquiry-page__form-header-row">
                  <span className="ember-kicker enquiry-page__form-eyebrow">
                    Project Scoping Brief
                  </span>
                  <span className="enquiry-page__sla-pill">
                    <Clock size={12} aria-hidden="true" />
                    <span>{sla} SLA</span>
                  </span>
                </div>
                <h2 className="ember-serif enquiry-page__form-title">Start a Project Enquiry</h2>
                <p className="enquiry-page__form-sub">
                  Selected Track: <strong>{selectedTrack}</strong>
                </p>
              </div>

              <form
                ref={formRef}
                className="enquiry-page__form"
                autoComplete="off"
                data-shake-key={submitAttempts}
                onSubmit={handleSubmit}
                noValidate
              >
                {enquiryError && (
                    <div className="enquiry-page__alert" role="alert">
                      <AlertCircle size={15} aria-hidden="true" />
                      <span>{enquiryError}</span>
                    </div>
                  )}

                  <div className="enquiry-page__row">
                    <div className="enquiry-page__field">
                      <label htmlFor={`${uid}-firstName`} className="enquiry-page__label">
                        First Name
                      </label>
                      <div className="enquiry-page__control">
                        <input
                          id={`${uid}-firstName`}
                          name="firstName"
                          type="text"
                          autoComplete="off"
                          placeholder="Aarav"
                          value={enquiryValues.firstName}
                          aria-invalid={Boolean(enquiryErrors.firstName)}
                          aria-describedby={
                            enquiryErrors.firstName ? `${uid}-firstName-err` : undefined
                          }
                          className={`enquiry-page__input ${
                            enquiryErrors.firstName
                              ? 'has-error'
                              : isFieldValid('firstName')
                                ? 'is-valid'
                                : ''
                          }`}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        {isFieldValid('firstName') && (
                          <span className="enquiry-page__valid-badge" aria-hidden="true">
                            <CheckCircle2 size={14} />
                          </span>
                        )}
                      </div>
                      <ValidationMessage
                        id={`${uid}-firstName-err`}
                        error={enquiryErrors.firstName}
                        shakeKey={submitAttempts}
                      />
                    </div>

                    <div className="enquiry-page__field">
                      <label htmlFor={`${uid}-lastName`} className="enquiry-page__label">
                        Last Name
                      </label>
                      <div className="enquiry-page__control">
                        <input
                          id={`${uid}-lastName`}
                          name="lastName"
                          type="text"
                          autoComplete="off"
                          placeholder="Mehta"
                          value={enquiryValues.lastName}
                          aria-invalid={Boolean(enquiryErrors.lastName)}
                          aria-describedby={
                            enquiryErrors.lastName ? `${uid}-lastName-err` : undefined
                          }
                          className={`enquiry-page__input ${
                            enquiryErrors.lastName
                              ? 'has-error'
                              : isFieldValid('lastName')
                                ? 'is-valid'
                                : ''
                          }`}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        {isFieldValid('lastName') && (
                          <span className="enquiry-page__valid-badge" aria-hidden="true">
                            <CheckCircle2 size={14} />
                          </span>
                        )}
                      </div>
                      <ValidationMessage
                        id={`${uid}-lastName-err`}
                        error={enquiryErrors.lastName}
                        shakeKey={submitAttempts}
                      />
                    </div>
                  </div>

                  <div className="enquiry-page__row">
                    <div className="enquiry-page__field">
                      <label htmlFor={`${uid}-email`} className="enquiry-page__label">
                        Work Email
                      </label>
                      <div className="enquiry-page__control">
                        <input
                          id={`${uid}-email`}
                          name="email"
                          type="email"
                          autoComplete="off"
                          placeholder="aarav@company.com"
                          value={enquiryValues.email}
                          aria-invalid={Boolean(enquiryErrors.email)}
                          aria-describedby={enquiryErrors.email ? `${uid}-email-err` : undefined}
                          className={`enquiry-page__input ${
                            enquiryErrors.email
                              ? 'has-error'
                              : isFieldValid('email')
                                ? 'is-valid'
                                : ''
                          }`}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        {isFieldValid('email') && (
                          <span className="enquiry-page__valid-badge" aria-hidden="true">
                            <CheckCircle2 size={14} />
                          </span>
                        )}
                      </div>
                      <ValidationMessage
                        id={`${uid}-email-err`}
                        error={enquiryErrors.email}
                        shakeKey={submitAttempts}
                      />
                    </div>

                    <div className="enquiry-page__field">
                      <label htmlFor={`${uid}-company`} className="enquiry-page__label">
                        Company / Organization
                      </label>
                      <div className="enquiry-page__control">
                        <input
                          id={`${uid}-company`}
                          name="company"
                          type="text"
                          autoComplete="off"
                          placeholder="Acme Robotics Pvt. Ltd."
                          value={enquiryValues.company}
                          aria-invalid={Boolean(enquiryErrors.company)}
                          aria-describedby={
                            enquiryErrors.company ? `${uid}-company-err` : undefined
                          }
                          className={`enquiry-page__input ${
                            enquiryErrors.company
                              ? 'has-error'
                              : isFieldValid('company')
                                ? 'is-valid'
                                : ''
                          }`}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        {isFieldValid('company') && (
                          <span className="enquiry-page__valid-badge" aria-hidden="true">
                            <CheckCircle2 size={14} />
                          </span>
                        )}
                      </div>
                      <ValidationMessage
                        id={`${uid}-company-err`}
                        error={enquiryErrors.company}
                        shakeKey={submitAttempts}
                      />
                    </div>
                  </div>

                  <div className="enquiry-page__field">
                    <label htmlFor={`${uid}-message`} className="enquiry-page__label">
                      System Requirements &amp; Project Brief
                    </label>
                    <div className="enquiry-page__control">
                      <textarea
                        id={`${uid}-message`}
                        name="message"
                        rows={5}
                        autoComplete="off"
                        placeholder="Outline sensors, target MCU/radio, mobile/cloud requirements, expected production volume, or certifications..."
                        value={enquiryValues.message}
                        aria-invalid={Boolean(enquiryErrors.message)}
                        aria-describedby={
                          enquiryErrors.message ? `${uid}-message-err` : undefined
                        }
                        className={`enquiry-page__textarea ${
                          enquiryErrors.message
                            ? 'has-error'
                            : isFieldValid('message')
                              ? 'is-valid'
                              : ''
                        }`}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      {isFieldValid('message') && (
                        <span
                          className="enquiry-page__valid-badge enquiry-page__valid-badge--textarea"
                          aria-hidden="true"
                        >
                          <CheckCircle2 size={14} />
                        </span>
                      )}
                    </div>
                    <div className="enquiry-page__field-footer">
                      <ValidationMessage
                        id={`${uid}-message-err`}
                        error={enquiryErrors.message}
                        shakeKey={submitAttempts}
                        className="enquiry-page__field-validation"
                      />
                      <span
                        className={`enquiry-page__char-counter ${messageCounterTone}`}
                        aria-live="polite"
                      >
                        {messageLength} / 2000 · min 10
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={enquirySending}
                    className={`rolling-pill rolling-pill--ember enquiry-page__submit-btn ${
                      enquirySending ? 'is-loading' : ''
                    }`.trim()}
                  >
                    <span className="rolling-pill__track" aria-hidden="true">
                      <span className="rolling-pill__label">
                        {enquirySending ? 'Logging Project Enquiry' : 'Submit Project Enquiry'}
                      </span>
                      <span className="rolling-pill__label">
                        {enquirySending ? 'Logging Project Enquiry' : 'Submit Project Enquiry'}
                      </span>
                    </span>
                    <span className="sr-only">
                      {enquirySending ? 'Logging Project Enquiry' : 'Submit Project Enquiry'}
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <SubmissionModal
        open={Boolean(enquiryDone && enquiryResult)}
        kicker=""
        title="Thank you, your enquiry is on its way"
        subtitle="We have received your enquiry and our engineering team will be in touch shortly."
        insertMessage={enquiryResult?.response || ''}
        receipt={[]}
        primaryLabel="Done"
        onClose={dismissConfirmation}
      />
    </section>
  );
}
