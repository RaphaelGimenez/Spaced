import { ACCENT } from '../constants';
import type { Anchor, AnchorVal } from '../constants';

export const ANCHOR_POINTS: Anchor[] = [
  { x: 0, y: 0 }, { x: 0.5, y: 0 }, { x: 1, y: 0 },
  { x: 0, y: 0.5 }, { x: 0.5, y: 0.5 }, { x: 1, y: 0.5 },
  { x: 0, y: 1 }, { x: 0.5, y: 1 }, { x: 1, y: 1 },
];

export function AnchorGrid({ anchor, onChange }: { anchor: Anchor; onChange: (a: Anchor) => void }) {
  const S = 80, P = 14, INNER = S - P * 2;
  return (
    <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} style={{ display: 'block' }}>
      <rect x={P} y={P} width={INNER} height={INNER}
        fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth="1" />
      <line x1={P + INNER / 2} y1={P} x2={P + INNER / 2} y2={P + INNER}
        stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <line x1={P} y1={P + INNER / 2} x2={P + INNER} y2={P + INNER / 2}
        stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      {ANCHOR_POINTS.map((pt) => {
        const cx = P + pt.x * INNER;
        const cy = P + pt.y * INNER;
        const isActive = anchor.x === pt.x && anchor.y === pt.y;
        return (
          <circle key={`${pt.x}-${pt.y}`}
            cx={cx} cy={cy} r={isActive ? 4.5 : 3.5}
            fill={isActive ? ACCENT : 'rgba(255,255,255,0.06)'}
            stroke={isActive ? ACCENT : 'rgba(255,255,255,0.35)'}
            strokeWidth="1.5"
            style={{ cursor: 'pointer', transition: 'all 0.1s' }}
            onClick={() => onChange({ x: pt.x as AnchorVal, y: pt.y as AnchorVal })}
          />
        );
      })}
    </svg>
  );
}

/** Tiny 3×3 dot grid shown inside the anchor toggle button */
export function AnchorIcon({ anchor }: { anchor: Anchor }) {
  const S = 13, P = 1.5, INNER = S - P * 2;
  return (
    <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} style={{ display: 'block', flexShrink: 0 }}>
      <rect x={P} y={P} width={INNER} height={INNER}
        fill="none" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.4" />
      {ANCHOR_POINTS.map((pt) => {
        const cx = P + pt.x * INNER;
        const cy = P + pt.y * INNER;
        const isActive = anchor.x === pt.x && anchor.y === pt.y;
        return (
          <circle key={`${pt.x}-${pt.y}`} cx={cx} cy={cy}
            r={isActive ? 1.8 : 1.1}
            fill={isActive ? ACCENT : 'currentColor'}
            fillOpacity={isActive ? 1 : 0.35}
          />
        );
      })}
    </svg>
  );
}
