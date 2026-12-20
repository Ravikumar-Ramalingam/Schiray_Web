import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { getActiveRoles, subscribeCareerRoles } from '../../services';
import { isPlainLeftClick } from '../../utils/router';
import './CareersBand.scss';

gsap.registerPlugin(ScrollTrigger);

export default function CareersBand({ onNavigate }) {
  const sectionRef = useRef(null);
  const [roles, setRoles] = useState(() => getActiveRoles());

  useEffect(() => {
    return subscribeCareerRoles(() => {
      setRoles(getActiveRoles());
    });
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !sectionRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.from('.careers-band__header', {
        y: 24,
        opacity: 0,
        duration: 0.72,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.careers-band__header',
          start: 'top 86%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleNavigate = (event, target) => {
    if (!isPlainLeftClick(event)) return;
    if (typeof onNavigate === 'function') {
      event.preventDefault();
      onNavigate(target);
    }
  };

  return (
    <section
      id="careers"
      ref={sectionRef}
      className="careers-band"
      aria-labelledby="careers-heading"
    >
      <div className="careers-band__container">
        <header className="careers-band__header">
          <div className="careers-band__intro">
            <span className="ember-kicker careers-band__kicker">
              <span>Careers at Schiray</span>
              <span className="careers-band__kicker-sep" aria-hidden="true">
                ·
              </span>
              <span className="careers-band__kicker-count">
                {String(roles.length).padStart(2, '0')} Open Roles
              </span>
            </span>

            <h2 id="careers-heading" className="ember-serif careers-band__title">
              Build systems where silicon meets software.
            </h2>

            <p className="careers-band__subtitle">
              Join a single multidisciplinary lab shipping custom PCBs, deterministic firmware,
              companion apps, and cloud telemetry side by side.
            </p>

            <div className="careers-band__intro-actions">
              <a
                href="/career"
                className="rolling-pill rolling-pill--ghost careers-band__full-link"
                onClick={(e) => handleNavigate(e, '/career')}
              >
                <span className="rolling-pill__track" aria-hidden="true">
                  <span className="rolling-pill__label">View full career page</span>
                  <span className="rolling-pill__label">View full career page</span>
                </span>
                <span className="sr-only">View full career page</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>

        </header>
      </div>
    </section>
  );
}
