import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Activity,
  Check,
  CheckCircle2,
  Cpu,
  FileCode2,
  Play,
  Radio,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Terminal,
} from 'lucide-react';
import { VistaBackdrop } from '../../components/VistaBackdrop';
import './StickySystemStory.scss';

gsap.registerPlugin(ScrollTrigger);

const INTRO_LINES = [
  ['Built', 'for', 'the', 'most'],
  ['complex', 'hardware', 'systems'],
];

const STUDIO_STEPS = [
  {
    id: 'hardware',
    num: '01',
    title: 'Hardware & PCB',
    badge: 'SILICON & COPPER',
    description:
      'Schematic capture, 6-layer impedance-controlled Altium layouts, sequenced power trees, and first-silicon bench bring-up under one roof.',
  },
  {
    id: 'firmware',
    num: '02',
    title: 'Edge Firmware',
    badge: 'RTOS & HAL',
    description:
      'Deterministic FreeRTOS and Zephyr drivers, zero-copy DMA ring buffers, signed bootloaders, and microamp deep-sleep state machines.',
  },
  {
    id: 'simulation',
    num: '03',
    title: 'Stress Simulation',
    badge: 'HIL VALIDATION',
    description:
      'Automated hardware-in-the-loop fault injection, brownout recovery sweeps, and thermal soak verification before EVT/DVT freeze.',
  },
  {
    id: 'deploy',
    num: '04',
    title: 'Fleet & OTA Deploy',
    badge: 'EDGE TO CLOUD',
    description:
      'Multi-protocol wireless provisioning across BLE, Matter, MQTT, and industrial buses paired with staged ECDSA-signed OTA rollouts.',
  },
];

const HW_MODES = ['Schematic', '6L PCB', 'Bring-Up'];

const HW_SPECS = [
  {
    id: 'schdoc',
    filename: 'sensor-node-revC.schdoc',
    meta: '42 nets · 3.3V / 1.8V LDO + Buck',
    readouts: {
      Schematic: { status: 'ERC Clean (0 Warnings)', detail: '3.3V PMIC + STM32U585 + ATECC608B' },
      '6L PCB': { status: '50Ω RF · 90Ω USB Diff', detail: '6-Layer FR408HR · 0.1mm microvias' },
      'Bring-Up': { status: 'Rails Locked · 8.4 mVpp', detail: 'SWD attach OK · 3.9 µA standby' },
    },
  },
  {
    id: 'power',
    filename: 'power-integrity.csv',
    meta: '12 rails sampled · 200 MHz BW',
    readouts: {
      Schematic: { status: 'PDN Target < 18 mΩ', detail: 'Decoupling 0402 X7R array verified' },
      '6L PCB': { status: 'Plane Split 0 Violations', detail: 'Solid GND2 / PWR3 return path' },
      'Bring-Up': { status: 'Load Step +1.2% Peak', detail: 'TX burst 140 mA · zero brownout' },
    },
  },
  {
    id: 'pinmux',
    filename: 'pinmux-stm32.json',
    meta: '64-pin QFN · DMA1/2 mapped',
    readouts: {
      Schematic: { status: 'Pin Conflicts: 0', detail: 'SPI1 IMU · I2C2 Env · UART3 LTE' },
      '6L PCB': { status: 'Length Match ±0.12 mm', detail: 'QSPI flash routed on Top + L4' },
      'Bring-Up': { status: 'HAL Probe Verified', detail: 'All 4 buses ACK @ 16 MHz' },
    },
  },
];

const INITIAL_FW_POLICIES = [
  { id: 'watchdog', label: 'Hardware Watchdog', sub: 'IWDG 400ms window', enabled: true },
  { id: 'bootloader', label: 'Signed Bootloader', sub: 'ECDSA P-256 dual-bank', enabled: true },
  { id: 'dma', label: 'DMA Ring Buffer', sub: 'Zero-copy SPI/ADC', enabled: true },
  { id: 'deepsleep', label: 'Deep-Sleep Guard', sub: 'STOP2 < 4.2 µA', enabled: false },
];

