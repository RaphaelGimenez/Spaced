import { useRef, useState } from 'react';
import { ACCENT, QUICK_SIZES, SNAP_MARGIN } from './constants';
import type { Pos } from './constants';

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

  .spaced-body { padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 10px; }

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

  .spaced-outline-btn {
    width: 100%; padding: 7px;
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
    border-radius: 7px; color: rgba(255,255,255,0.5); font-size: 11.5px;
    font-family: system-ui, sans-serif; cursor: pointer;
    transition: background 0.1s, color 0.1s, border-color 0.1s; letter-spacing: 0.01em;
  }
  .spaced-outline-btn:hover { background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.85); border-color: rgba(255,255,255,0.15); }
  .spaced-outline-btn.active { background: rgba(255,100,60,0.12); border-color: rgba(255,100,60,0.45); color: #ff7a52; }
`;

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
}

export function Toolbar({ size, onSizeChange, outlines, onOutlinesChange }: Props) {
  const { pos, ref, onMouseDown, snapTo } = useToolbarDrag(() => ({
    x: window.innerWidth / 2 - 140,
    y: window.innerHeight - 170,
  }));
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
      <div style={{ position: 'fixed', left: pos.x, top: pos.y, pointerEvents: 'auto' }}>
        <div
          ref={ref}
          className="spaced-root"
          style={{
            background: 'rgba(18,18,22,0.93)',
            backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
            borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.06) inset',
            minWidth: 280, overflow: 'hidden', fontFamily: 'system-ui, sans-serif',
          }}
        >
          {/* Drag handle */}
          <div className="spaced-drag" onMouseDown={onMouseDown}>
            <div className="spaced-snap">
              <SnapBtn corner="tl" label="↖" title="Top-left" />
              <SnapBtn corner="bl" label="↙" title="Bottom-left" />
            </div>
            <div className="spaced-grip"><span /><span /></div>
            <div className="spaced-snap">
              <SnapBtn corner="tr" label="↗" title="Top-right" />
              <SnapBtn corner="br" label="↘" title="Bottom-right" />
            </div>
          </div>

          {/* Controls */}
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

            <button
              className={`spaced-outline-btn${outlines ? ' active' : ''}`}
              onClick={() => onOutlinesChange(!outlines)}
            >
              {outlines ? 'Hide outlines' : 'Outline elements'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
