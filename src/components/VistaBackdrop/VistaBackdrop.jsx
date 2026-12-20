import { useId, useMemo } from 'react';
import './VistaBackdrop.scss';

const VALID_VARIANTS = new Set(['dawn', 'noon', 'dusk', 'night']);

const VARIANT_CONFIG = {
  dawn: {
    seed: 104729,
    glowPos: { x: '52%', y: '64%' },
    layers: [
      { baseY: 360, amp: 68, freq: 1.4, points: 14, opacity: 0.42 },
      { baseY: 425, amp: 84, freq: 1.9, points: 16, opacity: 0.62 },
      { baseY: 495, amp: 74, freq: 2.3, points: 18, opacity: 0.82 },
      { baseY: 575, amp: 52, freq: 2.8, points: 18, opacity: 0.98 },
    ],
    palette: {
      layer0Top: '#5e3c2f',
      layer0Bot: '#291b16',
      layer1Top: '#45281f',
      layer1Bot: '#1c120f',
      layer2Top: '#2c1914',
      layer2Bot: '#120b09',
      layer3Top: '#160e0c',
      layer3Bot: '#090706',
      mistColor: 'rgba(230, 197, 148, 0.22)',
    },
  },
  noon: {
    seed: 224737,
    glowPos: { x: '68%', y: '28%' },
    layers: [
      { baseY: 350, amp: 72, freq: 1.5, points: 14, opacity: 0.36 },
      { baseY: 420, amp: 88, freq: 2.0, points: 16, opacity: 0.54 },
      { baseY: 498, amp: 70, freq: 2.4, points: 18, opacity: 0.78 },
      { baseY: 582, amp: 48, freq: 3.1, points: 18, opacity: 0.96 },
    ],
    palette: {
      layer0Top: '#62696c',
      layer0Bot: '#2d3336',
      layer1Top: '#42484b',
      layer1Bot: '#202426',
      layer2Top: '#2a2e30',
      layer2Bot: '#141617',
      layer3Top: '#17191a',
      layer3Bot: '#0b0c0c',
      mistColor: 'rgba(220, 232, 230, 0.16)',
    },
  },
  dusk: {
    seed: 350377,
    glowPos: { x: '34%', y: '56%' },
    layers: [
      { baseY: 355, amp: 76, freq: 1.6, points: 15, opacity: 0.44 },
      { baseY: 430, amp: 92, freq: 2.1, points: 16, opacity: 0.64 },
      { baseY: 505, amp: 74, freq: 2.5, points: 18, opacity: 0.85 },
      { baseY: 586, amp: 46, freq: 3.0, points: 18, opacity: 0.99 },
    ],
    palette: {
      layer0Top: '#6a3629',
      layer0Bot: '#2c1820',
      layer1Top: '#49221d',
      layer1Bot: '#1e1116',
      layer2Top: '#2d1615',
      layer2Bot: '#130b0d',
      layer3Top: '#160d0e',
      layer3Bot: '#090708',
      mistColor: 'rgba(226, 100, 52, 0.24)',
    },
  },
  night: {
    seed: 479909,
    glowPos: { x: '74%', y: '24%' },
    layers: [
      { baseY: 365, amp: 70, freq: 1.5, points: 14, opacity: 0.46 },
      { baseY: 438, amp: 84, freq: 2.0, points: 16, opacity: 0.66 },
      { baseY: 512, amp: 66, freq: 2.6, points: 18, opacity: 0.86 },
      { baseY: 590, amp: 44, freq: 3.1, points: 18, opacity: 0.99 },
    ],
    palette: {
      layer0Top: '#293342',
      layer0Bot: '#121822',
      layer1Top: '#1d2531',
      layer1Bot: '#0d121a',
      layer2Top: '#141a23',
      layer2Bot: '#090c12',
      layer3Top: '#0d1016',
      layer3Bot: '#06070a',
      mistColor: 'rgba(45, 212, 191, 0.14)',
    },
  },
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildRidgePath({ seed, baseY, amp, freq, points }, layerIndex) {
  const rand = mulberry32(seed + layerIndex * 7919);
  const width = 1440;
  const height = 720;
  const step = width / points;
  const phase = rand() * Math.PI * 2;
  const coords = [];

  for (let i = 0; i <= points; i += 1) {
    const x = Math.round(i * step * 10) / 10;
    const t = i / points;
    const primaryWave = Math.sin(t * Math.PI * freq + phase) * amp * 0.55;
    const secondaryWave =
      Math.cos(t * Math.PI * (freq * 2.15) + phase * 1.4) * amp * 0.28;
    const jitter = (rand() - 0.5) * amp * 0.52;
    const y = Math.round((baseY - primaryWave - secondaryWave + jitter) * 10) / 10;
    coords.push({ x, y });
  }

  let d = `M 0 ${height} L ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i += 1) {
    const curr = coords[i];
    const next = coords[i + 1];
    const midX = Math.round(((curr.x + next.x) / 2) * 10) / 10;
    const midY = Math.round(((curr.y + next.y) / 2) * 10) / 10;
    d += ` Q ${curr.x} ${curr.y} ${midX} ${midY}`;
  }
  const last = coords[coords.length - 1];
  d += ` L ${last.x} ${last.y} L ${width} ${height} Z`;
  return d;
}

function buildStarfield(seed, count = 76) {
  const rand = mulberry32(seed + 9973);
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    stars.push({
      id: i,
      cx: Math.round(rand() * 1440 * 10) / 10,
      cy: Math.round(rand() * 440 * 10) / 10,
      r: Math.round((0.55 + rand() * 1.35) * 100) / 100,
      opacity: Math.round((0.28 + rand() * 0.7) * 100) / 100,
      twinkle: i % 5 === 0,
      delay: `${(rand() * 4).toFixed(2)}s`,
    });
  }
  return stars;
}

export function VistaBackdrop({
  variant = 'dawn',
  className = '',
  children,
  ...rest
}) {
  const safeVariant = VALID_VARIANTS.has(variant) ? variant : 'dawn';
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const config = VARIANT_CONFIG[safeVariant];

  const ridgePaths = useMemo(
    () =>
      config.layers.map((layer, index) =>
        buildRidgePath({ ...layer, seed: config.seed }, index)
      ),
    [config]
  );

  const stars = useMemo(
    () => (safeVariant === 'night' ? buildStarfield(config.seed) : []),
    [safeVariant, config.seed]
  );

  return (
    <div
      className={`vista-backdrop vista-backdrop--${safeVariant} ${className}`.trim()}
      data-vista-variant={safeVariant}
      {...rest}
    >
      <div
        className="vista-backdrop__media"
        data-vista-media=""
        aria-hidden="true"
      >
        <div
          className="vista-backdrop__drift"
          data-vista-drift=""
          style={{
            '--vista-glow-x': config.glowPos.x,
            '--vista-glow-y': config.glowPos.y,
          }}
        >
          <div className="vista-backdrop__sky" />
          <div className="vista-backdrop__glow" />

          {safeVariant === 'night' && (
            <svg
              className="vista-backdrop__stars"
              viewBox="0 0 1440 500"
              preserveAspectRatio="xMidYMin slice"
            >
              {stars.map((star) => (
                <circle
                  key={star.id}
                  cx={star.cx}
                  cy={star.cy}
                  r={star.r}
                  fill="#F5F3EF"
                  opacity={star.opacity}
                  className={star.twinkle ? 'vista-backdrop__star--twinkle' : undefined}
                  style={star.twinkle ? { animationDelay: star.delay } : undefined}
                />
              ))}
            </svg>
          )}

          <svg
            className="vista-backdrop__ridges"
            viewBox="0 0 1440 720"
            preserveAspectRatio="none"
          >
            <defs>
              {config.layers.map((_, idx) => (
                <linearGradient
                  key={idx}
                  id={`${uid}-ridge-${idx}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={config.palette[`layer${idx}Top`]}
                  />
                  <stop
                    offset="100%"
                    stopColor={config.palette[`layer${idx}Bot`]}
                  />
                </linearGradient>
              ))}
              <linearGradient
                id={`${uid}-mist`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="transparent" />
                <stop offset="55%" stopColor={config.palette.mistColor} />
                <stop offset="100%" stopColor="transparent" />
              </linearGradient>
            </defs>

            <path
              d={ridgePaths[0]}
              fill={`url(#${uid}-ridge-0)`}
              opacity={config.layers[0].opacity}
            />
            <rect
              x="0"
              y="320"
              width="1440"
              height="190"
              fill={`url(#${uid}-mist)`}
            />
            <path
              d={ridgePaths[1]}
              fill={`url(#${uid}-ridge-1)`}
              opacity={config.layers[1].opacity}
            />
            <path
              d={ridgePaths[2]}
              fill={`url(#${uid}-ridge-2)`}
              opacity={config.layers[2].opacity}
            />
            <path
              d={ridgePaths[3]}
              fill={`url(#${uid}-ridge-3)`}
              opacity={config.layers[3].opacity}
            />
          </svg>
        </div>

        <div className="vista-backdrop__shade" />
        <div className="vista-backdrop__vignette" />
      </div>

      {children != null && (
        <div className="vista-backdrop__content">{children}</div>
      )}
    </div>
  );
}

export default VistaBackdrop;
