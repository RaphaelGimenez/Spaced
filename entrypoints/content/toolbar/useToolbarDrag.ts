import { useRef, useState } from 'react';
import { SNAP_MARGIN } from '../constants';
import type { Pos } from '../constants';

export function useToolbarDrag(initial: () => Pos) {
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
