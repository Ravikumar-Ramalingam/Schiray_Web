import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './MetricsMarquee.scss';

gsap.registerPlugin(ScrollTrigger);

const STATS = [
  {
    id: 'disciplines',
    target: 6,
    pad: 2,
    suffix: '',
    initialDisplay: '06',
    label: 'Core Disciplines',
    detail: 'Silicon, firmware, wireless, apps, cloud & security.',
  },
  {
    id: 'gates',
    target: 5,
    pad: 2,
    suffix: '',
    initialDisplay: '05',
    label: 'Validation Gates',
    detail: 'Architecture lock to pilot run & fleet support.',
  },
  {
    id: 'team',
    target: 1,
    pad: 2,
    suffix: '',
    initialDisplay: '01',
    label: 'Unified Team',
    // crossedOut: 'Industry avg: 4 vendors',
    detail: 'One roof from schematic capture to cloud API.',
  },
  {
    id: 'ota',
    target: 100,
    pad: 0,
    suffix: '%',
    initialDisplay: '100%',
    label: 'Signed OTA Verification',
    detail: 'Hardware root-of-trust and atomic rollback.',
  },
];

export default function MetricsMarquee() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const valueRefs = useRef([]);

  useEffect(() => {
    const el = sectionRef.current;
    const gridEl = gridRef.current;
    if (!el || !gridEl) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-metric-cell]',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: gridEl,
            start: 'top 84%',
            once: true,
          },
        }
      );

      STATS.forEach((stat, index) => {
        const node = valueRefs.current[index];
        if (!node) return;
        const counter = { val: 0 };

        gsap.to(counter, {
          val: stat.target,
          duration: 1.25,
          delay: index * 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: gridEl,
            start: 'top 84%',
            once: true,
          },
          onUpdate: () => {
            const rounded = Math.round(counter.val);
            const formatted =
              stat.pad > 0 ? String(rounded).padStart(stat.pad, '0') : String(rounded);
            node.textContent = `${formatted}${stat.suffix}`;
          },
        });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="metrics"
      ref={sectionRef}
      className="metrics-marquee"
      aria-label="Supported engineering stacks and delivery metrics"
    >
      <div className="metrics-marquee__band" />

      <div className="metrics-marquee__stats-wrap">
        <header className="metrics-marquee__header">
          <span className="metrics-marquee__kicker">ZERO HAND-OFF FRICTION</span>
          <h2 className="metrics-marquee__heading">The hand-off gap, retired.</h2>
        </header>

        <div ref={gridRef} className="metrics-marquee__grid">
          {STATS.map((stat, idx) => (
            <article
              key={stat.id}
              data-metric-cell
              className="metrics-marquee__cell"
            >
              <div className="metrics-marquee__cell-top">
                <span className="metrics-marquee__index">0{idx + 1}</span>
                {stat.crossedOut && (
                  <span className="metrics-marquee__crossed">
                    {stat.crossedOut}
                  </span>
                )}
              </div>

              <div
                className="metrics-marquee__value"
                ref={(node) => {
                  valueRefs.current[idx] = node;
                }}
              >
                {stat.initialDisplay}
              </div>

              <h3 className="metrics-marquee__label">{stat.label}</h3>
              <p className="metrics-marquee__detail">{stat.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
