import { ACCENT } from './constants';
import type { Pos } from './constants';

interface Props {
  pos: Pos;
  size: number;
  onClick: () => void;
}

export function SpacingBox({ pos, size, onClick }: Props) {
  const half = size / 2;

  return (
    <>
      <div
        onClick={onClick}
        style={{
          position: 'absolute',
          left: pos.x - half, top: pos.y - half,
          width: size, height: size,
          border: `2px solid ${ACCENT}`,
          backgroundColor: `${ACCENT}26`,
          boxSizing: 'border-box',
          cursor: 'pointer', pointerEvents: 'auto',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: pos.x + half + 6, top: pos.y - half,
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
