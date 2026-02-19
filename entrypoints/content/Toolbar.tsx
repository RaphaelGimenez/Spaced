import { useRef, useState } from 'react';
import { ACCENT, QUICK_SIZES, SNAP_MARGIN } from './constants';
import type { Anchor, AnchorVal, Pos } from './constants';

// ─── Styles ───────────────────────────────────────────────────────────────────

const CSS = `
  .spaced-root * { box-sizing: border-box; }

  .spaced-drag {
    display: flex; align-items: center; justify-content: space-between;
    padding: 4px 6px; cursor: grab; user-select: none;
    border-bottom: 1px solid rgba(255,255,255,0.07);
  }
  .spaced-drag:active { cursor: grabbing; }

  .spaced-snap { display: flex; gap: 2px; }
  .spaced-snap button {
    background: none; border: none; color: rgba(255,255,255,0.35);
    font-size: 13px; width: 22px; height: 22px; cursor: pointer;
    border-radius: 4px; display: flex; align-items: center;
    justify-content: center; padding: 0; transition: background 0.1s, color 0.1s;
  }
  .spaced-snap button:hover { background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.8); }

  .spaced-grip { display: flex; gap: 3px; align-items: center; pointer-events: none; }
  .spaced-grip span {
    display: block; width: 3px; height: 3px; border-radius: 50%;
    background: rgba(255,255,255,0.25);
    box-shadow: 0 5px 0 rgba(255,255,255,0.25), 0 10px 0 rgba(255,255,255,0.25),
                6px 0 0 rgba(255,255,255,0.25), 6px 5px 0 rgba(255,255,255,0.25),
                6px 10px 0 rgba(255,255,255,0.25);
  }

  .spaced-columns {
    display: flex; overflow: hidden;
    max-height: 600px;
    transition: max-height 0.22s ease;
  }
  .spaced-columns.minimized { max-height: 0; }

  .spaced-body { padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 10px; min-width: 280px; }

  .spaced-size-row { display: flex; align-items: baseline; gap: 6px; }
  .spaced-size-label {
    font-size: 10px; font-family: ui-monospace, monospace;
    text-transform: uppercase; letter-spacing: 0.08em;
    color: rgba(255,255,255,0.4); line-height: 1;
  }
  .spaced-size-input {
    background: none; border: none; outline: none; color: #fff;
    font-size: 22px; font-weight: 600; font-family: ui-monospace, monospace;
    width: 56px; padding: 0; line-height: 1; -moz-appearance: textfield;
  }
  .spaced-size-input::-webkit-inner-spin-button,
  .spaced-size-input::-webkit-outer-spin-button { -webkit-appearance: none; }
  .spaced-size-unit { font-size: 12px; color: rgba(255,255,255,0.3); font-family: ui-monospace, monospace; }

  .spaced-slider-wrap { position: relative; height: 4px; margin: 6px 0; }
  .spaced-slider-track { position: absolute; inset: 0; background: rgba(255,255,255,0.12); border-radius: 2px; }
  .spaced-slider-fill {
    position: absolute; top: 0; left: 0; height: 100%;
    background: ${ACCENT}; border-radius: 2px; pointer-events: none;
  }
  .spaced-slider {
    position: absolute; inset: 0; width: 100%; margin: 0;
    opacity: 0; cursor: pointer; height: 100%; -webkit-appearance: none;
  }
  .spaced-slider-thumb {
    position: absolute; top: 50%; transform: translate(-50%, -50%);
    width: 14px; height: 14px; border-radius: 50%; background: #fff;
    box-shadow: 0 0 0 3px ${ACCENT}55, 0 1px 4px rgba(0,0,0,0.5); pointer-events: none;
  }

  .spaced-presets { display: flex; gap: 4px; }
  .spaced-preset {
    flex: 1; padding: 5px 0; background: rgba(255,255,255,0.07);
    border: 1px solid transparent; border-radius: 6px; color: rgba(255,255,255,0.55);
    font-size: 11px; font-family: ui-monospace, monospace; cursor: pointer;
    transition: background 0.1s, color 0.1s, border-color 0.1s; text-align: center;
  }
  .spaced-preset:hover { background: rgba(255,255,255,0.13); color: rgba(255,255,255,0.9); }
  .spaced-preset.active { background: ${ACCENT}22; border-color: ${ACCENT}88; color: ${ACCENT}; }

  .spaced-divider { height: 1px; background: rgba(255,255,255,0.07); margin: 0 -14px; }

  .spaced-tool-row { display: flex; gap: 5px; }
  .spaced-tool-btn {
    flex: 1; padding: 7px 8px;
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
    border-radius: 8px; color: rgba(255,255,255,0.5); font-size: 11.5px;
    font-family: system-ui, sans-serif; cursor: pointer;
    transition: background 0.1s, color 0.1s, border-color 0.1s; letter-spacing: 0.01em;
    display: flex; align-items: center; justify-content: center; gap: 5px;
  }
  .spaced-tool-btn:hover { background: rgba(255,255,255,0.09); color: rgba(255,255,255,0.85); border-color: rgba(255,255,255,0.14); }
  .spaced-tool-btn.active { background: rgba(255,100,60,0.09); border-color: rgba(255,100,60,0.38); color: #e87a58; }
  .spaced-tool-btn.active:hover { background: rgba(255,100,60,0.15); }
  .spaced-tool-btn.anchor-active { background: ${ACCENT}15; border-color: ${ACCENT}55; color: ${ACCENT}; }
  .spaced-tool-btn.anchor-active:hover { background: ${ACCENT}22; }
  .spaced-btn-key {
    font-family: ui-monospace, monospace; font-size: 9px;
    opacity: 0.6; line-height: 1; letter-spacing: 0;
  }

  .spaced-hints { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 16px; }
  .spaced-hint { display: flex; align-items: center; gap: 5px; }
  .spaced-hint.dimmed { opacity: 0.3; }
  .spaced-kbd {
    font-family: ui-monospace, monospace; font-size: 9px; line-height: 1.5;
    padding: 1px 4px; border-radius: 3px; white-space: nowrap;
    background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.09);
    color: rgba(255,255,255,0.28); transition: background 0.12s, border-color 0.12s, color 0.12s;
  }
  .spaced-kbd.active { background: ${ACCENT}22; border-color: ${ACCENT}60; color: ${ACCENT}; }
  .spaced-hint-label { font-size: 10px; color: rgba(255,255,255,0.22); transition: color 0.12s; }
  .spaced-hint.active .spaced-hint-label { color: rgba(255,255,255,0.75); }

  .spaced-anchor-panel {
    width: 0; overflow: hidden; flex-shrink: 0;
    border-left: 1px solid transparent;
    display: flex; align-items: center; justify-content: center;
    transition: width 0.18s ease, border-color 0.18s;
  }
  .spaced-anchor-panel.open {
    width: 108px;
    border-left-color: rgba(255,255,255,0.07);
  }
  .spaced-anchor-dot {
    cursor: pointer; transition: r 0.1s;
  }
  .spaced-anchor-dot:hover circle { stroke: rgba(255,255,255,0.8); }

  .spaced-modal-backdrop {
    position: fixed; inset: 0; pointer-events: auto;
    background: rgba(0,0,0,0.55); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center;
  }
  .spaced-modal {
    background: rgba(18,18,22,0.97); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(255,255,255,0.11); border-radius: 14px;
    box-shadow: 0 24px 64px rgba(0,0,0,0.65), 0 1px 0 rgba(255,255,255,0.05) inset;
    width: 340px; max-width: calc(100vw - 40px); max-height: calc(100vh - 80px);
    overflow-y: auto; padding: 20px 22px;
    font-family: system-ui, sans-serif; color: rgba(255,255,255,0.7);
  }
  .spaced-modal-header {
    display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;
  }
  .spaced-modal-title { font-size: 13.5px; font-weight: 600; color: #fff; letter-spacing: -0.01em; }
  .spaced-modal-close {
    background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.1);
    border-radius: 6px; color: rgba(255,255,255,0.45); cursor: pointer;
    width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;
    font-size: 14px; line-height: 1; transition: background 0.1s, color 0.1s;
  }
  .spaced-modal-close:hover { background: rgba(255,255,255,0.12); color: rgba(255,255,255,0.9); }
  .spaced-modal-section { margin-bottom: 18px; }
  .spaced-modal-section:last-child { margin-bottom: 0; }
  .spaced-modal-section-title {
    font-size: 9px; font-family: ui-monospace, monospace; text-transform: uppercase;
    letter-spacing: 0.1em; color: rgba(255,255,255,0.28); margin-bottom: 8px;
  }
  .spaced-modal-row {
    display: flex; align-items: baseline; justify-content: space-between;
    gap: 12px; padding: 5px 0; font-size: 11.5px; line-height: 1.45;
    border-bottom: 1px solid rgba(255,255,255,0.05);
  }
  .spaced-modal-row:last-child { border-bottom: none; padding-bottom: 0; }
  .spaced-modal-desc { color: rgba(255,255,255,0.45); font-size: 11px; flex: 1; }
  .spaced-modal-keys { display: flex; gap: 3px; flex-shrink: 0; }
`;

