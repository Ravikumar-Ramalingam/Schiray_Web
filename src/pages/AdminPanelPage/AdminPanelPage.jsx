import { useEffect, useId, useMemo, useState } from 'react';
import {
  Alert,
  App as AntdApp,
  Button,
  Card,
  ConfigProvider,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Switch,
  Table,
  Tag,
} from 'antd';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Layers,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Moon,
  PauseCircle,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Trash2,
} from 'lucide-react';
import faviconUrl from '../../images/favicon.svg';
import {
  addRole,
  deleteRole,
  getAllRoles,
  resetRolesToDefault,
  subscribeCareerRoles,
  toggleRoleActive,
  updateRole,
} from '../../services';
import { getAntdTheme } from '../../styles/antdTheme';
import { isPlainLeftClick, navigate } from '../../utils/router';
import './AdminPanelPage.scss';

const ADMIN_AUTH_STORAGE_KEY = 'schiray_admin_auth';
const ADMIN_EMAIL = 'schiray@gmail.com';
const ADMIN_CODE = '1234';

const DEPARTMENT_OPTIONS = [
  { value: 'Hardware', label: 'Hardware' },
  { value: 'Firmware', label: 'Firmware' },
  { value: 'Software', label: 'Software' },
  { value: 'Systems', label: 'Systems' },
];

const TYPE_OPTIONS = [
  { value: 'Full-time', label: 'Full-time' },
  { value: 'Contract', label: 'Contract' },
  { value: 'Internship', label: 'Internship' },
];

const CONSOLE_FEATURES = [
  {
    icon: SlidersHorizontal,
    title: 'Role Lifecycle',
    desc: 'Create, edit, activate, or pause engineering listings.',
  },
  {
    icon: RefreshCw,
    title: 'Live Career Sync',
    desc: 'Changes reflect immediately on /career and the landing page.',
  },
  {
    icon: ShieldCheck,
    title: 'Protected Access',
    desc: 'Session-scoped console isolated from public navigation.',
  },
];

const EMPTY_ROLE_FORM = {
  title: '',
  department: 'Firmware',
  location: 'Hybrid / Lab',
  type: 'Full-time',
  experienceMin: 2,
  experienceMax: 5,
  summary: '',
  stack: '',
  responsibilities: '',
  isActive: true,
};

function parseExperienceRange(value) {
  const raw = String(value ?? '').trim();
  if (!raw) {
    return { experienceMin: null, experienceMax: null };
  }
  const matches = raw.match(/\d+/g);
  if (!matches || matches.length === 0) {
    return { experienceMin: null, experienceMax: null };
  }
  const clamp = (num) => Math.min(50, Math.max(0, Number.parseInt(num, 10)));
  const min = clamp(matches[0]);
  if (matches.length >= 2) {
    const max = clamp(matches[1]);
    return {
      experienceMin: min,
      experienceMax: max >= min ? max : min,
    };
  }
  if (raw.includes('+')) {
    return { experienceMin: min, experienceMax: null };
  }
  return { experienceMin: min, experienceMax: min };
}

function formatExperienceRange(min, max) {
  if (max === null || max === undefined) {
    return `${min}+ years`;
  }
  if (max === min) {
    return `${min} year(s)`;
  }
  return `${min}–${max} years`;
}

