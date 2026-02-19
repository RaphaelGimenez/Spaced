import { useEffect, useRef, useState } from 'react';
import { MantineProvider } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';

const QUICK_SIZES = [4, 8, 12, 16, 24, 32];
const DEFAULT_SIZE = 32;
const SNAP_MARGIN = 16;
const ACCENT = '#2f9eff';

const TOOLBAR_CSS = `
  .spaced-root * { box-sizing: border-box; }

  .spaced-drag {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 6px;
    cursor: grab;
    user-select: none;
    border-bottom: 1px solid rgba(255,255,255,0.07);
  }
  .spaced-drag:active { cursor: grabbing; }

  .spaced-snap {
    display: flex;
    gap: 2px;
  }

  .spaced-snap button {
    background: none;
    border: none;
    color: rgba(255,255,255,0.35);
    font-size: 13px;
    width: 22px;
    height: 22px;
    cursor: pointer;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    transition: background 0.1s, color 0.1s;
  }
  .spaced-snap button:hover {
    background: rgba(255,255,255,0.1);
    color: rgba(255,255,255,0.8);
  }

  .spaced-grip {
    display: flex;
    gap: 3px;
    align-items: center;
    pointer-events: none;
  }
  .spaced-grip span {
    display: block;
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: rgba(255,255,255,0.25);
    box-shadow: 0 5px 0 rgba(255,255,255,0.25), 0 10px 0 rgba(255,255,255,0.25),
                6px 0 0 rgba(255,255,255,0.25), 6px 5px 0 rgba(255,255,255,0.25), 6px 10px 0 rgba(255,255,255,0.25);
  }

  .spaced-body {
    padding: 12px 14px 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .spaced-size-row {
    display: flex;
    align-items: baseline;
    gap: 6px;
  }
  .spaced-size-label {
    font-size: 10px;
    font-family: ui-monospace, monospace;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: rgba(255,255,255,0.4);
    line-height: 1;
  }
  .spaced-size-input {
    background: none;
    border: none;
    outline: none;
    color: #fff;
    font-size: 22px;
    font-weight: 600;
    font-family: ui-monospace, monospace;
    width: 56px;
    padding: 0;
    line-height: 1;
    -moz-appearance: textfield;
  }
  .spaced-size-input::-webkit-inner-spin-button,
  .spaced-size-input::-webkit-outer-spin-button { -webkit-appearance: none; }
  .spaced-size-unit {
    font-size: 12px;
    color: rgba(255,255,255,0.3);
    font-family: ui-monospace, monospace;
  }

  .spaced-slider-wrap {
    position: relative;
    height: 4px;
    margin: 6px 0;
  }
  .spaced-slider-track {
    position: absolute;
    inset: 0;
    background: rgba(255,255,255,0.12);
    border-radius: 2px;
  }
  .spaced-slider-fill {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    background: ${ACCENT};
    border-radius: 2px;
    pointer-events: none;
  }
  .spaced-slider {
    position: absolute;
    inset: 0;
    width: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
    height: 100%;
    -webkit-appearance: none;
  }
  .spaced-slider-thumb {
    position: absolute;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 0 3px ${ACCENT}55, 0 1px 4px rgba(0,0,0,0.5);
    pointer-events: none;
    transition: box-shadow 0.15s;
  }

  .spaced-presets {
    display: flex;
    gap: 4px;
  }
  .spaced-preset {
    flex: 1;
    padding: 5px 0;
    background: rgba(255,255,255,0.07);
    border: 1px solid transparent;
    border-radius: 6px;
    color: rgba(255,255,255,0.55);
    font-size: 11px;
    font-family: ui-monospace, monospace;
    cursor: pointer;
    transition: background 0.1s, color 0.1s, border-color 0.1s;
    text-align: center;
  }
  .spaced-preset:hover {
    background: rgba(255,255,255,0.13);
    color: rgba(255,255,255,0.9);
  }
  .spaced-preset.active {
    background: ${ACCENT}22;
    border-color: ${ACCENT}88;
    color: ${ACCENT};
  }

  .spaced-divider {
    height: 1px;
    background: rgba(255,255,255,0.07);
    margin: 0 -14px;
  }

  .spaced-outline-btn {
    width: 100%;
    padding: 7px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 7px;
    color: rgba(255,255,255,0.5);
    font-size: 11.5px;
    font-family: system-ui, sans-serif;
    cursor: pointer;
    transition: background 0.1s, color 0.1s, border-color 0.1s;
    letter-spacing: 0.01em;
  }
  .spaced-outline-btn:hover {
    background: rgba(255,255,255,0.1);
    color: rgba(255,255,255,0.85);
    border-color: rgba(255,255,255,0.15);
  }
  .spaced-outline-btn.active {
    background: rgba(255, 100, 60, 0.12);
    border-color: rgba(255, 100, 60, 0.45);
    color: #ff7a52;
  }
`;