// ─── Sub-components ───────────────────────────────────────────────────────────

const ANCHOR_POINTS: Anchor[] = [
  { x: 0, y: 0 }, { x: 0.5, y: 0 }, { x: 1, y: 0 },
  { x: 0, y: 0.5 }, { x: 0.5, y: 0.5 }, { x: 1, y: 0.5 },
  { x: 0, y: 1 }, { x: 0.5, y: 1 }, { x: 1, y: 1 },
];

function AnchorGrid({ anchor, onChange }: { anchor: Anchor; onChange: (a: Anchor) => void }) {
  const S = 80, P = 14, INNER = S - P * 2;
  return (
    <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} style={{ display: 'block' }}>
      {/* Box outline */}
      <rect x={P} y={P} width={INNER} height={INNER}
        fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth="1" />
      {/* Center cross */}
      <line x1={P + INNER / 2} y1={P} x2={P + INNER / 2} y2={P + INNER}
        stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <line x1={P} y1={P + INNER / 2} x2={P + INNER} y2={P + INNER / 2}
        stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      {/* Anchor points */}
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

function CrosshairIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style={{ display: 'block', flexShrink: 0 }}>
      <circle cx="6.5" cy="6.5" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <line x1="6.5" y1="0" x2="6.5" y2="3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="6.5" y1="9.5" x2="6.5" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="0" y1="6.5" x2="3.5" y2="6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="9.5" y1="6.5" x2="13" y2="6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ChevronIcon({ up }: { up: boolean }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ display: 'block' }}>
      <path
        d={up ? 'M2 6.5L5 3.5L8 6.5' : 'M2 3.5L5 6.5L8 3.5'}
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  );
}

