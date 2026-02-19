import { useState } from 'react';
import { QUICK_SIZES } from './constants';
import type { Anchor } from './constants';
import { CSS } from './toolbar/styles';
import { ChevronIcon, CrosshairIcon, InfoIcon } from './toolbar/icons';
import { AnchorGrid, AnchorIcon } from './toolbar/AnchorGrid';
import { InfoModal } from './toolbar/InfoModal';
import { useToolbarDrag } from './toolbar/useToolbarDrag';

// ─── Props ────────────────────────────────────────────────────────────────────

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

// ─── Component ────────────────────────────────────────────────────────────────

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
          {/* Drag handle */}
          <div className="spaced-drag" onMouseDown={onMouseDown}>
            <div className="spaced-snap">
              <button onMouseDown={(e) => e.stopPropagation()} onClick={() => setShowInfo(true)} title="How to use">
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
                  <button key={s} className={`spaced-preset${size === s ? ' active' : ''}`} onClick={() => onSizeChange(s)}>
                    {s}
                  </button>
                ))}
              </div>

              <div className="spaced-divider" />

              <div className="spaced-tool-row">
                <button className={`spaced-tool-btn${outlines ? ' active' : ''}`} onClick={() => onOutlinesChange(!outlines)}>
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
                ] as { key: string; label: string; icon: string; needsPin?: boolean }[]).map(({ key, label, icon, needsPin }) => {
                  const isActive = activeShortcut === key;
                  const dimmed = needsPin && !pinned;
                  return (
                    <div key={key} className={`spaced-hint${isActive ? ' active' : ''}${dimmed ? ' dimmed' : ''}`}>
                      <span className={`spaced-kbd${isActive ? ' active' : ''}`}>⇧{key.toUpperCase()} {icon}</span>
                      <span className="spaced-hint-label">{label}</span>
                    </div>
                  );
                })}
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
