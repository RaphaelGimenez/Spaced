type ShortcutRow = { keys: string[]; desc: string };

const SHORTCUT_ROWS: ShortcutRow[] = [
  { keys: ['⇧S', '⊚'], desc: 'Resize 1 px at a time' },
  { keys: ['⇧Q', '⊚'], desc: 'Cycle preset sizes' },
  { keys: ['⇧Y', '⊚'], desc: 'Move up / down  (pinned)' },
  { keys: ['⇧X', '⊚'], desc: 'Move left / right  (pinned)' },
  { keys: ['P'],        desc: 'Toggle place-on-click mode' },
];

export function InfoModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="spaced-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="spaced-modal">
        <div className="spaced-modal-header">
          <span className="spaced-modal-title">How to use Spaced</span>
          <button className="spaced-modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="spaced-modal-section">
          <div className="spaced-modal-section-title">Box</div>
          <div className="spaced-modal-row">
            <span>The box follows your cursor.</span>
          </div>
          <div className="spaced-modal-row">
            <span>Click the box to <b style={{ color: 'rgba(255,255,255,0.75)', fontWeight: 500 }}>pin</b> it in place. Click again to unpin.</span>
          </div>
          <div className="spaced-modal-row">
            <span>In <b style={{ color: 'rgba(255,255,255,0.75)', fontWeight: 500 }}>place mode</b>, click anywhere on the page to pin the box at that position. The <b style={{ color: 'rgba(255,255,255,0.75)', fontWeight: 500 }}>origin</b> point aligns with the click.</span>
          </div>
        </div>

        <div className="spaced-modal-section">
          <div className="spaced-modal-section-title">Origin</div>
          <div className="spaced-modal-row">
            <span>Sets which point of the box stays fixed when resizing. Pick a corner, edge midpoint, or center from the 3×3 grid.</span>
          </div>
        </div>

        <div className="spaced-modal-section">
          <div className="spaced-modal-section-title">
            Keyboard shortcuts&nbsp;&nbsp;<span style={{ opacity: 0.5 }}>(⊚ = scroll wheel)</span>
          </div>
          {SHORTCUT_ROWS.map(({ keys, desc }) => (
            <div key={desc} className="spaced-modal-row">
              <span className="spaced-modal-desc">{desc}</span>
              <span className="spaced-modal-keys">
                {keys.map((k) => <span key={k} className="spaced-kbd">{k}</span>)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
