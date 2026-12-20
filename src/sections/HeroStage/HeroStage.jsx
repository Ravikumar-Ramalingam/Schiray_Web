import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import VistaBackdrop from '../../components/VistaBackdrop';
import './HeroStage.scss';

gsap.registerPlugin(ScrollTrigger);

const ROTATION_MS = 6200;

const SCENARIOS = [
  {
    id: 'outage',
    label: 'Field Outage',
    alertTag: 'PLANT LINE 04 · RS-485 GATEWAY',
    alertText:
      'Line-4 vibration node dropped Modbus link during a 400A motor surge. Power rail brownout suspected.',
    systemLabel: 'Schiray Co-Engineered Node',
    responseText:
      'PMIC hold-up rail bridged the 48 ms dip, DMA ring buffered 1,240 frames to FRAM, and mTLS reconnected cleanly in 310 ms.',
    signalText: 'MODBUS / FRAM BUFFER · 0 PACKETS LOST',
  },
  {
    id: 'scale',
    label: 'Fleet Scale',
    alertTag: 'BLE 5.3 PROVISIONING · FIELD BATCH',
    alertText:
      'Commissioning crew needs to onboard 120 cold-chain sensors across an RF-noisy warehouse before shift change.',
    systemLabel: 'Schiray Edge-to-Cloud',
    responseText:
      'Zero-touch BLE GATT handshake paired all 120 nRF52 nodes in under 4s each—device twins and X.509 certs synced automatically.',
    signalText: 'BLE 5.3 + MQTT TLS 1.3 · 1,284 NODES LIVE',
  },
  {
    id: 'ota',
    label: '3 A.M. OTA',
    alertTag: '03:14 UTC · STAGED FIRMWARE ROLLOUT',
    alertText:
      'Power cut mid-flash on 14 remote solar telemetry units during the v2.4.1 Zephyr kernel update.',
    systemLabel: 'Schiray Signed Bootloader',
    responseText:
      'ECDSA-P256 slot check caught the partial image—hardware watchdog triggered atomic rollback to Slot A with zero bricked nodes.',
    signalText: 'DUAL-BANK BOOT · 100% ROLLBACK SAFE',
  },
];

