import { useEffect, useState } from 'react';
import type { Pos } from '../constants';

export function useMousePos(active: boolean): Pos {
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
