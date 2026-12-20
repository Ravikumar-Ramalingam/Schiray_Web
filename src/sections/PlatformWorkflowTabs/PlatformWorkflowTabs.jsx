import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Activity,
  CheckCircle2,
  Cloud,
  Pause,
  Play,
  Radio,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { VistaBackdrop } from '../../components/VistaBackdrop';
import './PlatformWorkflowTabs.scss';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_DURATION = 15.0;

const ARCHITECTURE_STAGES = [
  {
    id: 'gateway',
    start: 0.0,
    end: 3.0,
    role: 'sensor',
    status: 'ACTIVE',
    statusTone: 'emerald',
    statusPct: 92,
    temp: '34.5°C',
    vibrate: 'LOW',
    vibrateTone: 'emerald',
    oee: '94%',
    latency: '24.8 ms',
    health: '99.92%',
    outcome: 'Stage 1/5 · Edge Gateway Plant Line X dispatching CAN-FD polling',
  },
  {
    id: 'nodes',
    start: 3.0,
    end: 6.0,
    role: 'firmware',
    status: 'GUARD',
    statusTone: 'amber',
    statusPct: 86,
    temp: '34.8°C',
    vibrate: 'NOMINAL',
    vibrateTone: 'amber',
    oee: '94%',
    latency: '20.4 ms',
    health: '99.89%',
    outcome: 'Stage 2/5 · Edge Nodes 1–X locking DMA ring buffer & brownout guard',
  },
  {
    id: 'sensors',
    start: 6.0,
    end: 9.0,
    role: 'sensor',
    status: 'ACTIVE',
    statusTone: 'emerald',
    statusPct: 90,
    temp: '35.1°C',
    vibrate: 'LOW',
    vibrateTone: 'emerald',
    oee: '94%',
    latency: '17.6 ms',
    health: '99.94%',
    outcome: 'Stage 3/5 · Field Sensors 1–X streaming thermal & vibration waveforms',
  },
  {
    id: 'anomaly',
    start: 9.0,
    end: 12.0,
    role: 'firmware',
    status: 'ACTIVE',
    statusTone: 'emerald',
    statusPct: 94,
    temp: '34.6°C',
    vibrate: 'LOW',
    vibrateTone: 'emerald',
    oee: '95%',
    latency: '15.1 ms',
    health: '99.96%',
    outcome: 'Stage 4/5 · IIoT Anomaly Gateway verifying Ed25519 telemetry batch',
  },
  {
    id: 'cloud',
    start: 12.0,
    end: 15.0,
    role: 'firmware',
    status: 'SYNCED',
    statusTone: 'emerald',
    statusPct: 98,
    temp: '34.3°C',
    vibrate: 'LOW',
    vibrateTone: 'emerald',
    oee: '96%',
    latency: '14.2 ms',
    health: '99.98%',
    outcome: 'Resolved · Cloud Dashboard + OTA synced over TLS 1.3 · 0 Drops',
  },
];

const GATEWAY_NODES = [
  {
    id: 'node-1',
    label: 'Node 1',
    posClass: 'is-col-1',
    temp: '34.4°C',
    vibrate: 'LOW',
    bars: [0.46, 0.72, 0.6, 0.88, 0.56, 0.76, 0.44, 0.84, 0.52, 0.68, 0.42, 0.8, 0.5, 0.36],
  },
  {
    id: 'node-2',
    label: 'Node 2',
    posClass: 'is-col-2',
    temp: '34.5°C',
    vibrate: 'LOW',
    bars: [0.62, 0.48, 0.82, 0.54, 0.74, 0.9, 0.46, 0.68, 0.58, 0.8, 0.44, 0.64, 0.48, 0.38],
  },
  {
    id: 'node-mid',
    label: 'Node ...',
    posClass: 'is-col-3',
    temp: '34.7°C',
    vibrate: 'NOMINAL',
    bars: [0.54, 0.8, 0.62, 0.44, 0.9, 0.7, 0.56, 0.78, 0.48, 0.72, 0.84, 0.52, 0.42, 0.36],
  },
  {
    id: 'node-x',
    label: 'Node X',
    posClass: 'is-col-4',
    temp: '34.2°C',
    vibrate: 'LOW',
    bars: [0.7, 0.5, 0.44, 0.82, 0.6, 0.76, 0.88, 0.46, 0.66, 0.56, 0.48, 0.78, 0.44, 0.34],
  },
];

