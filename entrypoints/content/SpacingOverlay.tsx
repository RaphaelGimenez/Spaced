import { useEffect, useState } from 'react';
import { useDisclosure } from '@mantine/hooks';
import { SpacingBox } from './SpacingBox';
import { Toolbar } from './Toolbar';
import { DEFAULT_SIZE } from './constants';
import type { Pos } from './constants';

// ─── Hooks ────────────────────────────────────────────────────────────────────

function useStorage() {
  const [active, setActive] = useState(false);
  const [size, setSize] = useState(DEFAULT_SIZE);

  useEffect(() => {
    browser.storage.local.get(['active', 'size']).then((r) => {
      if (typeof r.active === 'boolean') setActive(r.active);
      if (typeof r.size === 'number') setSize(r.size);
    });

    function onChange(changes: Record<string, { newValue?: unknown }>) {
      if ('active' in changes) setActive(changes.active.newValue as boolean);
      if ('size' in changes) setSize(changes.size.newValue as number);
    }
    browser.storage.onChanged.addListener(onChange);
    return () => browser.storage.onChanged.removeListener(onChange);
  }, []);

  function saveSize(val: number) {
    const clamped = Math.max(1, Math.min(512, val));
    setSize(clamped);
    browser.storage.local.set({ size: clamped });
  }

  return { active, size, saveSize };
}

function useMousePos(active: boolean) {
  const [mousePos, setMousePos] = useState<Pos>({ x: -9999, y: -9999 });

  useEffect(() => {
    if (!active) return;
    const onMove = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });
    document.addEventListener('mousemove', onMove);

    const iframes = Array.from(document.querySelectorAll('iframe'));
    const saved = iframes.map((f) => f.style.pointerEvents);
    iframes.forEach((f) => (f.style.pointerEvents = 'none'));

    return () => {
      document.removeEventListener('mousemove', onMove);
      iframes.forEach((f, i) => (f.style.pointerEvents = saved[i]));
    };
  }, [active]);

  return mousePos;
}

function useOutlines(active: boolean) {
  const [outlines, setOutlines] = useState(false);

  useEffect(() => { if (!active) setOutlines(false); }, [active]);

  useEffect(() => {
    const ID = '__spaced_outlines';
    const css = `* { outline: 1px solid rgba(255,100,60,0.55) !important; }`;

    function inject(doc: Document) {
      if (doc.getElementById(ID)) return;
      const el = doc.createElement('style');
      el.id = ID;
      el.textContent = css;
      doc.head?.appendChild(el);
    }
    function eject(doc: Document) { doc.getElementById(ID)?.remove(); }
    function forEachFrame(fn: (doc: Document) => void) {
      fn(document);
      document.querySelectorAll('iframe').forEach((f) => {
        try { if (f.contentDocument) fn(f.contentDocument); } catch { /* cross-origin */ }
      });
    }

    if (outlines) {
      forEachFrame(inject);
      return () => forEachFrame(eject);
    } else {
      forEachFrame(eject);
    }
  }, [outlines]);

  return { outlines, setOutlines };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function SpacingOverlay() {
  const { active, size, saveSize } = useStorage();
  const mousePos = useMousePos(active);
  const { outlines, setOutlines } = useOutlines(active);
  const [pinnedPos, setPinnedPos] = useState<Pos>({ x: 0, y: 0 });
  const [pinned, { toggle: togglePin, close: unpin }] = useDisclosure(false);

  useEffect(() => { if (!active) unpin(); }, [active, unpin]);

  if (!active) return null;

  const boxPos = pinned ? pinnedPos : mousePos;

  function handleBoxClick() {
    if (!pinned) setPinnedPos(mousePos);
    togglePin();
  }

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 2147483646 }}>
      <SpacingBox pos={boxPos} size={size} onClick={handleBoxClick} />
      <Toolbar
        size={size}
        onSizeChange={saveSize}
        outlines={outlines}
        onOutlinesChange={setOutlines}
      />
    </div>
  );
}