const HIL_EVENTS = [
  { cycle: 84, node: 'NODE_04', msg: 'Brownout recovery 14.2ms', status: 'pass' },
  { cycle: 192, node: 'NODE_19', msg: 'SPI CRC retry · frame recovered', status: 'retry' },
  { cycle: 310, node: 'NODE_07', msg: 'Thermal soak 75°C drift check', status: 'pass' },
  { cycle: 418, node: 'NODE_42', msg: 'RF RSSI dip -84dBm · re-routed', status: 'flagged' },
  { cycle: 500, node: 'FLEET_HIL', msg: '500/500 cycles · 99.6% SLA', status: 'pass' },
];

const DEPLOY_PROTOCOLS = [
  { id: 'ble', label: 'BLE 5.3', detail: 'GATT Provisioning', enabled: true },
  { id: 'matter', label: 'Wi-Fi / Matter', detail: 'Local Thread Mesh', enabled: true },
  { id: 'mqtt', label: 'MQTT Cloud', detail: 'TLS 1.3 Shadow', enabled: true },
  { id: 'fieldbus', label: 'Modbus / CAN', detail: '2.5kV Isolated', enabled: false },
];

const DEPLOY_CHECKLIST = [
  'ECDSA P-256 firmware bundle signed',
  'Canary ring (5% edge nodes) verified',
  'Dual-bank staged OTA rollout active',
  'Cloud shadow & telemetry synced',
];

