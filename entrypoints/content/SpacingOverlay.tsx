import { useEffect, useState } from 'react';
import { useDisclosure } from '@mantine/hooks';
import { SpacingBox } from './SpacingBox';
import { Toolbar } from './Toolbar';
import { DEFAULT_ANCHOR } from './constants';
import type { Anchor, Pos } from './constants';
import { useStorage } from './hooks/useStorage';
import { useMousePos } from './hooks/useMousePos';
import { useOutlines } from './hooks/useOutlines';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { usePlacingMode } from './hooks/usePlacingMode';

export default function SpacingOverlay() {
  const { active, size, saveSize } = useStorage();
  const mousePos = useMousePos(active);
  const { outlines, setOutlines } = useOutlines(active);

  const [pinnedPos, setPinnedPos] = useState<Pos>({ x: 0, y: 0 });
  const [pinned, { toggle: togglePin, close: unpin, open: pin }] = useDisclosure(false);
  const [anchor, setAnchor] = useState<Anchor>(DEFAULT_ANCHOR);

  useEffect(() => { if (!active) unpin(); }, [active, unpin]);

  const { activeShortcut } = useKeyboardShortcuts(active, { size, saveSize, pinned, setPinnedPos });
  const { placingMode, setPlacingMode } = usePlacingMode(active, { pin, setPinnedPos });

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
      <SpacingBox
        pos={boxPos}
        size={size}
        anchor={pinned ? anchor : { x: 0.5, y: 0.5 }}
        onClick={handleBoxClick}
      />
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
