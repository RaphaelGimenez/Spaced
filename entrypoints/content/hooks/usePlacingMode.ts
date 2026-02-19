import { useEffect, useRef, useState } from 'react';
import type { Pos } from '../constants';

export function usePlacingMode(
  active: boolean,
  deps: {
    pin: () => void;
    setPinnedPos: (pos: Pos) => void;
  },
) {
  const [placingMode, setPlacingMode] = useState(false);
  const ref = useRef(deps);
  useEffect(() => { ref.current = deps; });

  // Reset when extension is deactivated
  useEffect(() => {
    if (!active) setPlacingMode(false);
  }, [active]);

  // Crosshair cursor while placing
  useEffect(() => {
    if (!placingMode || !active) return;
    const style = document.createElement('style');
    style.id = '__spaced_cursor';
    style.textContent = '*, *::before, *::after { cursor: crosshair !important; }';
    document.head?.appendChild(style);
    return () => style.remove();
  }, [placingMode, active]);

  // Place box on page click — anchor point lands at click position
  useEffect(() => {
    if (!placingMode || !active) return;
    const onClick = (e: MouseEvent) => {
      const host = document.getElementById('__spaced_host');
      if (host && e.composedPath().includes(host)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const { pin, setPinnedPos } = ref.current;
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

  return { placingMode, setPlacingMode };
}