const FIELD_SENSORS = [
  {
    id: 'sensor-1',
    label: 'Sensor 1',
    posClass: 'is-col-1',
    temp: '34.9°C',
    vibrate: 'LOW',
    points: [
      [4, 13], [14, 11], [24, 14], [34, 8], [44, 17],
      [54, 9], [64, 15], [74, 11], [84, 16], [94, 10],
      [104, 14], [116, 12],
    ],
  },
  {
    id: 'sensor-2',
    label: 'Sensor 2',
    posClass: 'is-col-2',
    temp: '35.0°C',
    vibrate: 'LOW',
    points: [
      [4, 14], [14, 10], [24, 15], [34, 9], [44, 16],
      [54, 8], [64, 14], [74, 10], [84, 17], [94, 11],
      [104, 15], [116, 11],
    ],
  },
  {
    id: 'sensor-mid',
    label: 'Sensor ...',
    posClass: 'is-col-3',
    temp: '35.1°C',
    vibrate: 'NOMINAL',
    points: [
      [4, 12], [14, 15], [24, 9], [34, 16], [44, 8],
      [54, 17], [64, 10], [74, 15], [84, 9], [94, 16],
      [104, 11], [116, 13],
    ],
  },
  {
    id: 'sensor-x',
    label: 'Sensor X',
    posClass: 'is-col-4',
    temp: '34.6°C',
    vibrate: 'LOW',
    points: [
      [4, 13], [14, 10], [24, 16], [34, 11], [44, 15],
      [54, 7], [64, 17], [74, 10], [84, 15], [94, 9],
      [104, 14], [116, 11],
    ],
  },
];

const ANOMALY_BARS = [
  { h: 0.42, tone: 'ember' },
  { h: 0.68, tone: 'ember' },
  { h: 0.5, tone: 'ember' },
  { h: 0.84, tone: 'teal' },
  { h: 0.58, tone: 'ember' },
  { h: 0.76, tone: 'teal' },
  { h: 0.46, tone: 'ember' },
  { h: 0.88, tone: 'teal' },
  { h: 0.64, tone: 'ember' },
  { h: 0.8, tone: 'ember' },
  { h: 0.52, tone: 'ember' },
  { h: 0.92, tone: 'teal' },
  { h: 0.62, tone: 'teal' },
  { h: 0.86, tone: 'ember' },
  { h: 0.48, tone: 'teal' },
  { h: 0.78, tone: 'ember' },
  { h: 0.9, tone: 'ember' },
  { h: 0.6, tone: 'ember' },
  { h: 0.82, tone: 'teal' },
  { h: 0.54, tone: 'teal' },
  { h: 0.74, tone: 'ember' },
  { h: 0.94, tone: 'teal' },
  { h: 0.66, tone: 'teal' },
  { h: 0.44, tone: 'ember' },
  { h: 0.84, tone: 'teal' },
  { h: 0.7, tone: 'teal' },
  { h: 0.48, tone: 'muted' },
  { h: 0.4, tone: 'muted' },
];

const RECALLED_CHIPS = [
  { id: 'rail', at: 0.5, label: 'RAIL_3V3', value: '3.29 V', tone: 'ember' },
  { id: 'dma', at: 3.1, label: 'DMA_RING', value: '0 DROPS', tone: 'teal' },
  { id: 'rssi', at: 6.1, label: 'BLE_RSSI', value: '-52 dBm', tone: 'gold' },
  { id: 'sig', at: 9.1, label: 'OTA_SIG', value: 'Ed25519', tone: 'teal' },
];

// 28 deterministic bar base heights (0.28..1.0)
const WAVEFORM_WEIGHTS = [
  0.34, 0.56, 0.82, 0.45, 0.91, 0.68, 0.4, 0.75, 0.96, 0.62,
  0.48, 0.85, 0.54, 0.36, 0.79, 0.93, 0.58, 0.42, 0.88, 0.69,
  0.51, 0.77, 0.92, 0.6, 0.44, 0.72, 0.5, 0.38,
];

// Sparkline curve points normalized in a 220x68 SVG viewBox
const SPARKLINE_POINTS = [
  [8, 42],
  [26, 40],
  [44, 54],
  [62, 50],
  [80, 34],
  [98, 28],
  [116, 36],
  [134, 24],
  [152, 20],
  [170, 18],
  [188, 16],
  [212, 15],
];

