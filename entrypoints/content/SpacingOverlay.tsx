import { useEffect, useRef, useState } from "react";
import { useDisclosure } from "@mantine/hooks";
import { SpacingBox } from "./SpacingBox";
import { Toolbar } from "./Toolbar";
import { DEFAULT_SIZE, DEFAULT_ANCHOR, QUICK_SIZES } from "./constants";
import type { Anchor, Pos } from "./constants";

// ─── Hooks ────────────────────────────────────────────────────────────────────

function useStorage() {
  const [active, setActive] = useState(false);
  const [size, setSize] = useState(DEFAULT_SIZE);

  useEffect(() => {
    browser.storage.local.get(["active", "size"]).then((r) => {
      if (typeof r.active === "boolean") setActive(r.active);
      if (typeof r.size === "number") setSize(r.size);
    });

    function onChange(changes: Record<string, { newValue?: unknown }>) {
      if ("active" in changes) setActive(changes.active.newValue as boolean);
      if ("size" in changes) setSize(changes.size.newValue as number);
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
    const onMove = (e: MouseEvent) =>
      setMousePos({ x: e.clientX, y: e.clientY });
    document.addEventListener("mousemove", onMove);

    const iframes = Array.from(document.querySelectorAll("iframe"));
    const saved = iframes.map((f) => f.style.pointerEvents);
    iframes.forEach((f) => (f.style.pointerEvents = "none"));

    return () => {
      document.removeEventListener("mousemove", onMove);
      iframes.forEach((f, i) => (f.style.pointerEvents = saved[i]));
    };
  }, [active]);

  return mousePos;
}

function useOutlines(active: boolean) {
  const [outlines, setOutlines] = useState(false);

  useEffect(() => {
    if (!active) setOutlines(false);
  }, [active]);

  useEffect(() => {
    const ID = "__spaced_outlines";
    const css = `* { outline: 1px solid rgba(255,100,60,0.55) !important; }`;

    function inject(doc: Document) {
      if (doc.getElementById(ID)) return;
      const el = doc.createElement("style");
      el.id = ID;
      el.textContent = css;
      doc.head?.appendChild(el);
    }
    function eject(doc: Document) {
      doc.getElementById(ID)?.remove();
    }
    function forEachFrame(fn: (doc: Document) => void) {
      fn(document);
      document.querySelectorAll("iframe").forEach((f) => {
        try {
          if (f.contentDocument) fn(f.contentDocument);
        } catch {
          /* cross-origin */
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

  return { outlines, setOutlines };
}

const SHORTCUT_KEYS = ['s', 'q', 'y', 'x'] as const;
type ShortcutKey = typeof SHORTCUT_KEYS[number];

function useKeyboardShortcuts(
  active: boolean,
  deps: {
    size: number;
    saveSize: (n: number) => void;
    pinned: boolean;
    setPinnedPos: (fn: (prev: Pos) => Pos) => void;
  },
) {
  const ref = useRef(deps);
  useEffect(() => { ref.current = deps; });

  const [activeShortcut, setActiveShortcut] = useState<ShortcutKey | null>(null);

  useEffect(() => {
    if (!active) { setActiveShortcut(null); return; }

    const held = new Set<string>();

    function updateHint(shiftHeld: boolean) {
      if (!shiftHeld) { setActiveShortcut(null); return; }
      const key = SHORTCUT_KEYS.find((k) => held.has(k));
      setActiveShortcut(key ?? null);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      held.add(e.key.toLowerCase());
      updateHint(e.shiftKey);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      held.delete(e.key.toLowerCase());
      updateHint(e.shiftKey);
    };

    const onWheel = (e: WheelEvent) => {
      if (!e.shiftKey) return;
      const { size, saveSize, pinned, setPinnedPos } = ref.current;
      const dir = e.deltaY < 0 ? 1 : -1;

      if (held.has('s')) {
        e.preventDefault();
        saveSize(size + dir);
      } else if (held.has('q')) {
        e.preventDefault();
        const idx = QUICK_SIZES.indexOf(size);
        let next: number;
        if (idx >= 0) {
          next = Math.max(0, Math.min(QUICK_SIZES.length - 1, idx + dir));
        } else {
          const above = QUICK_SIZES.findIndex((s) => s > size);
          next = dir > 0
            ? (above >= 0 ? above : QUICK_SIZES.length - 1)
            : (above > 0 ? above - 1 : 0);
        }
        saveSize(QUICK_SIZES[next]);
      } else if (pinned) {
        if (held.has('y'))      { e.preventDefault(); setPinnedPos((p) => ({ ...p, y: p.y - dir })); }
        else if (held.has('x')) { e.preventDefault(); setPinnedPos((p) => ({ ...p, x: p.x - dir })); }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      setActiveShortcut(null);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('wheel', onWheel);
    };
  }, [active]);

  return { activeShortcut };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function SpacingOverlay() {
  const { active, size, saveSize } = useStorage();
  const mousePos = useMousePos(active);
  const { outlines, setOutlines } = useOutlines(active);
  const [pinnedPos, setPinnedPos] = useState<Pos>({ x: 0, y: 0 });
  const [pinned, { toggle: togglePin, close: unpin, open: pin }] = useDisclosure(false);
  const [anchor, setAnchor] = useState<Anchor>(DEFAULT_ANCHOR);
  const [placingMode, setPlacingMode] = useState(false);

  useEffect(() => {
    if (!active) { unpin(); setPlacingMode(false); }
  }, [active, unpin]);

  const { activeShortcut } = useKeyboardShortcuts(active, { size, saveSize, pinned, setPinnedPos });

  // Stable ref for placing click handler
  const placingRef = useRef({ anchor, size, pin, setPinnedPos });
  useEffect(() => { placingRef.current = { anchor, size, pin, setPinnedPos }; });

  // Crosshair cursor while placing
  useEffect(() => {
    if (!placingMode || !active) return;
    const style = document.createElement('style');
    style.id = '__spaced_cursor';
    style.textContent = '*, *::before, *::after { cursor: crosshair !important; }';
    document.head?.appendChild(style);
    return () => style.remove();
  }, [placingMode, active]);

  // Place box on page click
  useEffect(() => {
    if (!placingMode || !active) return;
    const onClick = (e: MouseEvent) => {
      const host = document.getElementById('__spaced_host');
      if (host && e.composedPath().includes(host)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const { anchor, size, pin, setPinnedPos } = placingRef.current;
      setPinnedPos({ x: e.clientX, y: e.clientY });
      pin();
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, [placingMode, active]);

  // P key toggles placing mode
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'p') return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      setPlacingMode((v) => !v);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active]);

  if (!active) return null;

  const boxPos = pinned ? pinnedPos : mousePos;

  function handleBoxClick() {
    if (!pinned) setPinnedPos({
      x: mousePos.x + (anchor.x - 0.5) * size,
      y: mousePos.y + (anchor.y - 0.5) * size,
    });
    togglePin();
  }

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 2147483646 }}>
      <SpacingBox pos={boxPos} size={size} anchor={pinned ? anchor : { x: 0.5, y: 0.5 }} onClick={handleBoxClick} />
      <Toolbar
        size={size}
        onSizeChange={saveSize}
        outlines={outlines}
        onOutlinesChange={setOutlines}
        pinned={pinned}
        activeShortcut={activeShortcut}
        anchor={anchor}
        onAnchorChange={setAnchor}
        placingMode={placingMode}
        onPlacingModeChange={setPlacingMode}
      />
    </div>
  );
}
