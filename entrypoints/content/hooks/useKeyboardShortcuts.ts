import { useEffect, useRef, useState } from 'react';
import { QUICK_SIZES } from '../constants';
import type { Pos } from '../constants';

const SHORTCUT_KEYS = ['s', 'q', 'y', 'x'] as const;
export type ShortcutKey = typeof SHORTCUT_KEYS[number];

export function useKeyboardShortcuts(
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