// Unified 800x490 coordinate SVG wires for Node 1 -> Sensors -> Anomaly Gateway -> Cloud OTA
const DIAGRAM_WIRES = [
  // Connector 2: ONLY Node 1 -> all 4 Sensors (Warm Taupe / Amber)
  {
    id: 'n1-s1',
    stage: 'nodes',
    tone: 'amber',
    d: 'M 87 84 L 87 157',
    arrow: 'M 82.5 151 L 87 157 L 91.5 151',
    phase: 10,
  },
  {
    id: 'n1-s2',
    stage: 'nodes',
    tone: 'amber',
    d: 'M 114 84 L 114 120 Q 114 128 122 128 L 277 128 Q 285 128 285 136 L 285 157',
    arrow: 'M 280.5 151 L 285 157 L 289.5 151',
    phase: 28,
  },
  {
    id: 'n1-s3',
    stage: 'nodes',
    tone: 'amber',
    d: 'M 141 84 L 141 105 Q 141 113 149 113 L 475 113 Q 483 113 483 121 L 483 157',
    arrow: 'M 478.5 151 L 483 157 L 487.5 151',
    phase: 46,
  },
  {
    id: 'n1-sx',
    stage: 'nodes',
    tone: 'amber',
    d: 'M 168 84 L 168 90 Q 168 98 176 98 L 673 98 Q 681 98 681 106 L 681 157',
    arrow: 'M 676.5 151 L 681 157 L 685.5 151',
    phase: 64,
  },

  // Connector 3: All 4 Sensors -> Left-aligned IIoT Anomaly Gateway Node (Teal)
  {
    id: 's1-ag',
    stage: 'sensors',
    tone: 'teal',
    d: 'M 87 226 L 87 246 Q 87 254 95 254 L 230 254 Q 238 254 238 262 L 238 293',
    arrow: 'M 233.5 287 L 238 293 L 242.5 287',
    phase: 14,
  },
  {
    id: 's2-ag',
    stage: 'sensors',
    tone: 'teal',
    d: 'M 285 226 L 285 246 Q 285 253 289.5 257 Q 294 261 294 268 L 294 293',
    arrow: 'M 289.5 287 L 294 293 L 298.5 287',
    phase: 32,
  },
  {
    id: 's3-ag',
    stage: 'sensors',
    tone: 'teal',
    d: 'M 483 226 L 483 246 Q 483 254 475 254 L 358 254 Q 350 254 350 262 L 350 293',
    arrow: 'M 345.5 287 L 350 293 L 354.5 287',
    phase: 50,
  },
  {
    id: 'sx-ag',
    stage: 'sensors',
    tone: 'teal',
    d: 'M 681 226 L 681 263 Q 681 271 673 271 L 414 271 Q 406 271 406 279 L 406 293',
    arrow: 'M 401.5 287 L 406 293 L 410.5 287',
    phase: 68,
  },

  // Connector 4: IIoT Anomaly Gateway Node -> Cloud Dashboard + OTA (Amber)
  {
    id: 'ag-cloud',
    stage: 'anomaly',
    tone: 'amber',
    d: 'M 322 364 L 322 395',
    arrow: 'M 317.5 389 L 322 395 L 326.5 389',
    phase: 22,
  },
];

