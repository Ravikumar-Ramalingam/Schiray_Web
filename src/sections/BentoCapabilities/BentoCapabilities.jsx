import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Cloud,
  Cpu,
  Factory,
  Layers,
  ShieldCheck,
  Smartphone,
  Terminal,
} from 'lucide-react';
import './BentoCapabilities.scss';

gsap.registerPlugin(ScrollTrigger);

const CAPABILITIES = [
  {
    id: 'embedded-hardware',
    index: '01',
    spanClass: 'is-wide',
    eyebrow: 'SILICON & PCB',
    title: 'Embedded Hardware',
    description:
      'High-speed schematics, 4–12 layer impedance-controlled PCBs, low-noise power integrity, and disciplined bench bring-up from EVT through manufacturing.',
    icon: Cpu,
    metric: '< 10 mVpp Rail Ripple',
    tags: ['Altium Designer', 'Power Integrity', 'Board Bring-Up', 'EMC Pre-Scan'],
  },
  {
    id: 'firmware-software',
    index: '02',
    spanClass: 'is-medium',
    eyebrow: 'REAL-TIME EDGE',
    title: 'Firmware & Software',
    description:
      'Deterministic RTOS architectures, custom HAL drivers, ultra-low-power sleep budgets, and automated hardware-in-the-loop regression suites.',
    icon: Terminal,
    metric: '< 15 µs ISR Latency',
    tags: ['FreeRTOS / Zephyr', 'C / C++20', 'Zero-Copy DMA', 'HIL Suites'],
  },
  {
    id: 'wireless-mobile',
    index: '03',
    spanClass: 'is-medium',
    eyebrow: 'RADIO & COMPANION UX',
    title: 'Wireless & Mobile Apps',
    description:
      'RF-matched BLE 5.3, Wi-Fi, and Thread links paired with sub-4-second onboarding flows in React Native and native iOS/Android companion apps.',
    icon: Smartphone,
    metric: '< 3.2 s Field Pairing',
    tags: ['BLE 5.3 / Matter', 'VNA RF Tuning', 'iOS / Android', 'React Native'],
  },
  {
    id: 'iot-applications',
    index: '04',
    spanClass: 'is-wide',
    eyebrow: 'CLOUD & FLEET OPS',
    title: 'IoT Applications',
    description:
      'Resilient device-to-cloud telemetry pipelines, real-time fleet health dashboards, shadow state sync, and staged canary OTA rollouts with automatic rollback.',
    icon: Cloud,
    metric: '99.98% Telemetry SLA',
    tags: ['MQTT / TLS 1.3', 'Device Twins', 'Fleet Dashboards', 'Canary OTA'],
  },
  {
    id: 'industrial-integration',
    index: '05',
    spanClass: 'is-half',
    eyebrow: 'FIELD & LEGACY GEAR',
    title: 'Industrial Integration',
    description:
      'Ruggedized, galvanically isolated edge bridges connecting legacy PLCs, drives, and field sensors into modern telemetry stacks without downtime.',
    icon: Factory,
    metric: '2.5 kV Bus Isolation',
    tags: ['Modbus RTU/TCP', 'CAN / J1939', 'OPC-UA', 'Store & Forward'],
  },
  {
    id: 'security-by-design',
    index: '06',
    spanClass: 'is-half',
    eyebrow: 'ZERO-TRUST EDGE',
    title: 'Security by Design',
    description:
      'Hardware root-of-trust provisioning, mutual TLS transport authentication, encrypted flash partitions, and cryptographically signed OTA updates.',
    icon: ShieldCheck,
    metric: 'ECDSA P-256 Verified',
    tags: ['ATECC608 / TPM', 'Secure Boot', 'mTLS X.509', 'Signed Rollback'],
  },
];

export default function BentoCapabilities() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);

  // GSAP batch reveal on Bento cards
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const gridEl = gridRef.current;
    if (!sectionEl || !gridEl) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.bento-head-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top 82%',
          once: true,
        },
      });

      const cards = gsap.utils.toArray('.bento-card', gridEl);
      gsap.set(cards, { y: 26, opacity: 0 });

      ScrollTrigger.batch(cards, {
        start: 'top 86%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.68,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        },
      });
    }, sectionEl);

    return () => ctx.revert();
  }, []);

  const handleCardPointerMove = (event) => {
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  };

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      className="bento-cap"
      aria-labelledby="capabilities-heading"
    >
      <div className="bento-cap__container">
        {/* Top: 6 Core Capabilities Bento Grid */}
        <header className="bento-cap__header bento-head-reveal">
          <div className="bento-cap__intro">
            <div className="bento-cap__kicker">
              <Layers size={13} aria-hidden="true" />
              <span>Six Core Disciplines</span>
              <span className="bento-cap__kicker-sep" aria-hidden="true">
                ·
              </span>
              <span className="bento-cap__kicker-count">Silicon to Cloud</span>
            </div>

            <h2 id="capabilities-heading" className="bento-cap__title">
              Full-stack hardware, software, and cloud under one roof.
            </h2>
          </div>

          <div className="bento-cap__aside">
            <p className="bento-cap__subtitle">
              Every layer is built in-house by integrated engineers—so electrical layouts
              inform firmware, radios align with companion apps, and security spans silicon to cloud.
            </p>
          </div>
        </header>

        <div ref={gridRef} className="bento-cap__grid">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <article
                key={cap.id}
                className={`bento-card ${cap.spanClass}`}
                onMouseMove={handleCardPointerMove}
              >
                <div className="bento-card__inner">
                  <div className="bento-card__top">
                    <span className="bento-card__icon-box" aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    <div className="bento-card__meta">
                      <span className="bento-card__num">{cap.index}</span>
                      <span className="bento-card__eyebrow">{cap.eyebrow}</span>
                    </div>
                  </div>

                  <div className="bento-card__body">
                    <h3 className="bento-card__title">{cap.title}</h3>
                    <p className="bento-card__desc">{cap.description}</p>
                  </div>

                  <div className="bento-card__foot">
                    <div className="bento-card__metric">{cap.metric}</div>
                    <div className="bento-card__tags">
                      {cap.tags.map((tag) => (
                        <span key={tag} className="bento-card__tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