function navigateFallback(target) {
  if (!target || typeof document === 'undefined') return;
  const el = document.querySelector(target);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export default function HeroStage({ onNavigate }) {
  const sectionRef = useRef(null);
  const windowRef = useRef(null);
  const alertCardRef = useRef(null);
  const systemCardRef = useRef(null);
  const signalPillRef = useRef(null);
  const responseSweepRef = useRef(null);
  const responseTextRef = useRef(null);
  const progressBarRef = useRef(null);
  const quickSettersRef = useRef(null);
  const hasMountedScenarioRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const activeScenario = SCENARIOS[activeIndex];

  const handleNavigate = useCallback(
    (target) => {
      if (typeof onNavigate === 'function') {
        onNavigate(target);
      } else {
        navigateFallback(target);
      }
    },
    [onNavigate]
  );

  // Mount choreography + ScrollTrigger clip-path expansion + pointer quickTo setup
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const windowEl = windowRef.current;
    if (!sectionEl || !windowEl) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      windowEl.style.setProperty('--hero-in', '0px');
      windowEl.style.setProperty('--hero-r', '0px');
      return undefined;
    }

    const ctx = gsap.context(() => {
      const mountTl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      mountTl
        .fromTo(
          '[data-hero-enter="pill"]',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6 }
        )
        .fromTo(
          '[data-hero-line]',
          { yPercent: 115 },
          { yPercent: 0, duration: 0.95, stagger: 0.11 },
          '-=0.35'
        )
        .fromTo(
          '[data-hero-enter="copy"]',
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.68, ease: 'power3.out' },
          '-=0.55'
        )
        .fromTo(
          '[data-hero-enter="actions"]',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' },
          '-=0.45'
        )
        .fromTo(
          '[data-hero-enter="window"]',
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' },
          '-=0.45'
        );

      gsap.to(windowEl, {
        '--hero-in': '0px',
        '--hero-r': '0px',
        ease: 'none',
        scrollTrigger: {
          trigger: windowEl,
          start: 'top 84%',
          end: 'top 18%',
          scrub: 0.6,
        },
      });

      const finePointer = window.matchMedia('(pointer: fine)').matches;
      if (finePointer) {
        const vistaDriftEl = windowEl.querySelector('[data-vista-drift]');
        const makeParallax = (el, duration = 0.75) =>
          el
            ? {
                x: gsap.quickTo(el, 'x', { duration, ease: 'power3.out' }),
                y: gsap.quickTo(el, 'y', { duration, ease: 'power3.out' }),
              }
            : null;

        quickSettersRef.current = {
          backdrop: makeParallax(vistaDriftEl, 0.9),
          alert: makeParallax(alertCardRef.current, 0.7),
          system: makeParallax(systemCardRef.current, 0.65),
          signal: makeParallax(signalPillRef.current, 0.8),
        };
      }
    }, sectionEl);

    return () => {
      quickSettersRef.current = null;
      ctx.revert();
    };
  }, []);

  // Auto-rotation progress underline + scenario advancement (pauses on hover)
  useEffect(() => {
    const barEl = progressBarRef.current;
    if (!barEl) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      gsap.set(barEl, { scaleX: 1 });
      return undefined;
    }

    if (isPaused) {
      gsap.killTweensOf(barEl);
      return undefined;
    }

    const tween = gsap.fromTo(
      barEl,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: ROTATION_MS / 1000,
        ease: 'none',
        onComplete: () => {
          setActiveIndex((prev) => (prev + 1) % SCENARIOS.length);
        },
      }
    );

    return () => {
      tween.kill();
    };
  }, [activeIndex, isPaused]);

  // GSAP solid hairline sweep -> response text when switching scenarios
  useEffect(() => {
    const sweepEl = responseSweepRef.current;
    const textEl = responseTextRef.current;
    if (!sweepEl || !textEl) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !hasMountedScenarioRef.current) {
      hasMountedScenarioRef.current = true;
      gsap.set(sweepEl, { autoAlpha: 0, display: 'none' });
      gsap.set(textEl, { autoAlpha: 1, y: 0 });
      return undefined;
    }

    const tl = gsap.timeline();
    const sweepBars = sweepEl.querySelectorAll('.hero-stage__sweep-fill');

    tl.set(textEl, { autoAlpha: 0, y: 8 })
      .set(sweepEl, { display: 'flex', autoAlpha: 1 })
      .fromTo(
        sweepBars,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          duration: 0.24,
          stagger: 0.05,
          ease: 'power2.out',
        }
      )
      .to(sweepEl, {
        autoAlpha: 0,
        duration: 0.14,
        ease: 'power2.in',
      })
      .set(sweepEl, { display: 'none' })
      .to(textEl, {
        autoAlpha: 1,
        y: 0,
        duration: 0.34,
        ease: 'power3.out',
      });

    return () => {
      tl.kill();
    };
  }, [activeIndex]);

  const handleWindowPointerMove = useCallback((event) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    const setters = quickSettersRef.current;
    const winEl = windowRef.current;
    if (!setters || !winEl) return;

    const rect = winEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;

    setters.backdrop?.x(-nx * 24);
    setters.backdrop?.y(-ny * 16);
    setters.alert?.x(nx * 16);
    setters.alert?.y(ny * 10);
    setters.system?.x(-nx * 14);
    setters.system?.y(-ny * 10);
    setters.signal?.x(nx * 10);
    setters.signal?.y(ny * 8);
  }, []);

  const handleWindowPointerLeave = useCallback(() => {
    const setters = quickSettersRef.current;
    if (!setters) return;
    Object.values(setters).forEach((item) => {
      item?.x(0);
      item?.y(0);
    });
  }, []);

  const handleSelectScenario = (index) => {
    setActiveIndex(index);
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="hero-stage"
      aria-label="Schiray Technologies Hero"
    >
      <div className="hero-stage__editorial">
        <button
          type="button"
          className="hero-stage__announcement"
          data-hero-enter="pill"
          onClick={() => handleNavigate('#architecture')}
        >
          <span className="hero-stage__ping" aria-hidden="true">
            <span className="hero-stage__ping-ring" />
            <span className="hero-stage__ping-dot" />
          </span>
          <span className="hero-stage__announcement-text">
            Full-Stack Embedded, Wireless &amp; IoT Engineering
          </span>
          <ArrowRight size={14} className="hero-stage__announcement-arrow" aria-hidden="true" />
        </button>

        <h1 className="hero-stage__title">
          <span className="hero-stage__line-mask">
            <span className="hero-stage__title-line" data-hero-line>
              One engineering roof.
            </span>
          </span>
          <span className="hero-stage__line-mask">
            <span
              className="hero-stage__title-line hero-stage__title-line--italic"
              data-hero-line
            >
              Zero hand-off seams.
            </span>
          </span>
        </h1>

        <p className="hero-stage__subtitle" data-hero-enter="copy">
          Custom schematics, deterministic RTOS firmware, wireless links, companion apps,
          and signed OTA fleets—co-engineered by one unified team.
        </p>

        <div className="hero-stage__actions" data-hero-enter="actions">
          <button
            type="button"
            className="hero-stage__cta-primary"
            onClick={() => handleNavigate('#/enquiry')}
          >
            <span className="hero-stage__roll-wrap" aria-hidden="true">
              <span className="hero-stage__roll-track">
                <span>Start a Project</span>
                <span>Start a Project</span>
              </span>
            </span>
            <span className="hero-stage__sr-only">Start a Project</span>
            <ArrowRight size={15} className="hero-stage__cta-arrow" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="hero-stage__cta-secondary"
            onClick={() => handleNavigate('#architecture')}
          >
            <span>Explore Architecture</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={windowRef}
        className="hero-stage__window"
        data-hero-enter="window"
        onPointerMove={handleWindowPointerMove}
        onPointerLeave={handleWindowPointerLeave}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <VistaBackdrop variant="dawn" className="hero-stage__vista">
          <div className="hero-stage__vista-inner">
            <div className="hero-stage__topbar">
              <div className="hero-stage__telemetry-badge">
                <span className="hero-stage__live-dot" aria-hidden="true" />
                <span>LIVE FLEET · 1,284 CONNECTED NODES</span>
              </div>
            </div>

            <div className="hero-stage__cards-stage">
              <article
                ref={alertCardRef}
                className="hero-stage__card hero-stage__card--alert"
                aria-label="Field telemetry alert"
              >
                <div className="hero-stage__card-head">
                  <span className="hero-stage__ember-dot" aria-hidden="true" />
                  <span className="hero-stage__card-tag">{activeScenario.alertTag}</span>
                </div>
                <p className="hero-stage__alert-copy">{activeScenario.alertText}</p>
              </article>

              <article
                ref={systemCardRef}
                className="hero-stage__card hero-stage__card--system"
                aria-live="polite"
                aria-label="Schiray system response"
              >
                <div className="hero-stage__system-head">
                  <span className="hero-stage__teal-dot" aria-hidden="true" />
                  <span className="hero-stage__system-name">
                    {activeScenario.systemLabel}
                  </span>
                  <span className="hero-stage__system-badge">VERIFIED</span>
                </div>

                <div className="hero-stage__response-wrap">
                  <div
                    ref={responseSweepRef}
                    className="hero-stage__response-sweep"
                    aria-hidden="true"
                  >
                    <span className="hero-stage__sweep-track hero-stage__sweep-track--wide">
                      <span className="hero-stage__sweep-fill" />
                    </span>
                    <span className="hero-stage__sweep-track hero-stage__sweep-track--mid">
                      <span className="hero-stage__sweep-fill" />
                    </span>
                  </div>
                  <p ref={responseTextRef} className="hero-stage__system-copy">
                    {activeScenario.responseText}
                  </p>
                </div>

                <button
                  type="button"
                  className="hero-stage__system-link"
                  onClick={() => handleNavigate('#architecture')}
                >
                  <span>See architecture</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </article>

              <div
                ref={signalPillRef}
                className="hero-stage__signal-pill"
                aria-label="Live edge signal status"
              >
                <span className="hero-stage__eq" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                </span>
                <span className="hero-stage__signal-label">
                  {activeScenario.signalText}
                </span>
              </div>
            </div>

            <div className="hero-stage__switcher-wrap">
              <div
                className="hero-stage__switcher"
                role="tablist"
                aria-label="Schiray engineering scenarios"
              >
                {SCENARIOS.map((scenario, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={scenario.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`hero-stage__tab ${isActive ? 'is-active' : ''}`}
                      onClick={() => handleSelectScenario(idx)}
                      onFocus={() => setIsPaused(true)}
                      onBlur={() => setIsPaused(false)}
                    >
                      <span>{scenario.label}</span>
                    </button>
                  );
                })}
                <span className="hero-stage__progress-track" aria-hidden="true">
                  <span ref={progressBarRef} className="hero-stage__progress-fill" />
                </span>
              </div>
            </div>
          </div>
        </VistaBackdrop>
      </div>
    </section>
  );
}