function buildSparklinePath(points) {
  return points
    .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x} ${y}`)
    .join(' ');
}

function buildSmoothWavePath(points, phaseShift = 0) {
  return points
    .map(([x, y], idx) => {
      const shiftedY =
        phaseShift === 0
          ? y
          : Math.max(4, Math.min(20, y + Math.sin(phaseShift + idx * 0.9) * 2.0));
      return `${idx === 0 ? 'M' : 'L'} ${x} ${shiftedY.toFixed(1)}`;
    })
    .join(' ');
}

const INITIAL_TIME = 4.5;

function formatClock(sec) {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION, sec));
  const whole = Math.floor(clamped);
  const tenths = Math.floor((clamped - whole) * 10);
  return `00:${String(whole).padStart(2, '0')}.${tenths}`;
}

function getStageIndexForTime(time) {
  const idx = ARCHITECTURE_STAGES.findIndex(
    (stage) => time >= stage.start && time < stage.end
  );
  return idx === -1 ? ARCHITECTURE_STAGES.length - 1 : idx;
}

function EqualizerBars({ bars, dense = false, barRefs }) {
  return (
    <div
      className={`iiot-eq ${dense ? 'iiot-eq--dense' : ''}`}
      aria-hidden="true"
    >
      {bars.map((bar, idx) => {
        const tone =
          typeof bar === 'number'
            ? idx % 5 === 2
              ? 'teal'
              : idx >= bars.length - 2
                ? 'muted'
                : 'ember'
            : bar.tone;
        return (
          <span
            key={idx}
            ref={(node) => {
              if (barRefs) barRefs[idx] = node;
            }}
            className={`iiot-eq__bar is-${tone}`}
          />
        );
      })}
    </div>
  );
}

export default function PlatformWorkflowTabs() {
  const sectionRef = useRef(null);
  const windowRef = useRef(null);
  const userPausedRef = useRef(false);

  const timeRef = useRef(INITIAL_TIME);
  const isPlayingRef = useRef(false);
  const prefersReducedRef = useRef(false);
  const stageIndexRef = useRef(getStageIndexForTime(INITIAL_TIME));
  const clockRef = useRef(null);
  const scrubRef = useRef(null);
  const waveBarRefs = useRef([]);
  const wireRefs = useRef([]);
  const sensorPathRefs = useRef([]);
  const sparkLineRef = useRef(null);
  const chipRefs = useRef([]);
  // Stable arrays for equalizer bar nodes: 4 edge node groups + 1 anomaly group
  const eqGroups = useMemo(() => [...GATEWAY_NODES.map(() => []), []], []);

  const [stageIndex, setStageIndex] = useState(() => getStageIndexForTime(INITIAL_TIME));
  const [isPlaying, setIsPlaying] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [selectedFocus, setSelectedFocus] = useState(null);

  const sparkPath = useMemo(() => buildSparklinePath(SPARKLINE_POINTS), []);

  // Paint all time-driven visuals straight to the DOM so playback never re-renders React
  const paintTimeline = useCallback(
    (rawTime, { playing = isPlayingRef.current, reduced = prefersReducedRef.current } = {}) => {
      const time = Math.max(0, Math.min(TOTAL_DURATION, rawTime));
      const ratio = time / TOTAL_DURATION;
      const animate = playing && !reduced;

      if (clockRef.current) {
        clockRef.current.textContent = formatClock(time);
      }
      if (scrubRef.current) {
        scrubRef.current.value = String(time);
        scrubRef.current.setAttribute('aria-valuetext', formatClock(time));
      }

      WAVEFORM_WEIGHTS.forEach((weight, idx) => {
        const el = waveBarRefs.current[idx];
        if (!el) return;
        const barRatio = idx / (WAVEFORM_WEIGHTS.length - 1);
        el.classList.toggle('is-passed', barRatio <= ratio);
        const mod = animate
          ? 0.72 + 0.28 * Math.abs(Math.sin(time * 4.5 + idx * 0.7))
          : 1;
        el.style.height = `${Math.round(weight * mod * 100)}%`;
      });

      const pulseBaseOffset = reduced ? 0 : -(time * 40);
      DIAGRAM_WIRES.forEach((wire, idx) => {
        const group = wireRefs.current[idx];
        if (!group) return;
        const offset = String(pulseBaseOffset - wire.phase);
        if (group.glow) group.glow.style.strokeDashoffset = offset;
        if (group.pulse) group.pulse.style.strokeDashoffset = offset;
      });

      GATEWAY_NODES.forEach((node, gIdx) => {
        const nodes = eqGroups[gIdx];
        if (!nodes) return;
        const seed = gIdx * 1.1;
        node.bars.forEach((bar, i) => {
          const el = nodes[i];
          if (!el) return;
          const mod = animate
            ? 0.72 + 0.28 * Math.abs(Math.sin(time * 4.2 + i * 0.65 + seed))
            : 1;
          el.style.height = `${Math.round(bar * mod * 100)}%`;
        });
      });

      const anomalyNodes = eqGroups[4];
      if (anomalyNodes) {
        ANOMALY_BARS.forEach((bar, i) => {
          const el = anomalyNodes[i];
          if (!el) return;
          const mod = animate
            ? 0.72 + 0.28 * Math.abs(Math.sin(time * 4.2 + i * 0.65 + 2.1))
            : 1;
          el.style.height = `${Math.round(bar.h * mod * 100)}%`;
        });
      }

      FIELD_SENSORS.forEach((sensor, idx) => {
        const el = sensorPathRefs.current[idx];
        if (!el) return;
        const wavePhase = animate ? time * 3.8 + idx * 1.2 : 0;
        el.setAttribute('d', buildSmoothWavePath(sensor.points, wavePhase));
      });

      if (sparkLineRef.current) {
        sparkLineRef.current.style.strokeDashoffset = String(Math.max(0, 100 - ratio * 100));
      }

      RECALLED_CHIPS.forEach((chip, idx) => {
        const el = chipRefs.current[idx];
        if (el) el.classList.toggle('is-visible', time >= chip.at);
      });
    },
    [eqGroups]
  );

  const syncStageForTime = useCallback((time) => {
    const nextIdx = getStageIndexForTime(time);
    if (nextIdx !== stageIndexRef.current) {
      stageIndexRef.current = nextIdx;
      setStageIndex(nextIdx);
    }
  }, []);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    prefersReducedRef.current = prefersReduced;
    paintTimeline(timeRef.current, { reduced: prefersReduced });
  }, [prefersReduced, paintTimeline]);

  // Track prefers-reduced-motion dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => {
      setPrefersReduced(event.matches);
      if (event.matches) {
        setIsPlaying(false);
      }
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // GSAP clip-path scroll reveal on VistaBackdrop window
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const winEl = windowRef.current;
    if (!sectionEl || !winEl) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.pwt-reveal', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top 82%',
          once: true,
        },
      });

      gsap.fromTo(
        winEl,
        { clipPath: 'inset(7% 5% 7% 5% round 36px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 24px)',
          ease: 'power2.out',
          scrollTrigger: {
            trigger: winEl,
            start: 'top 88%',
            end: 'top 35%',
            scrub: 0.55,
          },
        }
      );
    }, sectionEl);

    return () => ctx.revert();
  }, []);

  // Auto-play gently when visible in viewport (unless user paused or reduced motion)
  useEffect(() => {
    const winEl = windowRef.current;
    if (!winEl || typeof IntersectionObserver === 'undefined') return undefined;

    if (prefersReduced) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting && !userPausedRef.current) {
          setIsPlaying(true);
        } else if (!entry.isIntersecting) {
          setIsPlaying(false);
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(winEl);
    return () => observer.disconnect();
  }, [prefersReduced]);

  // Playback ticker: paint straight to the DOM, no React state update per tick
  useEffect(() => {
    if (!isPlaying || prefersReduced) return undefined;

    const tickMs = 50;
    const timer = window.setInterval(() => {
      let next = timeRef.current + tickMs / 1000;
      if (next >= TOTAL_DURATION) {
        next = 0;
      }
      timeRef.current = next;
      syncStageForTime(next);
      paintTimeline(next, { playing: true });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, prefersReduced, syncStageForTime, paintTimeline]);

  // Initial paint once the section is mounted
  useEffect(() => {
    paintTimeline(timeRef.current);
  }, [paintTimeline]);

  const activeStage = ARCHITECTURE_STAGES[stageIndex];
  const isResolved = activeStage.id === 'cloud';
  const activeUnitId = selectedFocus?.unitId ?? null;
  const displayNodeHeader = selectedFocus?.unitLabel
    ? `CNC-5A · ${selectedFocus.unitLabel.toUpperCase()}`
    : 'CNC-5A · PLANT LINE X';
  const displayTemp = selectedFocus?.temp ?? activeStage.temp;
  const displayVibrate = selectedFocus?.vibrate ?? activeStage.vibrate;
  const displayVibrateTone = displayVibrate === 'LOW' ? 'emerald' : 'amber';

  const handleTogglePlay = () => {
    if (prefersReduced) return;
    setSelectedFocus(null);
    setIsPlaying((prev) => {
      const next = !prev;
      userPausedRef.current = !next;
      return next;
    });
  };

  const handleRestart = () => {
    userPausedRef.current = false;
    setSelectedFocus(null);
    timeRef.current = 0;
    syncStageForTime(0);
    paintTimeline(0, { playing: !prefersReduced });
    if (!prefersReduced) {
      setIsPlaying(true);
    }
  };

  const handleScrub = (event) => {
    const val = Number(event.target.value);
    setSelectedFocus(null);
    timeRef.current = val;
    syncStageForTime(val);
    paintTimeline(val);
  };

  const handleSelectUnit = (stageId, unitId = null, unitLabel = null, temp = null, vibrate = null) => {
    const stage = ARCHITECTURE_STAGES.find((item) => item.id === stageId) || ARCHITECTURE_STAGES[0];
    userPausedRef.current = true;
    setIsPlaying(false);
    const nextTime = stage.start + 0.6;
    timeRef.current = nextTime;
    syncStageForTime(nextTime);
    paintTimeline(nextTime, { playing: false });
    setSelectedFocus(
      unitId
        ? { stageId, unitId, unitLabel, temp, vibrate }
        : { stageId, unitId: null, unitLabel, temp, vibrate }
    );
  };

  return (
    <section
      id="solutions"
      ref={sectionRef}
      className="telemetry-section"
      aria-labelledby="telemetry-heading"
    >
      <div className="telemetry-section__container">
        <header className="telemetry-header pwt-reveal">
          <div className="telemetry-header__kicker">
            <span>LIVE DIAGNOSTICS</span>
          </div>

          <h2 id="telemetry-heading" className="telemetry-header__title">
            AI Industrial IoT: Seamless Visibility and
            <br />
            Control from Gateway to Cloud.
          </h2>

          <p className="telemetry-header__subtitle">
            Listen in on real-time hardware fault recovery, zero-copy firmware
            buffering, and verified cloud synchronization inside a single unified trace.
          </p>
        </header>

        <div ref={windowRef} className="telemetry-window pwt-reveal">
          <VistaBackdrop variant="dusk" className="telemetry-window__vista">
            <div className="telemetry-stage">
              {/* Left Dark Glass Player */}
              <div className="telemetry-player">
                {/* Layer 1 Gateway Source: Edge Gateway · Plant Line 04 + Waveform */}
                <button
                  type="button"
                  className={`telemetry-gateway-source ${activeStage.id === 'gateway' ? 'is-active' : ''
                    }`}
                  onClick={() => handleSelectUnit('gateway', 'gateway', 'Plant Line X')}
                  aria-pressed={activeStage.id === 'gateway'}
                >
                  <span className="telemetry-player__top">
                    <span className="telemetry-player__identity">
                      <span className="telemetry-player__meta">
                        <span className="telemetry-player__node">
                          Edge Gateway · Plant Line X
                        </span>
                        <span className="telemetry-player__chip">
                          RS485 + RS232 · Either CAT CAN
                        </span>
                      </span>
                    </span>
                    <span className="telemetry-player__clock" aria-live="off">
                      <span ref={clockRef}>{formatClock(INITIAL_TIME)}</span>
                    </span>
                  </span>

                  {/* 28-Bar Dynamic Waveform */}
                  <span className="telemetry-waveform" aria-hidden="true">
                    {WAVEFORM_WEIGHTS.map((weight, idx) => {
                      const barRatio = idx / (WAVEFORM_WEIGHTS.length - 1);
                      const barStage =
                        ARCHITECTURE_STAGES.find(
                          (stage) =>
                            barRatio * TOTAL_DURATION >= stage.start &&
                            barRatio * TOTAL_DURATION < stage.end
                        ) || ARCHITECTURE_STAGES[ARCHITECTURE_STAGES.length - 1];

                      return (
                        <span
                          key={idx}
                          ref={(node) => {
                            waveBarRefs.current[idx] = node;
                          }}
                          className={`telemetry-waveform__bar is-${barStage.role}`}
                        />
                      );
                    })}
                  </span>
                </button>

                {/* IIoT System Architecture Flow (Layers 2–5 connected from Layer 1 above) */}
                <div
                  className={`iiot-flow ${prefersReduced ? 'is-reduced' : ''}`}
                  role="region"
                  aria-label="IIoT system architecture"
                >
                  <div className="iiot-canvas">
                    {/* Unified 800x490 Coordinate SVG Wires + Arrowheads + Pulses */}
                    <svg
                      className="iiot-canvas__svg"
                      viewBox="0 0 800 490"
                      preserveAspectRatio="xMidYMid meet"
                      fill="none"
                      aria-hidden="true"
                    >
                      {DIAGRAM_WIRES.map((wire, wireIdx) => {
                        const isStageLit = activeStage.id === wire.stage;
                        return (
                          <g
                            key={wire.id}
                            className={`iiot-wire-group ${isStageLit ? 'is-lit' : ''}`}
                          >
                            <path
                              d={wire.d}
                              className={`iiot-wire__track is-${wire.tone}`}
                            />
                            {!prefersReduced && (
                              <>
                                <path
                                  ref={(node) => {
                                    const groups = wireRefs.current;
                                    if (!groups[wireIdx]) groups[wireIdx] = {};
                                    groups[wireIdx].glow = node;
                                  }}
                                  d={wire.d}
                                  className={`iiot-wire__glow is-${wire.tone}`}
                                  pathLength="100"
                                  style={{ strokeDasharray: '18 82' }}
                                />
                                <path
                                  ref={(node) => {
                                    const groups = wireRefs.current;
                                    if (!groups[wireIdx]) groups[wireIdx] = {};
                                    groups[wireIdx].pulse = node;
                                  }}
                                  d={wire.d}
                                  className={`iiot-wire__pulse is-${wire.tone}`}
                                  pathLength="100"
                                  style={{ strokeDasharray: '13 87' }}
                                />
                              </>
                            )}
                            <path
                              d={wire.arrow}
                              className={`iiot-wire__arrow is-${wire.tone}`}
                            />
                          </g>
                        );
                      })}
                    </svg>

                    {/* Layer 2: 4 Edge Nodes (Node 1, Node 2, Node ..., Node X) */}
                    {GATEWAY_NODES.map((node, idx) => {
                      const isStageActive = activeStage.id === 'nodes';
                      const isUnitSelected = activeUnitId === node.id;
                      return (
                        <button
                          key={node.id}
                          type="button"
                          className={`iiot-card iiot-card--node ${node.posClass} ${isStageActive ? 'is-active' : ''
                            } ${isUnitSelected ? 'is-focused' : ''}`}
                          onClick={() =>
                            handleSelectUnit('nodes', node.id, node.label, node.temp, node.vibrate)
                          }
                          aria-pressed={isStageActive || isUnitSelected}
                        >
                          <div className="iiot-card__head">
                            <span className="iiot-card__title">{node.label}</span>
                          </div>
                          <span className="iiot-card__divider" aria-hidden="true" />
                          <div className="iiot-card__capsule is-compact">
                            <EqualizerBars
                              bars={node.bars}
                              dense
                              barRefs={eqGroups[idx]}
                            />
                          </div>
                        </button>
                      );
                    })}

                    {/* Layer 3: 4 Sensors (Sensor 1, Sensor 2, Sensor ..., Sensor X) */}
                    {FIELD_SENSORS.map((sensor, idx) => {
                      const isStageActive = activeStage.id === 'sensors';
                      const isUnitSelected = activeUnitId === sensor.id;

                      return (
                        <button
                          key={sensor.id}
                          type="button"
                          className={`iiot-card iiot-card--sensor ${sensor.posClass} ${isStageActive ? 'is-active' : ''
                            } ${isUnitSelected ? 'is-focused' : ''}`}
                          onClick={() =>
                            handleSelectUnit(
                              'sensors',
                              sensor.id,
                              sensor.label,
                              sensor.temp,
                              sensor.vibrate
                            )
                          }
                          aria-pressed={isStageActive || isUnitSelected}
                        >
                          <div className="iiot-card__head">
                            <span className="iiot-card__title">{sensor.label}</span>
                          </div>
                          <div className="iiot-card__capsule is-wave">
                            <svg
                              className="iiot-sensor-wave"
                              viewBox="0 0 120 22"
                              fill="none"
                              aria-hidden="true"
                            >
                              <path
                                ref={(node) => {
                                  sensorPathRefs.current[idx] = node;
                                }}
                                d={buildSmoothWavePath(sensor.points, 0)}
                                className="iiot-sensor-wave__line"
                              />
                            </svg>
                          </div>
                        </button>
                      );
                    })}

                    {/* Layer 4: Left-Aligned IIoT Anomaly Gateway Node */}
                    <button
                      type="button"
                      className={`iiot-card iiot-card--anomaly ${activeStage.id === 'anomaly' ? 'is-active' : ''
                        }`}
                      onClick={() => handleSelectUnit('anomaly', 'anomaly', 'Anomaly Gateway')}
                      aria-pressed={activeStage.id === 'anomaly'}
                    >
                      <div className="iiot-card__head">
                        <span className="iiot-card__title">IIoT Anomaly Gateway Node</span>
                      </div>
                      <span className="iiot-card__divider" aria-hidden="true" />
                      <div className="iiot-card__capsule">
                        <EqualizerBars
                          bars={ANOMALY_BARS}
                          barRefs={eqGroups[4]}
                        />
                      </div>
                    </button>

                    {/* Layer 5: Elevated Cream/White Cloud Dashboard + OTA Card */}
                    <button
                      type="button"
                      className={`iiot-cloud-card ${activeStage.id === 'cloud' ? 'is-active' : ''
                        }`}
                      onClick={() => handleSelectUnit('cloud', 'cloud', 'Cloud OTA')}
                      aria-pressed={activeStage.id === 'cloud'}
                    >
                      <div className="iiot-cloud-card__badge" aria-hidden="true">
                        <span className="iiot-cloud-card__icon-box">
                          <Cloud size={14} strokeWidth={2.1} />
                        </span>
                        <span className="iiot-cloud-card__ota">OTA</span>
                      </div>
                      <span className="iiot-cloud-card__label">
                        Secure Real-Time Cloud
                        <br />
                        Dashboard + OTA
                      </span>
                    </button>
                  </div>
                </div>

                {/* Controls + Scrub Slider */}
                <div className="telemetry-controls">
                  <button
                    type="button"
                    className="telemetry-play-btn"
                    onClick={handleTogglePlay}
                    aria-label={isPlaying ? 'Pause trace playback' : 'Play trace playback'}
                  >
                    {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                  </button>

                  <input
                    ref={scrubRef}
                    type="range"
                    min={0}
                    max={TOTAL_DURATION}
                    step={0.1}
                    defaultValue={INITIAL_TIME}
                    onChange={handleScrub}
                    className="telemetry-scrub"
                    aria-label="Scrub diagnostic trace timeline"
                    aria-valuetext={formatClock(INITIAL_TIME)}
                  />

                  <button
                    type="button"
                    className="telemetry-reset-btn"
                    onClick={handleRestart}
                    aria-label="Restart trace playback"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>

                {/* Green Resolved Outcome Pill */}
                <div
                  className={`telemetry-outcome ${isResolved ? 'is-resolved' : ''}`}
                  aria-live="polite"
                >
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>{activeStage.outcome}</span>
                </div>
              </div>

              {/* Right Crisp Telemetry Context Card (CNC-5A Live Node Telemetry) */}
              <aside className="telemetry-context" aria-label="Live Node Status">
                <div className="telemetry-context__head">
                  <span className="telemetry-context__kicker">
                    <Radio size={13} aria-hidden="true" />
                    LIVE NODE STATUS
                  </span>
                  <span className={`telemetry-context__live is-${activeStage.statusTone}`}>
                    {activeStage.status}
                  </span>
                </div>

                {/* CNC-5A Node Telemetry Card */}
                <div className="telemetry-cnc">
                  <div className="telemetry-cnc__head">
                    <span className="telemetry-cnc__node">{displayNodeHeader}</span>
                    <span className="telemetry-cnc__oee">OEE {activeStage.oee}</span>
                  </div>

                  <div className="telemetry-cnc__rows">
                    <div className="telemetry-cnc__row">
                      <span className="telemetry-cnc__key">Status:</span>
                      <span className={`telemetry-cnc__val is-${activeStage.statusTone}`}>
                        {activeStage.status}
                      </span>
                    </div>
                    <div className="telemetry-cnc__row">
                      <span className="telemetry-cnc__key">Temp:</span>
                      <span className="telemetry-cnc__val">{displayTemp}</span>
                    </div>
                    <div className="telemetry-cnc__row">
                      <span className="telemetry-cnc__key">Vibrate:</span>
                      <span className={`telemetry-cnc__val is-${displayVibrateTone}`}>
                        {displayVibrate}
                      </span>
                    </div>
                  </div>

                  <div className="telemetry-cnc__bar-row">
                    <span className="telemetry-cnc__key">Status</span>
                    <div
                      className="telemetry-cnc__track"
                      role="progressbar"
                      aria-label="Node health status"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={activeStage.statusPct}
                    >
                      <span
                        className="telemetry-cnc__fill"
                        style={{ width: `${activeStage.statusPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Compact Edge Hardware Metrics */}
                <div className="telemetry-chips">
                  {RECALLED_CHIPS.map((chip, idx) => {
                    return (
                      <div
                        key={chip.id}
                        ref={(node) => {
                          chipRefs.current[idx] = node;
                        }}
                        className={`telemetry-chip is-${chip.tone}`}
                      >
                        <span className="telemetry-chip__label">{chip.label}</span>
                        <span className="telemetry-chip__val">{chip.value}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Edge Latency Sparkline */}
                <div className="telemetry-spark">
                  <div className="telemetry-spark__head">
                    <span className="telemetry-spark__title">
                      <Activity size={13} aria-hidden="true" />
                      EDGE LATENCY
                    </span>
                    <span className="telemetry-spark__num">{activeStage.latency}</span>
                  </div>

                  <svg
                    className="telemetry-spark__svg"
                    viewBox="0 0 220 68"
                    fill="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="schiraySparkGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#d9480f" />
                        <stop offset="55%" stopColor="#b8832b" />
                        <stop offset="100%" stopColor="#0f766e" />
                      </linearGradient>
                    </defs>
                    <path d={sparkPath} className="telemetry-spark__track" />
                    <path
                      ref={sparkLineRef}
                      d={sparkPath}
                      className="telemetry-spark__line"
                      stroke="url(#schiraySparkGrad)"
                      pathLength="100"
                      style={{ strokeDasharray: 100 }}
                    />
                  </svg>

                  <div className="telemetry-spark__foot">
                    <span>
                      <ShieldCheck size={12} aria-hidden="true" />
                      Device Health {activeStage.health}
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          </VistaBackdrop>
        </div>
      </div>
    </section>
  );
}