/** Tiny 3×3 dot grid shown inside the anchor toggle button */
function AnchorIcon({ anchor }: { anchor: Anchor }) {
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

function InfoIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" style={{ display: 'block' }}>
      <circle cx="5.5" cy="5.5" r="4.5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5.5 5V8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="5.5" cy="3.3" r="0.7" fill="currentColor" />
    </svg>
  );
}

type ShortcutRow = { keys: string[]; desc: string };

const SHORTCUT_ROWS: ShortcutRow[] = [
  { keys: ['⇧S', '⊚'],  desc: 'Resize 1 px at a time' },
  { keys: ['⇧Q', '⊚'],  desc: 'Cycle preset sizes' },
  { keys: ['⇧Y', '⊚'],  desc: 'Move up / down  (pinned)' },
  { keys: ['⇧X', '⊚'],  desc: 'Move left / right  (pinned)' },
  { keys: ['P'],         desc: 'Toggle place-on-click mode' },
];

function InfoModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="spaced-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="spaced-modal">
        <div className="spaced-modal-header">
          <span className="spaced-modal-title">How to use Spaced</span>
          <button className="spaced-modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="spaced-modal-section">
          <div className="spaced-modal-section-title">Box</div>
          <div className="spaced-modal-row">
            <span>The box follows your cursor.</span>
          </div>
          <div className="spaced-modal-row">
            <span>Click the box to <b style={{ color: 'rgba(255,255,255,0.75)', fontWeight: 500 }}>pin</b> it in place. Click again to unpin.</span>
          </div>
          <div className="spaced-modal-row">
            <span>In <b style={{ color: 'rgba(255,255,255,0.75)', fontWeight: 500 }}>place mode</b>, click anywhere on the page to pin the box at the click position. The <b style={{ color: 'rgba(255,255,255,0.75)', fontWeight: 500 }}>origin</b> point aligns with the click.</span>
          </div>
        </div>

        <div className="spaced-modal-section">
          <div className="spaced-modal-section-title">Origin</div>
          <div className="spaced-modal-row">
            <span>Sets which point of the box stays fixed when resizing. Pick a corner, edge midpoint, or center from the 3×3 grid.</span>
          </div>
        </div>

        <div className="spaced-modal-section">
          <div className="spaced-modal-section-title">Keyboard shortcuts  <span style={{ opacity: 0.5 }}>(⊚ = scroll wheel)</span></div>
          {SHORTCUT_ROWS.map(({ keys, desc }) => (
            <div key={desc} className="spaced-modal-row">
              <span className="spaced-modal-desc">{desc}</span>
              <span className="spaced-modal-keys">
                {keys.map((k) => (
                  <span key={k} className="spaced-kbd">{k}</span>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

function useToolbarDrag(initial: () => Pos) {
  const [pos, setPos] = useState<Pos>(initial);
  const ref = useRef<HTMLDivElement>(null);

  function onMouseDown(e: React.MouseEvent) {
    e.preventDefault();
    const ox = e.clientX - pos.x;
    const oy = e.clientY - pos.y;
    const onMove = (e: MouseEvent) => setPos({ x: e.clientX - ox, y: e.clientY - oy });
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }

  function snapTo(corner: 'tl' | 'tr' | 'bl' | 'br') {
    const w = ref.current?.offsetWidth ?? 280;
    const h = ref.current?.offsetHeight ?? 150;
    setPos({
      x: corner.endsWith('l') ? SNAP_MARGIN : window.innerWidth - w - SNAP_MARGIN,
      y: corner.startsWith('t') ? SNAP_MARGIN : window.innerHeight - h - SNAP_MARGIN,
    });
  }

  return { pos, ref, onMouseDown, snapTo };
}

// ─── Component ────────────────────────────────────────────────────────────────

interface Props {
  size: number;
  onSizeChange: (val: number) => void;
  outlines: boolean;
  onOutlinesChange: (val: boolean) => void;
  pinned: boolean;
  activeShortcut: string | null;
  anchor: Anchor;
  onAnchorChange: (a: Anchor) => void;
  placingMode: boolean;
  onPlacingModeChange: (v: boolean) => void;
}

export function Toolbar({
  size, onSizeChange,
  outlines, onOutlinesChange,
  pinned, activeShortcut,
  anchor, onAnchorChange,
  placingMode, onPlacingModeChange,
}: Props) {
  const { pos, ref, onMouseDown, snapTo } = useToolbarDrag(() => ({
    x: window.innerWidth / 2 - 140,
    y: window.innerHeight - 170,
  }));
  const [minimized, setMinimized] = useState(false);
  const [anchorOpen, setAnchorOpen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const sliderPct = Math.min((size / 200) * 100, 100);

  function SnapBtn({ corner, label, title }: { corner: 'tl' | 'tr' | 'bl' | 'br'; label: string; title: string }) {
    return (
      <button onMouseDown={(e) => e.stopPropagation()} onClick={() => snapTo(corner)} title={title}>
        {label}
      </button>
    );
  }

  return (
    <>
      <style>{CSS}</style>
      {showInfo && <InfoModal onClose={() => setShowInfo(false)} />}
      <div style={{ position: 'fixed', left: pos.x, top: pos.y, pointerEvents: 'auto' }}>
        <div
          ref={ref}
          className="spaced-root"
          style={{
            background: 'rgba(18,18,22,0.93)',
            backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
            borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.06) inset',
            overflow: 'hidden', fontFamily: 'system-ui, sans-serif',
          }}
        >
          {/* Drag handle — always full width */}
          <div className="spaced-drag" onMouseDown={onMouseDown}>
            <div className="spaced-snap">
              <button
                onMouseDown={(e) => e.stopPropagation()}
                onClick={() => setShowInfo(true)}
                title="How to use"
              >
                <InfoIcon />
              </button>
              <SnapBtn corner="tl" label="↖" title="Top-left" />
              <SnapBtn corner="bl" label="↙" title="Bottom-left" />
            </div>
            <div className="spaced-grip"><span /><span /></div>
            <div className="spaced-snap">
              <SnapBtn corner="tr" label="↗" title="Top-right" />
              <SnapBtn corner="br" label="↘" title="Bottom-right" />
              <button
                onMouseDown={(e) => e.stopPropagation()}
                onClick={() => setMinimized((m) => !m)}
                title={minimized ? 'Expand' : 'Minimize'}
                style={{ marginLeft: 2 }}
              >
                <ChevronIcon up={minimized} />
              </button>
            </div>
          </div>

          {/* Two-column layout: controls | anchor panel */}
          <div className={`spaced-columns${minimized ? ' minimized' : ''}`}>

            {/* Main controls */}
            <div className="spaced-body">
              <div className="spaced-size-row">
                <span className="spaced-size-label">Size</span>
                <input
                  className="spaced-size-input"
                  type="number" min={1} max={512} value={size}
                  onChange={(e) => onSizeChange(e.target.valueAsNumber)}
                />
                <span className="spaced-size-unit">px</span>
              </div>

              <div className="spaced-slider-wrap">
                <div className="spaced-slider-track" />
                <div className="spaced-slider-fill" style={{ width: `${sliderPct}%` }} />
                <div className="spaced-slider-thumb" style={{ left: `${sliderPct}%` }} />
                <input
                  className="spaced-slider"
                  type="range" min={1} max={200} value={Math.min(size, 200)}
                  onChange={(e) => onSizeChange(e.target.valueAsNumber)}
                />
              </div>

              <div className="spaced-presets">
                {QUICK_SIZES.map((s) => (
                  <button
                    key={s}
                    className={`spaced-preset${size === s ? ' active' : ''}`}
                    onClick={() => onSizeChange(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="spaced-divider" />

              <div className="spaced-tool-row">
                <button
                  className={`spaced-tool-btn${outlines ? ' active' : ''}`}
                  onClick={() => onOutlinesChange(!outlines)}
                >
                  {outlines ? 'Hide outlines' : 'Outline elements'}
                </button>
                <button
                  className={`spaced-tool-btn${placingMode ? ' anchor-active' : ''}`}
                  style={{ flex: '0 0 auto', padding: '7px 10px' }}
                  onClick={() => onPlacingModeChange(!placingMode)}
                  title="Place at click (P)"
                >
                  <CrosshairIcon />
                  <span className="spaced-btn-key">P</span>
                </button>
                <button
                  className={`spaced-tool-btn${anchorOpen ? ' anchor-active' : ''}`}
                  style={{ flex: '0 0 auto', padding: '7px 10px' }}
                  onClick={() => setAnchorOpen((o) => !o)}
                  title="Origin"
                >
                  <AnchorIcon anchor={anchor} />
                </button>
              </div>

              <div className="spaced-divider" />

              <div className="spaced-hints">
                {([
                  { key: 's', label: 'size',       icon: '↕' },
                  { key: 'q', label: 'presets',    icon: '↕' },
                  { key: 'y', label: 'vertical',   icon: '↕', needsPin: true },
                  { key: 'x', label: 'horizontal', icon: '↔', needsPin: true },
                ] as { key: string; label: string; icon: string; needsPin?: boolean }[]).map(
                  ({ key, label, icon, needsPin }) => {
                    const isActive = activeShortcut === key;
                    const dimmed = needsPin && !pinned;
                    return (
                      <div key={key} className={`spaced-hint${isActive ? ' active' : ''}${dimmed ? ' dimmed' : ''}`}>
                        <span className={`spaced-kbd${isActive ? ' active' : ''}`}>⇧{key.toUpperCase()} {icon}</span>
                        <span className="spaced-hint-label">{label}</span>
                      </div>
                    );
                  },
                )}
              </div>
            </div>

            {/* Anchor panel */}
            <div className={`spaced-anchor-panel${anchorOpen ? ' open' : ''}`}>
              <div>
                <div style={{
                  fontSize: 9, fontFamily: 'ui-monospace, monospace', textTransform: 'uppercase',
                  letterSpacing: '0.08em', color: 'rgba(255,255,255,0.3)',
                  textAlign: 'center', marginBottom: 4,
                }}>
                  Origin
                </div>
                <AnchorGrid anchor={anchor} onChange={onAnchorChange} />
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
