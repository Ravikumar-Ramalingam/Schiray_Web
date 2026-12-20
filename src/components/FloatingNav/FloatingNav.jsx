import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { COMPANY_INFO } from '../../data/companyData';
import './FloatingNav.scss';

const NAV_ITEMS = [
  { label: 'Architecture', href: '#architecture', code: '01' },
  { label: 'Solutions', href: '#solutions', code: '02' },
  { label: 'Capabilities', href: '#capabilities', code: '03' },
  { label: 'Careers', href: '#/career', code: '04', route: 'career' },
];

function SchirayLogoMark() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      {/* Stacked architectural stone strata + vertical circuit bus */}
      <path
        d="M4.5 7.25L12 4L19.5 7.25L12 10.5L4.5 7.25Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 12L12 15.25L19.5 12"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 16.75L12 20L19.5 16.75"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 4V20"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="12" cy="7.25" r="1.5" fill="var(--accent-ember)" />
      <circle cx="12" cy="15.25" r="1.25" fill="currentColor" />
    </svg>
  );
}

export function FloatingNav({
  theme = 'dark',
  onToggleTheme,
  onNavigate,
  currentPage = 'landing',
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [pillState, setPillState] = useState({
    left: 0,
    width: 0,
    visible: false,
  });

  const linksContainerRef = useRef(null);
  const linkRefs = useRef([]);

  const activeRouteIndex = NAV_ITEMS.findIndex(
    (item) => item.route && item.route === currentPage
  );

  const movePillToIndex = useCallback((index) => {
    const el = linkRefs.current[index];
    if (!el) return;
    setPillState({
      left: el.offsetLeft,
      width: el.offsetWidth,
      visible: true,
    });
  }, []);

  const resetPill = useCallback(() => {
    if (activeRouteIndex >= 0) {
      movePillToIndex(activeRouteIndex);
    } else {
      setPillState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    }
  }, [activeRouteIndex, movePillToIndex]);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      resetPill();
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [resetPill]);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled((window.scrollY || 0) > 18);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth > 860) {
        setMenuOpen(false);
      }
      resetPill();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [resetPill]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [menuOpen]);

  const handleLinkClick = (target) => {
    setMenuOpen(false);
    if (onNavigate) {
      onNavigate(target);
    } else if (target.startsWith('#/')) {
      window.location.hash = target;
    } else {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isDark = theme === 'dark';
  const isCareerPage = currentPage === 'career';
  const isEnquiryPage = currentPage === 'enquiry';

  return (
    <>
      <header
        className={`floating-nav ${isScrolled ? 'is-scrolled' : ''}`.trim()}
      >
        <nav className="floating-nav__inner" aria-label="Primary Navigation">
          <button
            type="button"
            className="floating-nav__brand"
            onClick={() =>
              handleLinkClick(currentPage === 'landing' ? '#hero' : '#/')
            }
            aria-label="Schiray Technologies Home"
          >
            <span className="floating-nav__mark">
              <SchirayLogoMark />
            </span>
            <span className="floating-nav__wordmark">
              Schiray
              <span className="floating-nav__dot" aria-hidden="true" />
            </span>
          </button>

          <div
            ref={linksContainerRef}
            className="floating-nav__links"
            onMouseLeave={resetPill}
          >
            <span
              className={`floating-nav__hover-pill ${
                pillState.visible ? 'is-visible' : ''
              }`}
              style={{
                width: `${pillState.width}px`,
                transform: `translate3d(${pillState.left}px, 0, 0)`,
              }}
              aria-hidden="true"
            />

            {NAV_ITEMS.map((item, index) => {
              const isActive = item.route === 'career' && isCareerPage;
              return (
                <button
                  key={item.href}
                  ref={(el) => {
                    linkRefs.current[index] = el;
                  }}
                  type="button"
                  className={`floating-nav__link ${isActive ? 'is-active' : ''}`}
                  onMouseEnter={() => movePillToIndex(index)}
                  onFocus={() => movePillToIndex(index)}
                  onClick={() => handleLinkClick(item.href)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="floating-nav__actions">
            <button
              type="button"
              className="floating-nav__theme-btn"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Light theme' : 'Dark theme'}
            >
              {isDark ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <button
              type="button"
              className={`rolling-pill rolling-pill--sm rolling-pill--accent floating-nav__cta ${
                isEnquiryPage ? 'is-active' : ''
              }`}
              onClick={() => handleLinkClick('#/enquiry')}
              aria-current={isEnquiryPage ? 'page' : undefined}
            >
              <span className="rolling-pill__clip">
                <span className="rolling-pill__label">Start Project</span>
                <span className="rolling-pill__label" aria-hidden="true">
                  Start Project
                </span>
              </span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="floating-nav__menu-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-editorial-drawer"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </header>

      <div
        id="mobile-editorial-drawer"
        className={`floating-nav__drawer ${menuOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile Navigation"
        aria-hidden={!menuOpen}
      >
        <div className="floating-nav__drawer-inner">
          <div className="floating-nav__drawer-kicker ember-kicker">
            Navigation · Schiray Lab
          </div>

          <div className="floating-nav__drawer-links">
            {NAV_ITEMS.map((item) => {
              const isActive = item.route === 'career' && isCareerPage;
              return (
                <button
                  key={item.href}
                  type="button"
                  className={`floating-nav__drawer-link ${
                    isActive ? 'is-active' : ''
                  }`}
                  onClick={() => handleLinkClick(item.href)}
                  aria-current={isActive ? 'page' : undefined}
                  tabIndex={menuOpen ? 0 : -1}
                >
                  <span className="floating-nav__drawer-link-left">
                    <span className="floating-nav__drawer-index">{item.code}</span>
                    <span className="floating-nav__drawer-display display-heading">
                      {item.label}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={22}
                    className="floating-nav__drawer-arrow"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <div className="floating-nav__drawer-footer">
            <div className="floating-nav__drawer-controls">
              <button
                type="button"
                className="floating-nav__drawer-theme"
                onClick={onToggleTheme}
                tabIndex={menuOpen ? 0 : -1}
              >
                {isDark ? <Sun size={15} /> : <Moon size={15} />}
                <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
              </button>

              <button
                type="button"
                className={`rolling-pill rolling-pill--accent floating-nav__drawer-cta ${
                  isEnquiryPage ? 'is-active' : ''
                }`}
                onClick={() => handleLinkClick('#/enquiry')}
                aria-current={isEnquiryPage ? 'page' : undefined}
                tabIndex={menuOpen ? 0 : -1}
              >
                <span className="rolling-pill__clip">
                  <span className="rolling-pill__label">Start Project</span>
                  <span className="rolling-pill__label" aria-hidden="true">
                    Start Project
                  </span>
                </span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>

            <div className="floating-nav__drawer-meta">
              <span>{COMPANY_INFO.tagline}</span>
              <a
                href={`mailto:${COMPANY_INFO.emails.enquiries}`}
                tabIndex={menuOpen ? 0 : -1}
              >
                {COMPANY_INFO.emails.enquiries}
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default FloatingNav;
