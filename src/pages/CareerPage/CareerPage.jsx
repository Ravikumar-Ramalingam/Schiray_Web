import { useEffect, useId, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  Alert,
  App as AntdApp,
  Button,
  Collapse,
  ConfigProvider,
  Input,
  Modal,
  Select,
  Tag,
  Upload,
} from 'antd';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Clock,
  Cpu,
  FileText,
  Layers,
  MapPin,
  Search,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { SubmissionModal, ValidationMessage, VistaBackdrop } from '../../components';
import { useCareerForm } from '../../hooks';
import {
  getActiveRoles,
  getDepartments,
  subscribeCareerRoles,
} from '../../services';
import { getAntdTheme } from '../../styles/antdTheme';
import { isPlainLeftClick, navigate } from '../../utils/router';
import './CareerPage.scss';

function getDocumentTheme() {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

export default function CareerPage({ roleSlug = '', onNavigate, theme: propTheme }) {
  const pageRef = useRef(null);
  const formRef = useRef(null);
  const uid = useId();
  const { message } = AntdApp.useApp();

  const [roles, setRoles] = useState(() => getActiveRoles());
  const departments = useMemo(() => getDepartments(), []);

  useEffect(() => {
    return subscribeCareerRoles(() => {
      setRoles(getActiveRoles());
    });
  }, []);

  const matchedRoleFromSlug = useMemo(
    () =>
      roleSlug
        ? roles.find((r) => r.slug === roleSlug || r.id === roleSlug) ?? null
        : null,
    [roleSlug, roles]
  );

  const [docTheme, setDocTheme] = useState(getDocumentTheme);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [activeRoleKey, setActiveRoleKey] = useState(
    () => matchedRoleFromSlug?.id ?? ''
  );
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [modalRole, setModalRole] = useState(() => matchedRoleFromSlug ?? roles[0] ?? null);

  useEffect(() => {
    if (propTheme === 'light' || propTheme === 'dark') {
      return undefined;
    }
    if (typeof document === 'undefined') return undefined;

    const observer = new MutationObserver(() => {
      setDocTheme(getDocumentTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, [propTheme]);

  const activeTheme = propTheme === 'light' || propTheme === 'dark' ? propTheme : docTheme;
  const antdThemeConfig = useMemo(() => getAntdTheme(activeTheme), [activeTheme]);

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
  } = useCareerForm(modalRole?.title ?? matchedRoleFromSlug?.title ?? roles[0]?.title ?? '');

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
    if (!isPlainLeftClick(event)) return;
    event.preventDefault();
    if (typeof onNavigate === 'function') {
      onNavigate(target);
      return;
    }
    navigate(target);
  };

  const handleCollapseChange = (key) => {
    const nextKey = Array.isArray(key) ? key[0] ?? '' : key ?? '';
    setActiveRoleKey(nextKey);
    const matched = roles.find((r) => r.id === nextKey);
    if (matched?.slug) {
      navigate(`/career/${encodeURIComponent(matched.slug)}`, { replace: true });
    }
  };

  const handleOpenApplyModal = (role) => {
    setModalRole(role);
    setFieldValue('position', role.title);
    setApplyModalOpen(true);
  };

  const handleResumePick = (file) => {
    if (!file) return;

    if (typeof validateResumeFile === 'function') {
      const valid = validateResumeFile(file);
      if (valid === false) {
        message.warning('Please upload a PDF, DOC, or DOCX resume under 5 MB.');
      }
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
      } else {
        message.warning('Please upload a PDF, DOC, or DOCX resume under 5 MB.');
      }
    }
  };

  const handleFormSubmit = async (event) => {
    const response = await handleSubmit(event);
    if (response) {
      setApplyModalOpen(false);
      message.success('Application submitted successfully');
    } else {
      message.error('Please review the highlighted fields and try again.');
    }
    return response;
  };

  useEffect(() => {
    if (submitAttempts <= 0 || !formRef.current) return;

    const invalidControls = Array.from(
      formRef.current.querySelectorAll(
        '.has-error, .ant-input-status-error, .ant-select-status-error'
      )
    );

    if (invalidControls.length === 0) return;

    const firstFocusable =
      invalidControls[0].matches('input, select, textarea')
        ? invalidControls[0]
        : invalidControls[0].querySelector('input, select, textarea') || invalidControls[0];
    firstFocusable?.focus?.({ preventScroll: false });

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

  const trimmedSearch = searchQuery.trim().toLowerCase();
  const isFiltered = Boolean(trimmedSearch) || departmentFilter !== 'All';

  const filteredRoles = useMemo(() => {
    const tokens = trimmedSearch ? trimmedSearch.split(/\s+/).filter(Boolean) : [];

    return roles.filter((role) => {
      if (departmentFilter !== 'All' && role.department !== departmentFilter) {
        return false;
      }
      if (tokens.length === 0) {
        return true;
      }

      const searchable = [
        role.title,
        role.department,
        role.location,
        role.type,
        role.experience,
        role.summary,
        ...(Array.isArray(role.stack) ? role.stack : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return tokens.every((token) => searchable.includes(token));
    });
  }, [roles, departmentFilter, trimmedSearch]);

  const roleCountLabel = isFiltered
    ? `${filteredRoles.length} matching ${filteredRoles.length === 1 ? 'role' : 'roles'}`
    : `${roles.length} ${roles.length === 1 ? 'role' : 'roles'}`;

  const handleClearFilters = () => {
    setSearchQuery('');
    setDepartmentFilter('All');
  };

  const collapseItems = filteredRoles.map((role) => ({
    key: role.id,
    label: <span className="career-page__collapse-title">{role.title}</span>,
    children: (
      <div className="career-page__panel">
        <div className="career-page__panel-meta">
          <span className="career-page__meta-item">
            <Layers size={14} aria-hidden="true" />
            <span>{role.department}</span>
          </span>
          <span className="career-page__meta-item">
            <MapPin size={14} aria-hidden="true" />
            <span>{role.location}</span>
          </span>
          <span className="career-page__meta-item">
            <Clock size={14} aria-hidden="true" />
            <span>{role.type}</span>
          </span>
          <span className="career-page__meta-item">
            <Briefcase size={14} aria-hidden="true" />
            <span>{role.experience}</span>
          </span>
        </div>

        <p className="career-page__panel-summary">{role.summary}</p>

        {Array.isArray(role.stack) && role.stack.length > 0 && (
          <div className="career-page__panel-block">
            <h3 className="career-page__panel-label">Technical Environment</h3>
            <div className="career-page__panel-stack">
              {role.stack.map((tech) => (
                <Tag key={tech} className="career-page__stack-tag">
                  {tech}
                </Tag>
              ))}
            </div>
          </div>
        )}

        {Array.isArray(role.responsibilities) && role.responsibilities.length > 0 && (
          <div className="career-page__panel-block">
            <h3 className="career-page__panel-label">Core Engineering Ownership</h3>
            <ul className="career-page__resp-list">
              {role.responsibilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="career-page__panel-footer">
          <Button
            type="primary"
            size="large"
            className="career-page__apply-btn"
            onClick={() => handleOpenApplyModal(role)}
          >
            <span>Apply Now</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Button>
        </div>
      </div>
    ),
  }));

  return (
    <ConfigProvider theme={antdThemeConfig}>
      <section ref={pageRef} className="career-page" aria-labelledby="career-page-heading">
        <div className="career-page__container">
          <div className="career-page__topbar career-page__reveal">
            <a
              href="/"
              className="career-page__back-link"
              onClick={(e) => handleNavClick(e, '/')}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Back to Overview</span>
            </a>
          </div>

          <div className="career-page__hero-window career-page__reveal">
            <VistaBackdrop variant="dawn" className="career-page__vista">
              <header className="career-page__hero">
                <div className="career-page__hero-main">
                  <span className="career-page__hero-eyebrow">
                    <Cpu size={13} aria-hidden="true" />
                    <span>Schiray Engineering Lab</span>
                  </span>

                  <h1 id="career-page-heading" className="ember-serif career-page__title">
                    Build hardware, firmware, and cloud systems under one roof.
                  </h1>

                  <p className="career-page__subtitle">
                    We operate as a single lab where PCB layout engineers, RTOS firmware architects,
                    mobile developers, and cloud teams ship together without vendor seams.
                  </p>
                </div>

                <div className="career-page__highlights" aria-label="How Schiray teams work">
                  <div className="career-page__highlight-item">
                    <Layers size={15} className="career-page__highlight-icon" aria-hidden="true" />
                    <div className="career-page__highlight-copy">
                      <span className="career-page__highlight-title">Full-Stack Ownership</span>
                      <span className="career-page__highlight-desc">
                        Silicon, RTOS, mobile &amp; cloud in one team
                      </span>
                    </div>
                  </div>
                  <div className="career-page__highlight-item">
                    <Wrench size={15} className="career-page__highlight-icon" aria-hidden="true" />
                    <div className="career-page__highlight-copy">
                      <span className="career-page__highlight-title">Direct Lab Access</span>
                      <span className="career-page__highlight-desc">
                        On-site EVT/DVT bring-up &amp; HIL benches
                      </span>
                    </div>
                  </div>
                  <div className="career-page__highlight-item">
                    <ShieldCheck
                      size={15}
                      className="career-page__highlight-icon"
                      aria-hidden="true"
                    />
                    <div className="career-page__highlight-copy">
                      <span className="career-page__highlight-title">Lead-Reviewed Hiring</span>
                      <span className="career-page__highlight-desc">
                        Direct technical review, zero agency layers
                      </span>
                    </div>
                  </div>
                </div>
              </header>
            </VistaBackdrop>
          </div>

          <div className="career-page__filter-bar career-page__reveal" role="search">
            <div className="career-page__filter-controls">
              <Input
                allowClear
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                prefix={<Search size={16} className="career-page__search-icon" aria-hidden="true" />}
                placeholder="Search roles, skills, or keywords..."
                aria-label="Search open engineering roles"
                className="career-page__search-input"
              />
              <Select
                value={departmentFilter}
                onChange={setDepartmentFilter}
                aria-label="Filter roles by department"
                className="career-page__dept-select"
                options={departments.map((dept) => ({
                  value: dept,
                  label: dept === 'All' ? 'All Teams' : dept,
                }))}
              />
            </div>
            <span className="career-page__role-count" aria-live="polite">
              {roleCountLabel}
            </span>
          </div>

          <div className="career-page__accordion-wrap career-page__reveal">
            {collapseItems.length > 0 ? (
              <Collapse
                accordion
                activeKey={activeRoleKey ? [activeRoleKey] : []}
                onChange={handleCollapseChange}
                expandIconPosition="end"
                expandIcon={({ isActive }) => (
                  <ChevronDown
                    size={18}
                    className={`career-page__collapse-chevron ${isActive ? 'is-active' : ''}`}
                    aria-hidden="true"
                  />
                )}
                items={collapseItems}
                className="career-page__collapse"
              />
            ) : (
              <div className="career-page__empty-state" role="status">
                <Search size={24} className="career-page__empty-icon" aria-hidden="true" />
                <h2 className="career-page__empty-title">No matching roles found</h2>
                <p className="career-page__empty-desc">
                  Try another keyword, stack, or team filter to view open positions.
                </p>
                <Button
                  type="default"
                  onClick={handleClearFilters}
                  className="career-page__clear-btn"
                >
                  Clear search
                </Button>
              </div>
            )}
          </div>
        </div>

        <Modal
          open={applyModalOpen}
          onCancel={() => setApplyModalOpen(false)}
          footer={null}
          width={640}
          centered
          destroyOnHidden={false}
          className="career-page__apply-modal"
          bodyProps={{ 'data-lenis-prevent': '' }}
          modalRender={(modal) => <div data-lenis-prevent="">{modal}</div>}
          title={
            <div className="career-page__modal-header">
              <span className="ember-kicker career-page__form-eyebrow">
                Direct Engineering Application
              </span>
              <h2 className="ember-serif career-page__form-title">
                {modalRole?.title || careerValues.position || 'Submit your candidacy'}
              </h2>
              <p className="career-page__form-sub">
                Reviewed directly by Schiray engineering leads (<code>jobs@schiray.com</code>).
              </p>
            </div>
          }
        >
          <form
            ref={formRef}
            className="career-page__form"
            autoComplete="off"
            data-shake-key={submitAttempts}
            onSubmit={handleFormSubmit}
            noValidate
          >
            {careerError && (
              <Alert
                type="error"
                showIcon
                icon={<AlertCircle size={15} aria-hidden="true" />}
                title={careerError}
                className="career-page__alert"
              />
            )}

            <div className="career-page__field">
              <label htmlFor={`${uid}-position`} className="career-page__label">
                Target Role
              </label>
              <div className="career-page__control">
                <Select
                  id={`${uid}-position`}
                  value={careerValues.position}
                  options={roles.map((role) => ({
                    value: role.title,
                    label: role.title,
                  }))}
                  status={careerErrors.position ? 'error' : undefined}
                  aria-invalid={Boolean(careerErrors.position)}
                  aria-describedby={
                    careerErrors.position ? `${uid}-position-err` : undefined
                  }
                  className={`career-page__antd-select ${
                    careerErrors.position
                      ? 'has-error'
                      : isFieldValid('position')
                        ? 'is-valid'
                        : ''
                  }`}
                  onChange={(value) => handleChange({ target: { name: 'position', value } })}
                  onBlur={() =>
                    handleBlur({ target: { name: 'position', value: careerValues.position } })
                  }
                />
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
                  <Input
                    id={`${uid}-firstName`}
                    name="firstName"
                    type="text"
                    autoComplete="off"
                    placeholder="Maya"
                    value={careerValues.firstName}
                    status={careerErrors.firstName ? 'error' : undefined}
                    aria-invalid={Boolean(careerErrors.firstName)}
                    aria-describedby={
                      careerErrors.firstName ? `${uid}-firstName-err` : undefined
                    }
                    className={`career-page__antd-input ${
                      careerErrors.firstName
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
                  <Input
                    id={`${uid}-lastName`}
                    name="lastName"
                    type="text"
                    autoComplete="off"
                    placeholder="Kulkarni"
                    value={careerValues.lastName}
                    status={careerErrors.lastName ? 'error' : undefined}
                    aria-invalid={Boolean(careerErrors.lastName)}
                    aria-describedby={
                      careerErrors.lastName ? `${uid}-lastName-err` : undefined
                    }
                    className={`career-page__antd-input ${
                      careerErrors.lastName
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
                <Input
                  id={`${uid}-email`}
                  name="email"
                  type="email"
                  autoComplete="off"
                  placeholder="maya@domain.dev"
                  value={careerValues.email}
                  status={careerErrors.email ? 'error' : undefined}
                  aria-invalid={Boolean(careerErrors.email)}
                  aria-describedby={careerErrors.email ? `${uid}-email-err` : undefined}
                  className={`career-page__antd-input ${
                    careerErrors.email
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

            <div className="career-page__field">
              <label htmlFor={`${uid}-resumeName`} className="career-page__label">
                Resume / CV Reference
              </label>
              <div className="career-page__file-row">
                <div className="career-page__control career-page__control--grow">
                  <Input
                    id={`${uid}-resumeName`}
                    name="resumeName"
                    type="text"
                    autoComplete="off"
                    placeholder="maya-kulkarni-cv.pdf"
                    value={careerValues.resumeName}
                    status={careerErrors.resumeName ? 'error' : undefined}
                    aria-invalid={Boolean(careerErrors.resumeName)}
                    aria-describedby={
                      careerErrors.resumeName ? `${uid}-resumeName-err` : undefined
                    }
                    className={`career-page__antd-input ${
                      careerErrors.resumeName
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
                <Upload
                  accept=".pdf,.doc,.docx"
                  showUploadList={false}
                  maxCount={1}
                  beforeUpload={(file) => {
                    handleResumePick(file);
                    return false;
                  }}
                >
                  <Button
                    type="default"
                    icon={<FileText size={14} aria-hidden="true" />}
                    className="career-page__file-btn"
                  >
                    Select file
                  </Button>
                </Upload>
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
                <Input.TextArea
                  id={`${uid}-message`}
                  name="message"
                  rows={4}
                  autoComplete="off"
                  placeholder="Share boards brought up, RTOS stacks, shipped wireless apps, or HIL test systems you have owned..."
                  value={careerValues.message}
                  status={careerErrors.message ? 'error' : undefined}
                  aria-invalid={Boolean(careerErrors.message)}
                  aria-describedby={
                    careerErrors.message ? `${uid}-message-err` : undefined
                  }
                  className={`career-page__antd-textarea ${
                    careerErrors.message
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

            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={careerSending}
              icon={!careerSending ? <ArrowRight size={16} aria-hidden="true" /> : undefined}
              iconPlacement="end"
              className="career-page__submit-btn"
            >
              {careerSending ? 'Submitting Application' : 'Submit Application'}
            </Button>
          </form>
        </Modal>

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
    </ConfigProvider>
  );
}