export default function StickySystemStory() {
  const sectionRef = useRef(null);
  const introRef = useRef(null);
  const canvasGridRef = useRef(null);
  const panelMeasureRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const hilTimerRef = useRef(null);
  const deployTimerRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [cardHeight, setCardHeight] = useState(null);
  const scrollProgressRef = useRef(0);
  const stepFillRefs = useRef([]);

  // Panel 01 state: Hardware & PCB
  const [hwMode, setHwMode] = useState('Schematic');
  const [selectedSpecId, setSelectedSpecId] = useState('schdoc');

  // Panel 02 state: Edge Firmware
  const [fwPolicies, setFwPolicies] = useState(INITIAL_FW_POLICIES);
  const [handoffLatency, setHandoffLatency] = useState(18);

  // Panel 03 state: HIL Stress Simulation
  const [hilRunning, setHilRunning] = useState(false);
  const [hilCycles, setHilCycles] = useState(500);
  const [hilFilter, setHilFilter] = useState('all');

  // Panel 04 state: Fleet & OTA Deploy
  const [protocols, setProtocols] = useState(DEPLOY_PROTOCOLS);
  const [deployStep, setDeployStep] = useState(0);
  const [isDeploying, setIsDeploying] = useState(false);

  const activeStep = STUDIO_STEPS[activeIndex];
  const selectedSpec = useMemo(
    () => HW_SPECS.find((item) => item.id === selectedSpecId) || HW_SPECS[0],
    [selectedSpecId]
  );

  // Update step hairline fills directly on the DOM so scroll frames never re-render React
  const renderStepFills = useCallback((progress, activeIdx) => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 1024;
    const stepCount = STUDIO_STEPS.length;

    for (let idx = 0; idx < stepCount; idx += 1) {
      const node = stepFillRefs.current[idx];
      if (!node) continue;

      let ratio;
      if (isMobile) {
        ratio = idx <= activeIdx ? 1 : 0;
      } else {
        const start = idx / stepCount;
        const span = 1 / stepCount;
        const raw = (progress - start) / span;
        ratio = idx === activeIdx && raw <= 0.08 ? 0.35 : Math.max(0, Math.min(1, raw));
      }
      node.style.transform = `scaleX(${ratio})`;
    }
  }, []);

  useEffect(() => {
    renderStepFills(scrollProgressRef.current, activeIndex);
  }, [activeIndex, renderStepFills]);

  // Smooth card height transition via ResizeObserver
  useEffect(() => {
    const el = panelMeasureRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nextHeight = Math.ceil(entry.contentRect.height);
        if (nextHeight > 0) {
          setCardHeight(nextHeight);
        }
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, [activeIndex]);

  // Clean up simulator timers on unmount
  useEffect(() => {
    return () => {
      if (hilTimerRef.current) window.clearInterval(hilTimerRef.current);
      if (deployTimerRef.current) window.clearInterval(deployTimerRef.current);
    };
  }, []);

  // GSAP word-brightening intro + desktop pinned canvas / mobile matchMedia
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const introEl = introRef.current;
    const canvasGridEl = canvasGridRef.current;
    if (!sectionEl || !introEl || !canvasGridEl) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray('.studio-intro__word', introEl);
      if (words.length > 0) {
        gsap.fromTo(
          words,
          { opacity: 0.14 },
          {
            opacity: 1,
            stagger: 0.12,
            ease: 'none',
            scrollTrigger: {
              trigger: introEl,
              start: 'top 82%',
              end: 'bottom 42%',
              scrub: 0.45,
            },
          }
        );
      }

      const mm = gsap.matchMedia();

      mm.add('(min-width: 1025px)', () => {
        let lastStep = 0;

        const st = ScrollTrigger.create({
          trigger: canvasGridEl,
          start: 'top 92px',
          end: '+=1500',
          pin: true,
          scrub: 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const prog = self.progress;
            scrollProgressRef.current = prog;
            const nextIdx = Math.min(
              STUDIO_STEPS.length - 1,
              Math.floor(prog * STUDIO_STEPS.length)
            );
            if (nextIdx !== lastStep) {
              lastStep = nextIdx;
              setActiveIndex(nextIdx);
            }
            renderStepFills(prog, nextIdx);
          },
        });

        scrollTriggerRef.current = st;

        return () => {
          scrollTriggerRef.current = null;
        };
      });

      mm.add('(max-width: 1024px)', () => {
        scrollTriggerRef.current = null;
      });

      return () => {
        mm.revert();
      };
    }, sectionEl);

    return () => {
      ctx.revert();
    };
  }, [renderStepFills]);

  const handleSelectStep = (idx) => {
    setActiveIndex(idx);
    const st = scrollTriggerRef.current;
    if (st && window.innerWidth > 1024) {
      const targetProgress = (idx + 0.12) / STUDIO_STEPS.length;
      const targetY = st.start + (st.end - st.start) * Math.min(0.96, targetProgress);
      scrollProgressRef.current = targetProgress;
      renderStepFills(targetProgress, idx);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    } else {
      const targetProgress = (idx + 1) / STUDIO_STEPS.length;
      scrollProgressRef.current = targetProgress;
      renderStepFills(targetProgress, idx);
    }
  };

  const toggleFwPolicy = (id) => {
    setFwPolicies((prev) =>
      prev.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item))
    );
  };

  const handleRunHil = () => {
    if (hilTimerRef.current) {
      window.clearInterval(hilTimerRef.current);
      hilTimerRef.current = null;
    }

    setHilRunning(true);
    setHilCycles(0);

    let current = 0;
    hilTimerRef.current = window.setInterval(() => {
      current = Math.min(500, current + 25);
      setHilCycles(current);
      if (current >= 500) {
        window.clearInterval(hilTimerRef.current);
        hilTimerRef.current = null;
        setHilRunning(false);
      }
    }, 65);
  };

  const toggleProtocol = (id) => {
    setProtocols((prev) =>
      prev.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item))
    );
  };

  const handleDeployFleet = () => {
    if (deployTimerRef.current) {
      window.clearInterval(deployTimerRef.current);
      deployTimerRef.current = null;
    }

    setIsDeploying(true);
    setDeployStep(1);

    let step = 1;
    deployTimerRef.current = window.setInterval(() => {
      step += 1;
      setDeployStep(step);
      if (step >= DEPLOY_CHECKLIST.length) {
        window.clearInterval(deployTimerRef.current);
        deployTimerRef.current = null;
        setIsDeploying(false);
      }
    }, 380);
  };

  // Derived telemetry values for panels 02 and 03
  const enabledPoliciesCount = fwPolicies.filter((p) => p.enabled).length;
  const sleepEstimate = fwPolicies.find((p) => p.id === 'deepsleep')?.enabled
    ? '3.8 µA'
    : '18.4 µA';
  const hilProgressPct = Math.round((hilCycles / 500) * 100);
  const hilPassed = Math.round(hilCycles * 0.972);
  const hilRetried = Math.round(hilCycles * 0.024);
  const hilFlagged = Math.max(0, hilCycles - hilPassed - hilRetried);
  const visibleHilEvents = HIL_EVENTS.filter(
    (ev) => ev.cycle <= hilCycles && (hilFilter === 'all' || ev.status !== 'pass')
  );
  const activeProtocolsCount = protocols.filter((p) => p.enabled).length;

  return (
    <section
      id="architecture"
      ref={sectionRef}
      className="schiray-story"
      aria-labelledby="story-intro-heading"
    >
      <div className="schiray-story__container">
        {/* Centered Intro Header with word-by-word scroll brightening */}
        <header ref={introRef} className="studio-intro">
          <div className="studio-intro__kicker">
            <span>THE ENGINEERING WAY</span>
          </div>

          <h2 id="story-intro-heading" className="studio-intro__heading">
            {INTRO_LINES.map((line, lineIdx) => (
              <span key={lineIdx} className="studio-intro__line">
                {line.map((word, wordIdx) => (
                  <span key={`${lineIdx}-${wordIdx}`} className="studio-intro__word">
                    {word}
                  </span>
                ))}
              </span>
            ))}
          </h2>
        </header>

        {/* Pinned 2-Column Schiray Canvas */}
        <div ref={canvasGridRef} className="studio-canvas">
          {/* Left Column: Studio Orb + 4 Step Accordion */}
          <div className="studio-canvas__left">
            <div className="studio-canvas__brand">
              <div className="studio-orb" aria-hidden="true">
                <span className="studio-orb__ring" />
                <span className="studio-orb__core" />
              </div>
              <div className="studio-canvas__brand-copy">
                <h3 className="studio-canvas__title">Schiray Studio</h3>
                <span className="studio-canvas__sub">
                  Unified Schematic-to-Fleet Workbench
                </span>
              </div>
            </div>

            <div
              className="studio-steps"
              role="tablist"
              aria-label="Schiray Studio Engineering Stages"
            >
              {STUDIO_STEPS.map((step, idx) => {
                const isActive = idx === activeIndex;

                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    id={`studio-tab-${step.id}`}
                    aria-selected={isActive}
                    aria-controls={`studio-panel-${step.id}`}
                    className={`studio-step ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleSelectStep(idx)}
                  >
                    <span className="studio-step__hairline" aria-hidden="true">
                      <span
                        ref={(node) => {
                          stepFillRefs.current[idx] = node;
                        }}
                        className="studio-step__hairline-fill"
                      />
                    </span>

                    <div className="studio-step__head">
                      <span className="studio-step__num">{step.num}</span>
                      <span className="studio-step__label">{step.title}</span>
                      <span className="studio-step__tag">{step.badge}</span>
                    </div>

                    <div className="studio-step__accordion">
                      <div className="studio-step__accordion-inner">
                        <p className="studio-step__desc">{step.description}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: VistaBackdrop Noon + Floating Interactive Engineering Card */}
          <div className="studio-canvas__right">
            <VistaBackdrop variant="noon" className="studio-canvas__vista">
              <div
                id={`studio-panel-${activeStep.id}`}
                role="tabpanel"
                aria-labelledby={`studio-tab-${activeStep.id}`}
                className="studio-card"
              >
                <div className="studio-card__header">
                  <div className="studio-card__header-left">
                    <span className="studio-card__step-pill">
                      STAGE {activeStep.num}
                    </span>
                    <span className="studio-card__title">{activeStep.title}</span>
                  </div>
                  <span className="studio-card__live-badge">
                    INTERACTIVE
                  </span>
                </div>

                <div
                  className="studio-card__body"
                  style={cardHeight ? { height: `${cardHeight}px` } : undefined}
                >
                  <div ref={panelMeasureRef} className="studio-card__body-inner">
                    {/* PANEL 01: Hardware & PCB */}
                    {activeIndex === 0 && (
                      <div className="studio-panel studio-panel--hw">
                        <div className="studio-panel__label-row">
                          <span className="studio-panel__eyebrow">
                            <Cpu size={13} aria-hidden="true" />
                            BOARD STAGE
                          </span>
                          <span className="studio-panel__mono">REV C · 6-LAYER</span>
                        </div>

                        <div className="studio-seg" role="group" aria-label="Hardware mode">
                          {HW_MODES.map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              className={`studio-seg__btn ${hwMode === mode ? 'is-active' : ''}`}
                              onClick={() => setHwMode(mode)}
                            >
                              {mode}
                            </button>
                          ))}
                        </div>

                        <div className="studio-panel__label-row">
                          <span className="studio-panel__eyebrow">
                            <FileCode2 size={13} aria-hidden="true" />
                            SAMPLE ARTIFACTS
                          </span>
                        </div>

                        <div className="studio-spec-list">
                          {HW_SPECS.map((spec) => {
                            const isSelected = spec.id === selectedSpecId;
                            return (
                              <button
                                key={spec.id}
                                type="button"
                                className={`studio-spec-item ${isSelected ? 'is-selected' : ''}`}
                                onClick={() => setSelectedSpecId(spec.id)}
                              >
                                <span className="studio-spec-item__name">{spec.filename}</span>
                                <span className="studio-spec-item__meta">{spec.meta}</span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="studio-readout">
                          <div className="studio-readout__top">
                            <span className="studio-readout__badge">{hwMode}</span>
                            <span className="studio-readout__status">
                              <CheckCircle2 size={13} aria-hidden="true" />
                              {selectedSpec.readouts[hwMode].status}
                            </span>
                          </div>
                          <p className="studio-readout__detail">
                            {selectedSpec.readouts[hwMode].detail}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* PANEL 02: Edge Firmware */}
                    {activeIndex === 1 && (
                      <div className="studio-panel studio-panel--fw">
                        <div className="studio-panel__label-row">
                          <span className="studio-panel__eyebrow">
                            <Terminal size={13} aria-hidden="true" />
                            FIRMWARE POLICIES
                          </span>
                          <span className="studio-panel__mono">
                            {enabledPoliciesCount}/4 ARMED
                          </span>
                        </div>

                        <div className="studio-switch-list">
                          {fwPolicies.map((policy) => (
                            <button
                              key={policy.id}
                              type="button"
                              role="switch"
                              aria-checked={policy.enabled}
                              className={`studio-switch-row ${policy.enabled ? 'is-on' : ''}`}
                              onClick={() => toggleFwPolicy(policy.id)}
                            >
                              <div className="studio-switch-row__text">
                                <span className="studio-switch-row__title">
                                  {policy.label}
                                </span>
                                <span className="studio-switch-row__sub">{policy.sub}</span>
                              </div>
                              <span className="studio-toggle" aria-hidden="true">
                                <span className="studio-toggle__thumb" />
                              </span>
                            </button>
                          ))}
                        </div>

                        <div className="studio-slider-box">
                          <div className="studio-slider-box__head">
                            <span className="studio-panel__eyebrow">
                              <Sliders size={13} aria-hidden="true" />
                              ISR HAND-OFF LATENCY
                            </span>
                            <span className="studio-slider-box__val">{handoffLatency} ms</span>
                          </div>
                          <input
                            type="range"
                            min={5}
                            max={80}
                            step={1}
                            value={handoffLatency}
                            onChange={(e) => setHandoffLatency(Number(e.target.value))}
                            className="studio-range"
                            aria-label="ISR hand-off latency in milliseconds"
                          />
                          <div className="studio-slider-box__foot">
                            <span>Sleep floor: {sleepEstimate}</span>
                            <span>
                              {handoffLatency <= 25
                                ? 'Hard Real-Time'
                                : handoffLatency <= 50
                                  ? 'Balanced Duty'
                                  : 'Low-Power Burst'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PANEL 03: HIL Stress Simulation */}
                    {activeIndex === 2 && (
                      <div className="studio-panel studio-panel--hil">
                        <div className="studio-panel__label-row">
                          <span className="studio-panel__eyebrow">
                            <Activity size={13} aria-hidden="true" />
                            HIL BENCH HARNESS
                          </span>
                          <span className="studio-panel__mono">
                            {hilCycles} / 500 CYCLES
                          </span>
                        </div>

                        <div className="studio-hil-controls">
                          <button
                            type="button"
                            className="studio-action-btn"
                            onClick={handleRunHil}
                            disabled={hilRunning}
                          >
                            {hilRunning ? (
                              <>
                                <RotateCcw size={14} className="is-spinning" aria-hidden="true" />
                                <span>Running HIL Bench</span>
                              </>
                            ) : (
                              <>
                                <Play size={14} aria-hidden="true" />
                                <span>Run 500 HIL Cycles</span>
                              </>
                            )}
                          </button>

                          <div className="studio-hil-filters" role="group" aria-label="Filter HIL logs">
                            <button
                              type="button"
                              className={`studio-chip ${hilFilter === 'all' ? 'is-active' : ''}`}
                              onClick={() => setHilFilter('all')}
                            >
                              All
                            </button>
                            <button
                              type="button"
                              className={`studio-chip ${hilFilter === 'flagged' ? 'is-active' : ''}`}
                              onClick={() => setHilFilter('flagged')}
                            >
                              Alerts
                            </button>
                          </div>
                        </div>

                        <div className="studio-progress-track" aria-hidden="true">
                          <div
                            className="studio-progress-fill"
                            style={{ width: `${hilProgressPct}%` }}
                          />
                        </div>

                        <div className="studio-hil-metrics">
                          <div className="studio-hil-stat studio-hil-stat--pass">
                            <span className="studio-hil-stat__val">{hilPassed}</span>
                            <span className="studio-hil-stat__key">PASSED</span>
                          </div>
                          <div className="studio-hil-stat studio-hil-stat--retry">
                            <span className="studio-hil-stat__val">{hilRetried}</span>
                            <span className="studio-hil-stat__key">RETRIED</span>
                          </div>
                          <div className="studio-hil-stat studio-hil-stat--flag">
                            <span className="studio-hil-stat__val">{hilFlagged}</span>
                            <span className="studio-hil-stat__key">FLAGGED</span>
                          </div>
                        </div>

                        <div className="studio-hil-log" aria-live="polite">
                          {visibleHilEvents.length === 0 ? (
                            <div className="studio-hil-log__empty">
                              Streaming cycle telemetry
                            </div>
                          ) : (
                            visibleHilEvents.map((ev) => (
                              <div key={ev.cycle} className="studio-hil-log__row">
                                <span className="studio-hil-log__node">{ev.node}</span>
                                <span className="studio-hil-log__msg">{ev.msg}</span>
                                <span
                                  className={`studio-hil-log__badge is-${ev.status}`}
                                >
                                  {ev.status.toUpperCase()}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}

                    {/* PANEL 04: Fleet & OTA Deploy */}
                    {activeIndex === 3 && (
                      <div className="studio-panel studio-panel--deploy">
                        <div className="studio-panel__label-row">
                          <span className="studio-panel__eyebrow">
                            <Radio size={13} aria-hidden="true" />
                            ACTIVE TRANSPORTS
                          </span>
                          <span className="studio-panel__mono">
                            {activeProtocolsCount} CHANNELS
                          </span>
                        </div>

                        <div className="studio-protocol-grid">
                          {protocols.map((proto) => (
                            <button
                              key={proto.id}
                              type="button"
                              role="switch"
                              aria-checked={proto.enabled}
                              className={`studio-proto-btn ${proto.enabled ? 'is-on' : ''}`}
                              onClick={() => toggleProtocol(proto.id)}
                            >
                              <div className="studio-proto-btn__top">
                                <span className="studio-proto-btn__name">{proto.label}</span>
                              </div>
                              <span className="studio-proto-btn__detail">{proto.detail}</span>
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          className="studio-action-btn studio-action-btn--full"
                          onClick={handleDeployFleet}
                          disabled={isDeploying || activeProtocolsCount === 0}
                        >
                          <ShieldCheck size={14} aria-hidden="true" />
                          <span>
                            {isDeploying
                              ? 'Staging Signed OTA'
                              : deployStep >= DEPLOY_CHECKLIST.length
                                ? 'Re-Run Fleet Deploy'
                                : 'Deploy Fleet'}
                          </span>
                        </button>

                        <ul className="studio-checklist">
                          {DEPLOY_CHECKLIST.map((item, idx) => {
                            const done = deployStep >= idx + 1;
                            return (
                              <li
                                key={item}
                                className={`studio-checklist__item ${done ? 'is-done' : ''}`}
                              >
                                <span className="studio-checklist__mark" aria-hidden="true">
                                  {done ? <Check size={11} /> : idx + 1}
                                </span>
                                <span>{item}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </VistaBackdrop>
          </div>
        </div>
      </div>
    </section>
  );
}