function getDocumentTheme() {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function getInitialAuth() {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(ADMIN_AUTH_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function AdminPanelPage({ onNavigate, theme: propTheme, onToggleTheme }) {
  const uid = useId();
  const { message } = AntdApp.useApp();

  const [docTheme, setDocTheme] = useState(getDocumentTheme);
  const [isAuthenticated, setIsAuthenticated] = useState(getInitialAuth);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginCode, setLoginCode] = useState('');
  const [loginError, setLoginError] = useState('');

  // Roles state
  const [roles, setRoles] = useState(() => getAllRoles());
  const [statusBanner, setStatusBanner] = useState('');

  // Add/Edit Modal state
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState(null);
  const [roleForm, setRoleForm] = useState(EMPTY_ROLE_FORM);
  const [formError, setFormError] = useState('');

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

  useEffect(() => {
    return subscribeCareerRoles((updatedRoles) => {
      setRoles(updatedRoles);
    });
  }, []);

  const activeTheme = propTheme === 'light' || propTheme === 'dark' ? propTheme : docTheme;
  const antdThemeConfig = useMemo(() => getAntdTheme(activeTheme), [activeTheme]);

  const stats = useMemo(() => {
    const total = roles.length;
    const active = roles.filter((r) => r.isActive !== false).length;
    const deactivated = total - active;
    return { total, active, deactivated };
  }, [roles]);

  const handleNav = (event, target) => {
    if (!isPlainLeftClick(event)) return;
    event.preventDefault();
    if (typeof onNavigate === 'function') {
      onNavigate(target);
      return;
    }
    navigate(target);
  };

  const handleLoginSubmit = (event) => {
    event.preventDefault();
    const normalizedEmail = loginEmail.trim().toLowerCase();
    const normalizedCode = loginCode.trim();

    if (!normalizedEmail) {
      const msg = 'Please enter your admin email address.';
      setLoginError(msg);
      message.error(msg);
      return;
    }
    if (!normalizedCode || normalizedCode.length !== 4) {
      const msg = 'Please enter your 4-digit access code.';
      setLoginError(msg);
      message.error(msg);
      return;
    }
    if (normalizedEmail !== ADMIN_EMAIL || normalizedCode !== ADMIN_CODE) {
      const msg = 'Invalid email or 4-digit access code.';
      setLoginError(msg);
      message.error(msg);
      return;
    }

    try {
      window.sessionStorage.setItem(ADMIN_AUTH_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    setLoginError('');
    setIsAuthenticated(true);
    message.success('Signed in to Schiray Admin');
  };

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setIsAuthenticated(false);
    setLoginCode('');
    setStatusBanner('');
    message.info('Signed out');
  };

  const openAddModal = () => {
    setEditingRoleId(null);
    setRoleForm(EMPTY_ROLE_FORM);
    setFormError('');
    setRoleModalOpen(true);
  };

  const openEditModal = (role) => {
    const { experienceMin, experienceMax } = parseExperienceRange(role.experience);
    setEditingRoleId(role.id);
    setRoleForm({
      title: role.title || '',
      department: role.department || 'Firmware',
      location: role.location || '',
      type: role.type || 'Full-time',
      experienceMin,
      experienceMax,
      summary: role.summary || '',
      stack: Array.isArray(role.stack) ? role.stack.join(', ') : '',
      responsibilities: Array.isArray(role.responsibilities)
        ? role.responsibilities.join('\n')
        : '',
      isActive: role.isActive !== false,
    });
    setFormError('');
    setRoleModalOpen(true);
  };

  const hasMinExperience =
    typeof roleForm.experienceMin === 'number' && !Number.isNaN(roleForm.experienceMin);
  const hasMaxExperience =
    typeof roleForm.experienceMax === 'number' && !Number.isNaN(roleForm.experienceMax);
  const isExperienceRangeInvalid =
    hasMinExperience &&
    hasMaxExperience &&
    roleForm.experienceMax < roleForm.experienceMin;

  const handleSaveRole = (event) => {
    event.preventDefault();

    const title = roleForm.title.trim();
    const summary = roleForm.summary.trim();
    const location = roleForm.location.trim();

    if (!title) {
      const msg = 'Role title is required.';
      setFormError(msg);
      message.error(msg);
      return;
    }
    if (!hasMinExperience || roleForm.experienceMin < 0) {
      const msg = 'Minimum experience (in years) is required.';
      setFormError(msg);
      message.error(msg);
      return;
    }
    if (isExperienceRangeInvalid) {
      const msg = 'Maximum experience must be greater than or equal to minimum experience.';
      setFormError(msg);
      message.error(msg);
      return;
    }
    if (!summary) {
      const msg = 'Role summary is required.';
      setFormError(msg);
      message.error(msg);
      return;
    }

    const experience = formatExperienceRange(
      roleForm.experienceMin,
      hasMaxExperience ? roleForm.experienceMax : null
    );

    const payload = {
      title,
      department: roleForm.department,
      location: location || 'Hybrid / Lab',
      type: roleForm.type,
      experience,
      summary,
      stack: roleForm.stack
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      responsibilities: roleForm.responsibilities
        .split(/\r?\n/)
        .map((r) => r.trim())
        .filter(Boolean),
      isActive: Boolean(roleForm.isActive),
    };

    if (editingRoleId) {
      updateRole(editingRoleId, payload);
      setStatusBanner(`Updated "${title}".`);
      message.success(`Updated "${title}"`);
    } else {
      addRole(payload);
      setStatusBanner(`Added "${title}".`);
      message.success(`Added "${title}"`);
    }

    setRoleModalOpen(false);
    setFormError('');
  };

  const handleToggleActive = (role) => {
    const updated = toggleRoleActive(role.id);
    if (updated) {
      setStatusBanner(
        `${updated.title} is now ${updated.isActive ? 'Active' : 'Deactivated'}.`
      );
      message.success(updated.isActive ? 'Role activated' : 'Role deactivated');
    }
  };

  const handleDeleteRole = (role) => {
    if (deleteRole(role.id)) {
      setStatusBanner(`Deleted "${role.title}".`);
      message.success(`Deleted "${role.title}"`);
    }
  };

  const handleResetDefaults = () => {
    resetRolesToDefault();
    setStatusBanner('Restored default career roles from careerMock.');
    message.info('Default career roles restored');
  };

  const columns = [
    {
      title: 'Role',
      dataIndex: 'title',
      key: 'title',
      render: (_, record) => (
        <div className="admin-panel__role-cell">
          <div className="admin-panel__role-title">{record.title}</div>
          <div className="admin-panel__role-meta">
            <span>
              <MapPin size={12} aria-hidden="true" />
              {record.location}
            </span>
            <span>
              <Briefcase size={12} aria-hidden="true" />
              {record.type}
            </span>
            <span>
              <Layers size={12} aria-hidden="true" />
              {record.experience}
            </span>
          </div>
        </div>
      ),
    },
    {
      title: 'Department',
      dataIndex: 'department',
      key: 'department',
      width: 130,
      render: (department) => <Tag className="admin-panel__dept-tag">{department}</Tag>,
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'status',
      width: 140,
      render: (isActive) => {
        const active = isActive !== false;
        return (
          <Tag
            color={active ? 'success' : 'default'}
            className={`admin-panel__status-tag ${active ? 'is-active' : 'is-inactive'}`}
          >
            <span className="admin-panel__status-inner">
              {active ? (
                <CheckCircle2 size={12} aria-hidden="true" />
              ) : (
                <PauseCircle size={12} aria-hidden="true" />
              )}
              <span>{active ? 'Active' : 'Deactivated'}</span>
            </span>
          </Tag>
        );
      },
    },
    {
      title: 'Visibility',
      key: 'toggle',
      width: 110,
      render: (_, record) => (
        <Switch
          checked={record.isActive !== false}
          onChange={() => handleToggleActive(record)}
          aria-label={`Toggle ${record.title} active status`}
        />
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 180,
      render: (_, record) => (
        <div className="admin-panel__row-actions">
          <Button
            size="small"
            icon={<Pencil size={13} aria-hidden="true" />}
            onClick={() => openEditModal(record)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Delete role?"
            description={`Remove "${record.title}" permanently?`}
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleDeleteRole(record)}
          >
            <Button
              size="small"
              danger
              icon={<Trash2 size={13} aria-hidden="true" />}
              aria-label={`Delete ${record.title}`}
            >
              Delete
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  const renderUtilityButtons = () => (
    <div className="admin-panel__utility-group">
      <a
        href="/"
        className="admin-panel__utility-btn"
        onClick={(e) => handleNav(e, '/')}
      >
        <ArrowLeft size={14} aria-hidden="true" />
        <span>Back to Site</span>
      </a>
      {typeof onToggleTheme === 'function' && (
        <button
          type="button"
          className="admin-panel__utility-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${activeTheme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {activeTheme === 'dark' ? (
            <Sun size={14} aria-hidden="true" />
          ) : (
            <Moon size={14} aria-hidden="true" />
          )}
          <span>{activeTheme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
      )}
    </div>
  );

  return (
    <ConfigProvider theme={antdThemeConfig}>
      {!isAuthenticated ? (
        <section className="admin-login" aria-labelledby="admin-login-heading">
          <aside className="admin-login__brand-pane">
            <div className="admin-login__brand-grid" aria-hidden="true" />
            <div className="admin-login__brand-content">
              <div className="admin-login__brand-mark">
                <img
                  src={faviconUrl}
                  alt="Schiray"
                  width={44}
                  height={44}
                  className="admin-login__logo"
                />
                <span className="admin-login__brand-eyebrow">INTERNAL OPERATIONS</span>
              </div>

              <div className="admin-login__brand-copy">
                <h1 className="admin-login__brand-title">
                  SCHIRAY
                  <span>Talent Console</span>
                </h1>
                <p className="admin-login__brand-desc">
                  Centralized engineering recruitment workspace for managing active roles across
                  hardware, firmware, software, and systems teams.
                </p>
              </div>

              <ul className="admin-login__features">
                {CONSOLE_FEATURES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title} className="admin-login__feature">
                      <span className="admin-login__feature-icon" aria-hidden="true">
                        <Icon size={16} />
                      </span>
                      <div className="admin-login__feature-text">
                        <strong>{item.title}</strong>
                        <span>{item.desc}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          <main className="admin-login__form-pane">
            <div className="admin-login__floating-bar">{renderUtilityButtons()}</div>

            <div className="admin-login__form-shell">
              <div className="admin-login__form-head">
                <span className="admin-login__console-tag">
                  <Lock size={12} aria-hidden="true" />
                  <span>Admin Authentication</span>
                </span>
                <h2 id="admin-login-heading" className="admin-login__form-title">
                  Sign in to Admin
                </h2>
                <p className="admin-login__form-sub">
                  Enter your administrator email and 4-digit access code.
                </p>
              </div>

              {loginError && (
                <Alert
                  type="error"
                  showIcon
                  icon={<AlertCircle size={15} aria-hidden="true" />}
                  title={loginError}
                  className="admin-panel__alert"
                />
              )}

              <form className="admin-login__form" onSubmit={handleLoginSubmit} noValidate>
                <div className="admin-panel__field">
                  <label htmlFor={`${uid}-email`} className="admin-panel__label">
                    Email
                  </label>
                  <Input
                    id={`${uid}-email`}
                    type="email"
                    size="large"
                    value={loginEmail}
                    onChange={(e) => {
                      setLoginEmail(e.target.value);
                      if (loginError) setLoginError('');
                    }}
                    placeholder="schiray@gmail.com"
                    prefix={<Mail size={15} aria-hidden="true" />}
                    autoComplete="username"
                  />
                </div>

                <div className="admin-panel__field">
                  <label htmlFor={`${uid}-code`} className="admin-panel__label">
                    4-Digit Access Code
                  </label>
                  <Input.OTP
                    id={`${uid}-code`}
                    length={4}
                    size="large"
                    mask
                    inputMode="numeric"
                    formatter={(str) => str.replace(/\D/g, '')}
                    value={loginCode}
                    onChange={(value) => {
                      setLoginCode(value);
                      if (loginError) setLoginError('');
                    }}
                    className="admin-login__otp"
                  />
                </div>

                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  block
                  icon={<LogIn size={16} aria-hidden="true" />}
                  className="admin-login__submit"
                >
                  Continue to Console
                </Button>
              </form>
            </div>
          </main>
        </section>
      ) : (
        <section className="admin-console" aria-labelledby="admin-console-heading">
          <div className="admin-console__shell">
            <div className="admin-console__topbar">
              <div className="admin-console__brand">
                <img
                  src={faviconUrl}
                  alt="Schiray"
                  width={32}
                  height={32}
                  className="admin-console__logo"
                />
                <div className="admin-console__brand-meta">
                  <span className="admin-console__brand-name">SCHIRAY ADMIN</span>
                  <span className="admin-console__brand-sub">Career Operations Console</span>
                </div>
              </div>

              <div className="admin-console__top-actions">
                {renderUtilityButtons()}
                <Button
                  size="small"
                  icon={<LogOut size={14} aria-hidden="true" />}
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </div>
            </div>

            <header className="admin-console__toolbar">
              <div>
                <h1 id="admin-console-heading" className="admin-console__title">
                  Open Engineering Roles
                </h1>
                <p className="admin-console__subtitle">
                  Manage live positions synced with <code>/career</code> and the home careers band.
                </p>
              </div>

              <div className="admin-console__toolbar-actions">
                <Button
                  icon={<ExternalLink size={15} aria-hidden="true" />}
                  onClick={() => navigate('/career')}
                >
                  View Career Page
                </Button>

                <Popconfirm
                  title="Reset roles to default?"
                  description="This restores the original roles from careerMock.json."
                  okText="Reset"
                  cancelText="Cancel"
                  onConfirm={handleResetDefaults}
                >
                  <Button icon={<RotateCcw size={15} aria-hidden="true" />}>
                    Reset Defaults
                  </Button>
                </Popconfirm>

                <Button
                  type="primary"
                  icon={<Plus size={16} aria-hidden="true" />}
                  onClick={openAddModal}
                >
                  Add Role
                </Button>
              </div>
            </header>

            <div className="admin-console__kpis">
              <div className="admin-console__kpi">
                <span className="admin-console__kpi-label">Active Listings</span>
                <strong className="admin-console__kpi-value is-active">
                  {String(stats.active).padStart(2, '0')}
                </strong>
              </div>
              <div className="admin-console__kpi">
                <span className="admin-console__kpi-label">Deactivated</span>
                <strong className="admin-console__kpi-value is-muted">
                  {String(stats.deactivated).padStart(2, '0')}
                </strong>
              </div>
              <div className="admin-console__kpi">
                <span className="admin-console__kpi-label">Total Roles</span>
                <strong className="admin-console__kpi-value">
                  {String(stats.total).padStart(2, '0')}
                </strong>
              </div>
            </div>

            {statusBanner && (
              <Alert
                type="success"
                showIcon
                closable
                icon={<CheckCircle2 size={15} aria-hidden="true" />}
                title={statusBanner}
                onClose={() => setStatusBanner('')}
                className="admin-panel__banner"
              />
            )}

            <Card className="admin-panel__table-card" variant="outlined">
              <Table
                rowKey="id"
                columns={columns}
                dataSource={roles}
                pagination={false}
                scroll={{ x: 760 }}
                className="admin-panel__table"
              />
            </Card>
          </div>
        </section>
      )}

      <Modal
        open={roleModalOpen}
        onCancel={() => setRoleModalOpen(false)}
        footer={null}
        width={640}
        centered
        destroyOnHidden
        className="admin-panel__role-modal"
        bodyProps={{ 'data-lenis-prevent': '' }}
        modalRender={(modal) => <div data-lenis-prevent="">{modal}</div>}
        title={
          <div className="admin-panel__modal-header">
            <span className="admin-login__console-tag">
              {editingRoleId ? 'Edit Engineering Role' : 'New Engineering Role'}
            </span>
            <h2 className="admin-panel__modal-title">
              {editingRoleId ? 'Update Role Details' : 'Create Career Role'}
            </h2>
          </div>
        }
      >
        <form className="admin-panel__modal-form" onSubmit={handleSaveRole} noValidate>
          {formError && (
            <Alert
              type="error"
              showIcon
              icon={<AlertCircle size={15} aria-hidden="true" />}
              title={formError}
              className="admin-panel__alert"
            />
          )}

          <div className="admin-panel__field">
            <label htmlFor={`${uid}-role-title`} className="admin-panel__label">
              Role Title *
            </label>
            <Input
              id={`${uid}-role-title`}
              value={roleForm.title}
              onChange={(e) => {
                setRoleForm((prev) => ({ ...prev, title: e.target.value }));
                if (formError) setFormError('');
              }}
              placeholder="e.g. Embedded Firmware Engineer"
            />
          </div>

          <div className="admin-panel__form-row">
            <div className="admin-panel__field">
              <label htmlFor={`${uid}-role-dept`} className="admin-panel__label">
                Department
              </label>
              <Select
                id={`${uid}-role-dept`}
                value={roleForm.department}
                options={DEPARTMENT_OPTIONS}
                onChange={(value) =>
                  setRoleForm((prev) => ({ ...prev, department: value }))
                }
              />
            </div>

            <div className="admin-panel__field">
              <label htmlFor={`${uid}-role-type`} className="admin-panel__label">
                Employment Type
              </label>
              <Select
                id={`${uid}-role-type`}
                value={roleForm.type}
                options={TYPE_OPTIONS}
                onChange={(value) => setRoleForm((prev) => ({ ...prev, type: value }))}
              />
            </div>
          </div>

          <div className="admin-panel__form-row">
            <div className="admin-panel__field">
              <label htmlFor={`${uid}-role-location`} className="admin-panel__label">
                Location
              </label>
              <Input
                id={`${uid}-role-location`}
                value={roleForm.location}
                onChange={(e) =>
                  setRoleForm((prev) => ({ ...prev, location: e.target.value }))
                }
                placeholder="Hybrid / Lab"
              />
            </div>

            <div className="admin-panel__field">
              <span className="admin-panel__label">Experience (Years) *</span>
              <div className="admin-panel__exp-range">
                <div className="admin-panel__exp-input">
                  <label htmlFor={`${uid}-role-exp-min`} className="admin-panel__sublabel">
                    Min (yrs)
                  </label>
                  <InputNumber
                    id={`${uid}-role-exp-min`}
                    min={0}
                    max={50}
                    precision={0}
                    value={roleForm.experienceMin}
                    status={!hasMinExperience && formError ? 'error' : undefined}
                    onChange={(value) => {
                      setRoleForm((prev) => ({ ...prev, experienceMin: value }));
                      if (formError) setFormError('');
                    }}
                    placeholder="Min (yrs)"
                  />
                </div>
                <div className="admin-panel__exp-input">
                  <label htmlFor={`${uid}-role-exp-max`} className="admin-panel__sublabel">
                    Max (yrs)
                  </label>
                  <InputNumber
                    id={`${uid}-role-exp-max`}
                    min={0}
                    max={50}
                    precision={0}
                    value={roleForm.experienceMax}
                    status={isExperienceRangeInvalid ? 'error' : undefined}
                    onChange={(value) => {
                      setRoleForm((prev) => ({ ...prev, experienceMax: value }));
                      if (formError) setFormError('');
                    }}
                    placeholder="Max (yrs)"
                  />
                </div>
              </div>
              {isExperienceRangeInvalid && (
                <span className="admin-panel__field-error" role="alert">
                  Max years must be greater than or equal to Min years.
                </span>
              )}
            </div>
          </div>

          <div className="admin-panel__field">
            <label htmlFor={`${uid}-role-summary`} className="admin-panel__label">
              Summary *
            </label>
            <Input.TextArea
              id={`${uid}-role-summary`}
              rows={3}
              value={roleForm.summary}
              onChange={(e) => {
                setRoleForm((prev) => ({ ...prev, summary: e.target.value }));
                if (formError) setFormError('');
              }}
              placeholder="Brief overview of what this engineer owns..."
            />
          </div>

          <div className="admin-panel__field">
            <label htmlFor={`${uid}-role-stack`} className="admin-panel__label">
              Tech Stack (comma-separated)
            </label>
            <Input
              id={`${uid}-role-stack`}
              value={roleForm.stack}
              onChange={(e) =>
                setRoleForm((prev) => ({ ...prev, stack: e.target.value }))
              }
              placeholder="C / C++20, FreeRTOS, Zephyr, SPI / I2C / CAN"
            />
          </div>

          <div className="admin-panel__field">
            <label htmlFor={`${uid}-role-resp`} className="admin-panel__label">
              Responsibilities (one per line)
            </label>
            <Input.TextArea
              id={`${uid}-role-resp`}
              rows={4}
              value={roleForm.responsibilities}
              onChange={(e) =>
                setRoleForm((prev) => ({ ...prev, responsibilities: e.target.value }))
              }
              placeholder="Design modular board support packages...&#10;Implement ultra-low-power sleep state machines..."
            />
          </div>

          <div className="admin-panel__switch-row">
            <div>
              <span className="admin-panel__label">Active Listing</span>
              <p className="admin-panel__switch-hint">
                Active roles appear immediately on /career and the landing page.
              </p>
            </div>
            <Switch
              checked={roleForm.isActive}
              onChange={(checked) =>
                setRoleForm((prev) => ({ ...prev, isActive: checked }))
              }
            />
          </div>

          <div className="admin-panel__modal-actions">
            <Button onClick={() => setRoleModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">
              {editingRoleId ? 'Save Changes' : 'Create Role'}
            </Button>
          </div>
        </form>
      </Modal>
    </ConfigProvider>
  );
}
