import { motion } from 'motion/react';
import { Truck } from 'lucide-react';
import { useMemo, useId } from 'react';

const ROUTE_POINTS: [number, number][] = [
  [28, 148],
  [64, 132],
  [102, 142],
  [138, 118],
  [168, 128],
  [198, 98],
  [232, 108],
  [268, 72],
  [302, 48],
];

const START = ROUTE_POINTS[0];
const END = ROUTE_POINTS[ROUTE_POINTS.length - 1];

function polylineLength(pts: [number, number][]): number {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i][0] - pts[i - 1][0];
    const dy = pts[i][1] - pts[i - 1][1];
    len += Math.hypot(dx, dy);
  }
  return len;
}

function pointAtDistance(pts: [number, number][], dist: number): { x: number; y: number; angle: number } {
  if (pts.length < 2) return { x: pts[0]?.[0] ?? 0, y: pts[0]?.[1] ?? 0, angle: 0 };
  let remaining = dist;
  for (let i = 1; i < pts.length; i++) {
    const ax = pts[i - 1][0];
    const ay = pts[i - 1][1];
    const bx = pts[i][0];
    const by = pts[i][1];
    const seg = Math.hypot(bx - ax, by - ay);
    if (remaining <= seg) {
      const t = seg < 1e-6 ? 0 : remaining / seg;
      const x = ax + (bx - ax) * t;
      const y = ay + (by - ay) * t;
      const angle = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
      return { x, y, angle };
    }
    remaining -= seg;
  }
  const last = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  const angle = (Math.atan2(last[1] - prev[1], last[0] - prev[0]) * 180) / Math.PI;
  return { x: last[0], y: last[1], angle };
}

interface LogisticsRouteMapProps {
  progress: number;
}

export function LogisticsRouteMap({ progress }: LogisticsRouteMapProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `rg-${uid}`;
  const glowGradId = `rgg-${uid}`;
  const gridId = `grid-${uid}`;
  const blurId = `blur-${uid}`;

  const totalLen = useMemo(() => polylineLength(ROUTE_POINTS), []);
  const pointsAttr = ROUTE_POINTS.map((p) => `${p[0]},${p[1]}`).join(' ');

  const clamped = Math.min(1, Math.max(0, progress));
  const truckDist = clamped * totalLen;
  const truck = useMemo(() => pointAtDistance(ROUTE_POINTS, truckDist), [truckDist]);

  const dashOffset = totalLen * (1 - clamped);

  const leftPct = (truck.x / 320) * 100;
  const topPct = (truck.y / 180) * 100;

  /** Lucide Truck 默认同屏幕 +x（向右）；与路径切向角一致 */
  const truckRotation = truck.angle;

  return (
    <div
      className="relative w-full overflow-hidden rounded-[20px]"
      style={{
        aspectRatio: '320 / 180',
        background:
          'radial-gradient(ellipse 120% 80% at 50% 45%, rgba(55,42,52,0.55) 0%, rgba(18,14,22,0.98) 65%, #121018 100%)',
        border: '1px solid rgba(255,255,255,0.12)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
      }}
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 320 180"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F4A261" />
            <stop offset="55%" stopColor="#E64A19" />
            <stop offset="100%" stopColor="#C0392B" />
          </linearGradient>
          <linearGradient id={glowGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(230,74,25,0.35)" />
            <stop offset="100%" stopColor="rgba(230,74,25,0)" />
          </linearGradient>
          <pattern id={gridId} width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="rgba(255,255,255,0.035)"
              strokeWidth="0.5"
            />
          </pattern>
          <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect width="320" height="180" fill={`url(#${gridId})`} />
        <rect width="320" height="180" fill={`url(#${glowGradId})`} opacity="0.5" />

        <rect x="196" y="10" width="52" height="32" rx="5" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.06)" />
        <rect x="44" y="20" width="40" height="26" rx="4" fill="rgba(255,255,255,0.035)" />
        <ellipse cx="256" cy="128" rx="22" ry="18" fill="rgba(76,217,100,0.06)" />
        <ellipse cx="92" cy="92" rx="18" ry="14" fill="rgba(230,74,25,0.05)" />

        {/* 发件 / 收件锚点 */}
        <g transform={`translate(${START[0]},${START[1]})`}>
          <circle r="14" fill="rgba(76,217,100,0.15)" />
          <circle r="7" fill="#3D9E54" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
          <text x="0" y="4" textAnchor="middle" fill="#F8F2EB" fontSize="8" fontWeight="700" fontFamily="system-ui,sans-serif">
            发
          </text>
        </g>
        <g transform={`translate(${END[0]},${END[1]})`}>
          <circle r="14" fill="rgba(230,74,25,0.18)" />
          <circle r="7" fill="#E64A19" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
          <text x="0" y="4" textAnchor="middle" fill="#F8F2EB" fontSize="8" fontWeight="700" fontFamily="system-ui,sans-serif">
            收
          </text>
        </g>

        <polyline
          points={pointsAttr}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points={pointsAttr}
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <motion.polyline
          points={pointsAttr}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={`${totalLen}`}
          initial={false}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          filter={`url(#${blurId})`}
        />

        <text x="14" y="172" fill="rgba(248,242,235,0.4)" fontSize="9" fontFamily="system-ui, sans-serif">
          自贡仓
        </text>
        <text x="252" y="20" fill="rgba(248,242,235,0.4)" fontSize="9" fontFamily="system-ui, sans-serif">
          目的地
        </text>
      </svg>

      <motion.div
        className="pointer-events-none absolute flex items-center justify-center"
        style={{ width: 44, height: 44, marginLeft: -22, marginTop: -22 }}
        initial={false}
        animate={{
          left: `${leftPct}%`,
          top: `${topPct}%`,
          rotate: truckRotation,
        }}
        transition={{ type: 'spring', stiffness: 130, damping: 22 }}
      >
        <motion.div
          className="flex h-10 w-10 items-center justify-center rounded-xl"
          style={{
            background: 'linear-gradient(160deg, #2D1B16 0%, #1A1210 100%)',
            border: '2px solid rgba(230, 74, 25, 0.85)',
            boxShadow:
              '0 0 0 3px rgba(230,74,25,0.2), 0 4px 14px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.12)',
          }}
          animate={{ scale: [1, 1.04, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Truck className="h-5 w-5" strokeWidth={2.25} style={{ color: '#F8F2EB' }} aria-hidden />
        </motion.div>
      </motion.div>

      <p
        className="pointer-events-none absolute bottom-2 left-0 right-0 text-center text-[10px]"
        style={{ color: 'rgba(248,242,235,0.38)' }}
      >
        示意地图 · 车辆沿路线行驶方向与进度联动
      </p>
    </div>
  );
}