interface Pos {
  x: number;
  y: number;
}

function useToolbarDrag(initial: () => Pos) {
  const [pos, setPos] = useState<Pos>(initial);
  const toolbarRef = useRef<HTMLDivElement>(null);

  function onDragHandleMouseDown(e: React.MouseEvent) {
    e.preventDefault();
    const offsetX = e.clientX - pos.x;
    const offsetY = e.clientY - pos.y;
    function onMove(e: MouseEvent) {
      setPos({ x: e.clientX - offsetX, y: e.clientY - offsetY });
    }
    function onUp() {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    }
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }

  function snapToCorner(corner: 'tl' | 'tr' | 'bl' | 'br') {
    const w = toolbarRef.current?.offsetWidth ?? 280;
    const h = toolbarRef.current?.offsetHeight ?? 150;
    const m = SNAP_MARGIN;
    setPos({
      x: corner === 'tl' || corner === 'bl' ? m : window.innerWidth - w - m,
      y: corner === 'tl' || corner === 'tr' ? m : window.innerHeight - h - m,
    });
  }

  return { pos, toolbarRef, onDragHandleMouseDown, snapToCorner };
}

export default function SpacingOverlay() {
  const [active, setActive] = useState(false);
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [mousePos, setMousePos] = useState<Pos>({ x: -9999, y: -9999 });
  const [pinnedPos, setPinnedPos] = useState<Pos>({ x: 0, y: 0 });
  const [pinned, { toggle: togglePinned, close: unpin }] = useDisclosure(false);
  const [outlines, setOutlines] = useState(false);
  const { pos, toolbarRef, onDragHandleMouseDown, snapToCorner } = useToolbarDrag(
    () => ({ x: window.innerWidth / 2 - 140, y: window.innerHeight - 170 }),
  );

  useEffect(() => {
    browser.storage.local.get(['active', 'size']).then((result) => {
      if (typeof result.active === 'boolean') setActive(result.active);
      if (typeof result.size === 'number') setSize(result.size);
    });
  }, []);

  // Inject / remove outline style into the main document and all same-origin iframes
  useEffect(() => {
    const id = '__spaced_outlines';
    const css = `* { outline: 1px solid rgba(255, 100, 60, 0.55) !important; }`;

    function inject(doc: Document) {
      if (doc.getElementById(id)) return;
      const el = doc.createElement('style');
      el.id = id;
      el.textContent = css;
      doc.head?.appendChild(el);
    }

    function eject(doc: Document) {
      doc.getElementById(id)?.remove();
    }

    function forEachFrame(fn: (doc: Document) => void) {
      fn(document);
      document.querySelectorAll('iframe').forEach((iframe) => {
        try {
          const doc = iframe.contentDocument;
          if (doc) fn(doc);
        } catch {
          // cross-origin — skip
        }
      });
    }

    if (outlines) {
      forEachFrame(inject);
      return () => forEachFrame(eject);
    } else {
      forEachFrame(eject);
    }
  }, [outlines]);

  // Remove outlines when extension is toggled off
  useEffect(() => {
    if (!active) setOutlines(false);
  }, [active]);

  useEffect(() => {
    function handleStorageChange(
      changes: Record<string, { newValue?: unknown; oldValue?: unknown }>,
    ) {
      if ('active' in changes) {
        const next = changes.active.newValue as boolean;
        setActive(next);
        if (!next) unpin();
      }
      if ('size' in changes) setSize(changes.size.newValue as number);
    }
    browser.storage.onChanged.addListener(handleStorageChange);
    return () => browser.storage.onChanged.removeListener(handleStorageChange);
  }, [unpin]);

  useEffect(() => {
    if (!active) return;
    function handleMouseMove(e: MouseEvent) {
      setMousePos({ x: e.clientX, y: e.clientY });
    }
    document.addEventListener('mousemove', handleMouseMove);
    const iframes = Array.from(document.querySelectorAll('iframe'));
    const saved = iframes.map((f) => f.style.pointerEvents);
    iframes.forEach((f) => (f.style.pointerEvents = 'none'));
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      iframes.forEach((f, i) => (f.style.pointerEvents = saved[i]));
    };
  }, [active]);

  function handleSizeChange(val: number) {
    const clamped = Math.max(1, Math.min(512, val));
    setSize(clamped);
    browser.storage.local.set({ size: clamped });
  }

  function handleBoxClick() {
    if (!pinned) setPinnedPos(mousePos);
    togglePinned();
  }

  if (!active) return null;

  const boxPos = pinned ? pinnedPos : mousePos;
  const half = size / 2;
  const sliderPct = Math.min((size / 200) * 100, 100);

  return (
    <MantineProvider>
      <style>{TOOLBAR_CSS}</style>
      <div
        style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 2147483646 }}
      >
        {/* Spacing box */}
        <div
          onClick={handleBoxClick}
          style={{
            position: 'absolute',
            left: boxPos.x - half,
            top: boxPos.y - half,
            width: size,
            height: size,
            border: `2px solid ${ACCENT}`,
            backgroundColor: `${ACCENT}26`,
            boxSizing: 'border-box',
            cursor: 'pointer',
            pointerEvents: 'auto',
          }}
        />
        {/* Size badge */}
        <div
          style={{
            position: 'absolute',
            left: boxPos.x + half + 6,
            top: boxPos.y - half,
            background: ACCENT,
            color: '#fff',
            fontSize: 11,
            fontFamily: 'ui-monospace, monospace',
            padding: '1px 5px',
            borderRadius: 3,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          {size}px
        </div>

        {/* Toolbar */}
        <div
          style={{ position: 'fixed', left: pos.x, top: pos.y, pointerEvents: 'auto' }}
        >
          <div
            ref={toolbarRef}
            className="spaced-root"
            style={{
              background: 'rgba(18, 18, 22, 0.93)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.1)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.06) inset',
              minWidth: 280,
              overflow: 'hidden',
              fontFamily: 'system-ui, sans-serif',
            }}
          >
            {/* Drag handle */}
            <div className="spaced-drag" onMouseDown={onDragHandleMouseDown}>
              <div className="spaced-snap">
                <button onMouseDown={(e) => e.stopPropagation()} onClick={() => snapToCorner('tl')} title="Top-left">↖</button>
                <button onMouseDown={(e) => e.stopPropagation()} onClick={() => snapToCorner('bl')} title="Bottom-left">↙</button>
              </div>
              <div className="spaced-grip"><span /><span /></div>
              <div className="spaced-snap">
                <button onMouseDown={(e) => e.stopPropagation()} onClick={() => snapToCorner('tr')} title="Top-right">↗</button>
                <button onMouseDown={(e) => e.stopPropagation()} onClick={() => snapToCorner('br')} title="Bottom-right">↘</button>
              </div>
            </div>

            {/* Controls */}
            <div className="spaced-body">
              <div className="spaced-size-row">
                <span className="spaced-size-label">Size</span>
                <input
                  className="spaced-size-input"
                  type="number"
                  min={1}
                  max={512}
                  value={size}
                  onChange={(e) => handleSizeChange(e.target.valueAsNumber)}
                />
                <span className="spaced-size-unit">px</span>
              </div>

              <div className="spaced-slider-wrap">
                <div className="spaced-slider-track" />
                <div className="spaced-slider-fill" style={{ width: `${sliderPct}%` }} />
                <div className="spaced-slider-thumb" style={{ left: `${sliderPct}%` }} />
                <input
                  className="spaced-slider"
                  type="range"
                  min={1}
                  max={200}
                  value={Math.min(size, 200)}
                  onChange={(e) => handleSizeChange(e.target.valueAsNumber)}
                />
              </div>

              <div className="spaced-presets">
                {QUICK_SIZES.map((s) => (
                  <button
                    key={s}
                    className={`spaced-preset${size === s ? ' active' : ''}`}
                    onClick={() => handleSizeChange(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="spaced-divider" />

              <button
                className={`spaced-outline-btn${outlines ? ' active' : ''}`}
                onClick={() => setOutlines((o) => !o)}
              >
                {outlines ? 'Hide outlines' : 'Outline elements'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </MantineProvider>
  );
}
