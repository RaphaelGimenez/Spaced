import { ACCENT } from './constants';
import type { Anchor, Pos } from './constants';

interface Props {
  pos: Pos;
  size: number;
  anchor: Anchor;
  onClick: () => void;
}

export function SpacingBox({ pos, size, anchor, onClick }: Props) {
  const left = pos.x - anchor.x * size;
  const top  = pos.y - anchor.y * size;

  return (
    <>
      <div
        onClick={onClick}
        style={{
          position: 'absolute',
          left, top, width: size, height: size,
          border: `2px solid ${ACCENT}`,
          backgroundColor: `${ACCENT}26`,
          boxSizing: 'border-box',
          cursor: 'pointer', pointerEvents: 'auto',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: left + size + 6,
          top,
          background: ACCENT, color: '#fff',
          fontSize: 11, fontFamily: 'ui-monospace, monospace',
          padding: '1px 5px', borderRadius: 3,
          whiteSpace: 'nowrap', pointerEvents: 'none',
        }}
      >
        {size}px
      </div>
    </>
  );
}
