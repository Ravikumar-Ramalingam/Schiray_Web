import { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  CircuitBoard,
  Clock,
  Cloud,
  Cpu,
  Factory,
  FileText,
  Layers,
  MapPin,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { SubmissionModal, ValidationMessage, VistaBackdrop } from '../../components';
import { useCareerForm } from '../../hooks';
import { careerMock } from '../../mocks';
import { isLiveApiConfigured } from '../../services';
import { scrollToTarget } from '../../animations/smoothScroll';
import './CareerPage.scss';

const ROLE_ICON_MAP = {
  'embedded-firmware': Cpu,
  'hardware-pcb': CircuitBoard,
  'mobile-app': Smartphone,
  'iot-cloud': Cloud,
  'test-validation': ShieldCheck,
  'industrial-automation': Factory,
};

export default function CareerPage({ roleSlug = '', onNavigate }) {
  const pageRef = useRef(null);
  const formCardRef = useRef(null);
  const formRef = useRef(null);
  const fileInputRef = useRef(null);
  const uid = useId();

  const roles = careerMock?.roles ?? [];
  const departments = careerMock?.departments ?? ['All', 'Hardware', 'Firmware', 'Software', 'Systems'];
  const sla = careerMock?.responseTemplate?.sla ?? '48 hours';
  const liveApi = isLiveApiConfigured();

  const [activeDepartment, setActiveDepartment] = useState('All');
  const [selectedRoleId, setSelectedRoleId] = useState('');

  const matchedRoleFromSlug = roleSlug
    ? roles.find((r) => r.slug === roleSlug || r.id === roleSlug)
    : null;

  const filteredRoles =
    activeDepartment === 'All'
      ? roles
      : roles.filter((role) => role.department === activeDepartment);

  const activeRole =
    (selectedRoleId ? roles.find((r) => r.id === selectedRoleId) : null) ??
    matchedRoleFromSlug ??
    filteredRoles[0] ??
    roles[0] ??
    null;

  const {
    values: careerValues,
    errors: careerErrors,
    touched: careerTouched = {},
    submitAttempts = 0,
    sending: careerSending,
    done: careerDone,
    error: careerError,
    result: careerResult,
    handleChange,
    handleBlur,
    setFieldValue,
    validateResumeFile,
    handleSubmit,
    dismissConfirmation,
  } = useCareerForm(activeRole?.title ?? '');

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !pageRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.from('.career-page__reveal', {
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

  const handleSelectRoleCard = (role) => {
    setSelectedRoleId(role.id);
    setFieldValue('position', role.title);
    if (typeof window !== 'undefined' && role.slug) {
      window.history.replaceState(null, '', `#/career/${role.slug}`);
    }
  };

  const handleApplyToActiveRole = () => {
    if (activeRole) {
      setFieldValue('position', activeRole.title);
    }
    if (formCardRef.current) {
      scrollToTarget(formCardRef.current, { offset: -96 });
    }
  };

  const handleResumePick = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (typeof validateResumeFile === 'function') {
      validateResumeFile(file);
    } else {
      const lowerName = file.name.toLowerCase();
      const isLocallyValid =
        (lowerName.endsWith('.pdf') ||
          lowerName.endsWith('.doc') ||
          lowerName.endsWith('.docx')) &&
        file.size <= 5 * 1024 * 1024 &&
        file.name.length <= 180;

      if (isLocallyValid) {
        setFieldValue('resumeName', file.name);
        handleBlur?.({ target: { name: 'resumeName', value: file.name } });
      }
    }

    event.target.value = '';
  };

  const handleFormSubmit = async (event) => {
    const response = await handleSubmit(event);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    return response;
  };

  useEffect(() => {
    if (submitAttempts <= 0 || !formRef.current) return;

    const invalidControls = Array.from(
      formRef.current.querySelectorAll('input.has-error, select.has-error, textarea.has-error')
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
    const val = String(careerValues[field] ?? '').trim();
    return Boolean(careerTouched[field] && !careerErrors[field] && val.length > 0);
  };

  const messageLength = String(careerValues.message ?? '').length;
  const messageCounterTone =
    messageLength > 2000
      ? 'is-over'
      : messageLength > 0 && messageLength < 10
        ? 'is-under'
        : messageLength >= 10
          ? 'is-ready'
          : '';

  const getDepartmentCount = (dept) =>
    dept === 'All' ? roles.length : roles.filter((r) => r.department === dept).length;

  const ActiveRoleIcon = activeRole ? (ROLE_ICON_MAP[activeRole.id] ?? Briefcase) : Briefcase;

  return (
    <section ref={pageRef} className="career-page" aria-labelledby="career-page-heading">
      <div className="career-page__container">
        <div className="career-page__topbar career-page__reveal">
          <a
            href="#/"
            className="career-page__back-link"
            onClick={(e) => handleNavClick(e, '#/')}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Overview</span>
          </a>

          <div className="career-page__topbar-right">
            <span
              className={`career-page__mode-badge ${liveApi ? 'is-live' : 'is-mock'}`}
              title={
                liveApi
                  ? 'Connected to configured Schiray Careers API'
                  : 'Safe local mock mode — instant receipt without external submission'
              }
            >
              <ShieldCheck size={13} aria-hidden="true" />
              <span>{liveApi ? 'Live API Connected' : 'Safe Mock Mode · Instant Receipt'}</span>
            </span>

            <a
              href="#/enquiry"
              className="career-page__secondary-link"
              onClick={(e) => handleNavClick(e, '#/enquiry')}
            >
              <span>Start a Project</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="career-page__hero-window career-page__reveal">
          <VistaBackdrop variant="dawn" className="career-page__vista">
            <header className="career-page__hero">
              <span className="ember-kicker career-page__kicker">Schiray Talent Engineering</span>

              <h1 id="career-page-heading" className="ember-serif career-page__title">
                Build hardware, firmware, and cloud systems under one roof.
              </h1>

              <p className="career-page__subtitle">
                We operate as a single lab where PCB layout engineers, RTOS firmware architects,
                mobile developers, and cloud teams ship together without vendor seams.
              </p>

              <div className="career-page__stats">
                <div className="career-page__stat-pill">
                  <Briefcase size={14} aria-hidden="true" />
                  <span>{String(roles.length).padStart(2, '0')} Open Engineering Roles</span>
                </div>
                <div className="career-page__stat-pill">
                  <Clock size={14} aria-hidden="true" />
                  <span>Direct Lead Review · {sla} SLA</span>
                </div>
                <div className="career-page__stat-pill">
                  <Layers size={14} aria-hidden="true" />
                  <span>Silicon · RTOS · Wireless · Cloud</span>
                </div>
              </div>
            </header>
          </VistaBackdrop>
        </div>

        <div className="career-page__filter-bar career-page__reveal">
          <div
            className="career-page__filters"
            role="group"
            aria-label="Filter open roles by department"
          >
            {departments.map((dept) => {
              const isActive = activeDepartment === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  aria-pressed={isActive}
                  className={`career-page__filter-pill ${isActive ? 'is-active' : ''}`}
                  onClick={() => setActiveDepartment(dept)}
                >
                  <span>{dept}</span>
                  <span className="career-page__filter-count">{getDepartmentCount(dept)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="career-page__workspace">
          <div className="career-page__roles-column career-page__reveal">
            <div className="career-page__roles-list" role="list" aria-label="Open roles">
              {filteredRoles.map((role) => {
                const RoleIcon = ROLE_ICON_MAP[role.id] ?? Briefcase;
                const isSelected = activeRole?.id === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    role="listitem"
                    aria-current={isSelected ? 'true' : undefined}
                    className={`career-page__role-item ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => handleSelectRoleCard(role)}
                  >
                    <div className="career-page__role-item-head">
                      <span className="career-page__role-icon" aria-hidden="true">
                        <RoleIcon size={17} />
                      </span>
                      <div className="career-page__role-meta">
                        <span className="career-page__role-dept">{role.department}</span>
                        <h2 className="career-page__role-title">{role.title}</h2>
                      </div>
                      <span className="career-page__role-loc">
                        <MapPin size={12} aria-hidden="true" />
                        <span>{role.location}</span>
                      </span>
                    </div>

                    <p className="career-page__role-summary">{role.summary}</p>

                    <div className="career-page__role-tags">
                      {(role.stack ?? []).slice(0, 4).map((tech) => (
                        <span key={tech} className="career-page__tag">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {activeRole && (
              <aside className="career-page__detail-drawer" aria-label="Selected role specification">
                <div className="career-page__detail-header">
                  <div className="career-page__detail-badge">
                    <ActiveRoleIcon size={16} aria-hidden="true" />
                    <span>{activeRole.department}</span>
                    <span className="career-page__detail-sep">·</span>
                    <span>{activeRole.type}</span>
                    <span className="career-page__detail-sep">·</span>
                    <span>{activeRole.experience}</span>
                  </div>
                  <h2 className="ember-serif career-page__detail-title">{activeRole.title}</h2>
                  <p className="career-page__detail-summary">{activeRole.summary}</p>
                </div>

                {Array.isArray(activeRole.responsibilities) &&
                  activeRole.responsibilities.length > 0 && (
                    <div className="career-page__detail-block">
                      <h3 className="career-page__detail-label">Core Engineering Ownership</h3>
                      <ul className="career-page__resp-list">
                        {activeRole.responsibilities.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                <div className="career-page__detail-block">
                  <h3 className="career-page__detail-label">Technical Environment</h3>
                  <div className="career-page__detail-stack">
                    {(activeRole.stack ?? []).map((tech) => (
                      <span key={tech} className="career-page__tag career-page__tag--accent">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="career-page__detail-footer">
                  <span className="career-page__detail-location">
                    <MapPin size={13} aria-hidden="true" />
                    <span>{activeRole.location}</span>
                  </span>
                  <button
                    type="button"
                    className="career-page__detail-apply-btn"
                    onClick={handleApplyToActiveRole}
                  >
                    <span>Apply for {activeRole.title}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </aside>
            )}
          </div>

          <div ref={formCardRef} className="career-page__form-column career-page__reveal">
            <div className="career-page__form-card">
              <div className="career-page__form-header">
                <span className="ember-kicker career-page__form-eyebrow">
                  Direct Engineering Application
                </span>
                <h2 className="ember-serif career-page__form-title">Submit your candidacy</h2>
                <p className="career-page__form-sub">
                  Reviewed directly by Schiray engineering leads (<code>jobs@schiray.com</code>).
                </p>
              </div>

              <form
                ref={formRef}
                className="career-page__form"
                autoComplete="off"
                data-shake-key={submitAttempts}
                onSubmit={handleFormSubmit}
                noValidate
              >
                {careerError && (
                    <div className="career-page__alert" role="alert">
                      <AlertCircle size={15} aria-hidden="true" />
                      <span>{careerError}</span>
                    </div>
                  )}

                  <div className="career-page__field">
                    <label htmlFor={`${uid}-position`} className="career-page__label">
                      Target Role
                    </label>
                    <div className="career-page__control">
                      <select
                        id={`${uid}-position`}
                        name="position"
                        autoComplete="off"
                        value={careerValues.position}
                        aria-invalid={Boolean(careerErrors.position)}
                        aria-describedby={
                          careerErrors.position ? `${uid}-position-err` : undefined
                        }
                        className={`career-page__select ${careerErrors.position
                            ? 'has-error'
                            : isFieldValid('position')
                              ? 'is-valid'
                              : ''
                          }`}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      >
                        {roles.map((role) => (
                          <option key={role.id} value={role.title}>
                            {role.title}
                          </option>
                        ))}
                      </select>
                      {isFieldValid('position') && (
                        <span
                          className="career-page__valid-badge career-page__valid-badge--select"
                          aria-hidden="true"
                        >
                          <CheckCircle2 size={14} />
                        </span>
                      )}
                    </div>
                    <ValidationMessage
                      id={`${uid}-position-err`}
                      error={careerErrors.position}
                      shakeKey={submitAttempts}
                    />
                  </div>

                  <div className="career-page__row">
                    <div className="career-page__field">
                      <label htmlFor={`${uid}-firstName`} className="career-page__label">
                        First Name
                      </label>
                      <div className="career-page__control">
                        <input
                          id={`${uid}-firstName`}
                          name="firstName"
                          type="text"
                          autoComplete="off"
                          placeholder="Maya"
                          value={careerValues.firstName}
                          aria-invalid={Boolean(careerErrors.firstName)}
                          aria-describedby={
                            careerErrors.firstName ? `${uid}-firstName-err` : undefined
                          }
                          className={`career-page__input ${careerErrors.firstName
                              ? 'has-error'
                              : isFieldValid('firstName')
                                ? 'is-valid'
                                : ''
                            }`}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        {isFieldValid('firstName') && (
                          <span className="career-page__valid-badge" aria-hidden="true">
                            <CheckCircle2 size={14} />
                          </span>
                        )}
                      </div>
                      <ValidationMessage
                        id={`${uid}-firstName-err`}
                        error={careerErrors.firstName}
                        shakeKey={submitAttempts}
                      />
                    </div>

                    <div className="career-page__field">
                      <label htmlFor={`${uid}-lastName`} className="career-page__label">
                        Last Name
                      </label>
                      <div className="career-page__control">
                        <input
                          id={`${uid}-lastName`}
                          name="lastName"
                          type="text"
                          autoComplete="off"
                          placeholder="Kulkarni"
                          value={careerValues.lastName}
                          aria-invalid={Boolean(careerErrors.lastName)}
                          aria-describedby={
                            careerErrors.lastName ? `${uid}-lastName-err` : undefined
                          }
                          className={`career-page__input ${careerErrors.lastName
                              ? 'has-error'
                              : isFieldValid('lastName')
                                ? 'is-valid'
                                : ''
                            }`}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        {isFieldValid('lastName') && (
                          <span className="career-page__valid-badge" aria-hidden="true">
                            <CheckCircle2 size={14} />
                          </span>
                        )}
                      </div>
                      <ValidationMessage
                        id={`${uid}-lastName-err`}
                        error={careerErrors.lastName}
                        shakeKey={submitAttempts}
                      />
                    </div>
                  </div>

                  <div className="career-page__field">
                    <label htmlFor={`${uid}-email`} className="career-page__label">
                      Email Address
                    </label>
                    <div className="career-page__control">
                      <input
                        id={`${uid}-email`}
                        name="email"
                        type="email"
                        autoComplete="off"
                        placeholder="maya@domain.dev"
                        value={careerValues.email}
                        aria-invalid={Boolean(careerErrors.email)}
                        aria-describedby={careerErrors.email ? `${uid}-email-err` : undefined}
                        className={`career-page__input ${careerErrors.email
                            ? 'has-error'
                            : isFieldValid('email')
                              ? 'is-valid'
                              : ''
                          }`}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      {isFieldValid('email') && (
                        <span className="career-page__valid-badge" aria-hidden="true">
                          <CheckCircle2 size={14} />
                        </span>
                      )}
                    </div>
                    <ValidationMessage
                      id={`${uid}-email-err`}
                      error={careerErrors.email}
                      shakeKey={submitAttempts}
                    />
                  </div>

                  {/* <div className="career-page__field">
                    <label htmlFor={`${uid}-portfolioUrl`} className="career-page__label">
                      Portfolio / GitHub URL
                    </label>
                    <div className="career-page__control">
                      <input
                        id={`${uid}-portfolioUrl`}
                        name="portfolioUrl"
                        type="url"
                        placeholder="https://github.com/username"
                        value={careerValues.portfolioUrl}
                        aria-invalid={Boolean(careerErrors.portfolioUrl)}
                        aria-describedby={
                          careerErrors.portfolioUrl ? `${uid}-portfolioUrl-err` : undefined
                        }
                        className={`career-page__input ${
                          careerErrors.portfolioUrl
                            ? 'has-error'
                            : isFieldValid('portfolioUrl')
                              ? 'is-valid'
                              : ''
                        }`}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      {isFieldValid('portfolioUrl') && (
                        <span className="career-page__valid-badge" aria-hidden="true">
                          <CheckCircle2 size={14} />
                        </span>
                      )}
                    </div>
                    <ValidationMessage
                      id={`${uid}-portfolioUrl-err`}
                      error={careerErrors.portfolioUrl}
                      shakeKey={submitAttempts}
                    />
                  </div> */}

                  <div className="career-page__field">
                    <label htmlFor={`${uid}-resumeName`} className="career-page__label">
                      Resume / CV Reference
                    </label>
                    <div className="career-page__file-row">
                      <div className="career-page__control career-page__control--grow">
                        <input
                          id={`${uid}-resumeName`}
                          name="resumeName"
                          type="text"
                          autoComplete="off"
                          placeholder="maya-kulkarni-cv.pdf"
                          value={careerValues.resumeName}
                          aria-invalid={Boolean(careerErrors.resumeName)}
                          aria-describedby={
                            careerErrors.resumeName ? `${uid}-resumeName-err` : undefined
                          }
                          className={`career-page__input ${careerErrors.resumeName
                              ? 'has-error'
                              : isFieldValid('resumeName')
                                ? 'is-valid'
                                : ''
                            }`}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        {isFieldValid('resumeName') && (
                          <span className="career-page__valid-badge" aria-hidden="true">
                            <CheckCircle2 size={14} />
                          </span>
                        )}
                      </div>
                      <label className="career-page__file-btn">
                        <FileText size={14} aria-hidden="true" />
                        <span>Select file</span>
                        <input
                          ref={fileInputRef}
                          type="file"
                          autoComplete="off"
                          accept=".pdf,.doc,.docx"
                          className="sr-only"
                          onChange={handleResumePick}
                        />
                      </label>
                    </div>
                    <ValidationMessage
                      id={`${uid}-resumeName-err`}
                      error={careerErrors.resumeName}
                      shakeKey={submitAttempts}
                      showValid={isFieldValid('resumeName')}
                      validMessage="Resume file reference ready"
                    />
                  </div>

                  <div className="career-page__field">
                    <label htmlFor={`${uid}-message`} className="career-page__label">
                      Engineering Background &amp; Highlights
                    </label>
                    <div className="career-page__control">
                      <textarea
                        id={`${uid}-message`}
                        name="message"
                        rows={4}
                        autoComplete="off"
                        placeholder="Share boards brought up, RTOS stacks, shipped wireless apps, or HIL test systems you have owned..."
                        value={careerValues.message}
                        aria-invalid={Boolean(careerErrors.message)}
                        aria-describedby={
                          careerErrors.message ? `${uid}-message-err` : undefined
                        }
                        className={`career-page__textarea ${careerErrors.message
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
                          className="career-page__valid-badge career-page__valid-badge--textarea"
                          aria-hidden="true"
                        >
                          <CheckCircle2 size={14} />
                        </span>
                      )}
                    </div>
                    <div className="career-page__field-footer">
                      <ValidationMessage
                        id={`${uid}-message-err`}
                        error={careerErrors.message}
                        shakeKey={submitAttempts}
                        className="career-page__field-validation"
                      />
                      <span
                        className={`career-page__char-counter ${messageCounterTone}`}
                        aria-live="polite"
                      >
                        {messageLength} / 2000 · min 10
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={careerSending}
                    className={`rolling-pill rolling-pill--ember career-page__submit-btn ${
                      careerSending ? 'is-loading' : ''
                    }`.trim()}
                  >
                    <span className="rolling-pill__track" aria-hidden="true">
                      <span className="rolling-pill__label">
                        {careerSending ? 'Submitting Application' : 'Submit Application'}
                      </span>
                      <span className="rolling-pill__label">
                        {careerSending ? 'Submitting Application' : 'Submit Application'}
                      </span>
                    </span>
                    <span className="sr-only">
                      {careerSending ? 'Submitting Application' : 'Submit Application'}
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <SubmissionModal
        open={Boolean(careerDone && careerResult)}
        kicker=""
        title="Thank you, your application is on its way"
        subtitle="We have received your application and will be in touch if there is a good fit."
        insertMessage={careerResult?.response || ''}
        receipt={[]}
        primaryLabel="Done"
        onClose={dismissConfirmation}
      />
    </section>
  );
}
