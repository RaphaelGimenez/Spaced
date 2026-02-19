import { ACCENT } from '../constants';

export const CSS = `
  .spaced-root * { box-sizing: border-box; }

  .spaced-drag {
    display: flex; align-items: center; justify-content: space-between;
    padding: 4px 6px; cursor: grab; user-select: none;
    border-bottom: 1px solid rgba(255,255,255,0.07);
  }
  .spaced-drag:active { cursor: grabbing; }

  .spaced-snap { display: flex; gap: 2px; }
  .spaced-snap button {
    background: none; border: none; color: rgba(255,255,255,0.35);
    font-size: 13px; width: 22px; height: 22px; cursor: pointer;
    border-radius: 4px; display: flex; align-items: center;
    justify-content: center; padding: 0; transition: background 0.1s, color 0.1s;
  }
  .spaced-snap button:hover { background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.8); }

  .spaced-grip { display: flex; gap: 3px; align-items: center; pointer-events: none; }
  .spaced-grip span {
    display: block; width: 3px; height: 3px; border-radius: 50%;
    background: rgba(255,255,255,0.25);
    box-shadow: 0 5px 0 rgba(255,255,255,0.25), 0 10px 0 rgba(255,255,255,0.25),
                6px 0 0 rgba(255,255,255,0.25), 6px 5px 0 rgba(255,255,255,0.25),
                6px 10px 0 rgba(255,255,255,0.25);
  }

  .spaced-columns {
    display: flex; overflow: hidden;
    max-height: 600px;
    transition: max-height 0.22s ease;
  }
  .spaced-columns.minimized { max-height: 0; }

  .spaced-body { padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 10px; min-width: 280px; }

  .spaced-size-row { display: flex; align-items: baseline; gap: 6px; }
  .spaced-size-label {
    font-size: 10px; font-family: ui-monospace, monospace;
    text-transform: uppercase; letter-spacing: 0.08em;
    color: rgba(255,255,255,0.4); line-height: 1;
  }
  .spaced-size-input {
    background: none; border: none; outline: none; color: #fff;
    font-size: 22px; font-weight: 600; font-family: ui-monospace, monospace;
    width: 56px; padding: 0; line-height: 1; -moz-appearance: textfield;
  }
  .spaced-size-input::-webkit-inner-spin-button,
  .spaced-size-input::-webkit-outer-spin-button { -webkit-appearance: none; }
  .spaced-size-unit { font-size: 12px; color: rgba(255,255,255,0.3); font-family: ui-monospace, monospace; }

  .spaced-slider-wrap { position: relative; height: 4px; margin: 6px 0; }
  .spaced-slider-track { position: absolute; inset: 0; background: rgba(255,255,255,0.12); border-radius: 2px; }
  .spaced-slider-fill {
    position: absolute; top: 0; left: 0; height: 100%;
    background: ${ACCENT}; border-radius: 2px; pointer-events: none;
  }
  .spaced-slider {
    position: absolute; inset: 0; width: 100%; margin: 0;
    opacity: 0; cursor: pointer; height: 100%; -webkit-appearance: none;
  }
  .spaced-slider-thumb {
    position: absolute; top: 50%; transform: translate(-50%, -50%);
    width: 14px; height: 14px; border-radius: 50%; background: #fff;
    box-shadow: 0 0 0 3px ${ACCENT}55, 0 1px 4px rgba(0,0,0,0.5); pointer-events: none;
  }

  .spaced-presets { display: flex; gap: 4px; }
  .spaced-preset {
    flex: 1; padding: 5px 0; background: rgba(255,255,255,0.07);
    border: 1px solid transparent; border-radius: 6px; color: rgba(255,255,255,0.55);
    font-size: 11px; font-family: ui-monospace, monospace; cursor: pointer;
    transition: background 0.1s, color 0.1s, border-color 0.1s; text-align: center;
  }
  .spaced-preset:hover { background: rgba(255,255,255,0.13); color: rgba(255,255,255,0.9); }
  .spaced-preset.active { background: ${ACCENT}22; border-color: ${ACCENT}88; color: ${ACCENT}; }

  .spaced-divider { height: 1px; background: rgba(255,255,255,0.07); margin: 0 -14px; }

  .spaced-tool-row { display: flex; gap: 5px; }
  .spaced-tool-btn {
    flex: 1; padding: 7px 8px;
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
    border-radius: 8px; color: rgba(255,255,255,0.5); font-size: 11.5px;
    font-family: system-ui, sans-serif; cursor: pointer;
    transition: background 0.1s, color 0.1s, border-color 0.1s; letter-spacing: 0.01em;
    display: flex; align-items: center; justify-content: center; gap: 5px;
  }
  .spaced-tool-btn:hover { background: rgba(255,255,255,0.09); color: rgba(255,255,255,0.85); border-color: rgba(255,255,255,0.14); }
  .spaced-tool-btn.active { background: rgba(255,100,60,0.09); border-color: rgba(255,100,60,0.38); color: #e87a58; }
  .spaced-tool-btn.active:hover { background: rgba(255,100,60,0.15); }
  .spaced-tool-btn.anchor-active { background: ${ACCENT}15; border-color: ${ACCENT}55; color: ${ACCENT}; }
  .spaced-tool-btn.anchor-active:hover { background: ${ACCENT}22; }
  .spaced-btn-key {
    font-family: ui-monospace, monospace; font-size: 9px;
    opacity: 0.6; line-height: 1; letter-spacing: 0;
  }

  .spaced-hints { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 16px; }
  .spaced-hint { display: flex; align-items: center; gap: 5px; }
  .spaced-hint.dimmed { opacity: 0.3; }
  .spaced-kbd {
    font-family: ui-monospace, monospace; font-size: 9px; line-height: 1.5;
    padding: 1px 4px; border-radius: 3px; white-space: nowrap;
    background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.09);
    color: rgba(255,255,255,0.28); transition: background 0.12s, border-color 0.12s, color 0.12s;
  }
  .spaced-kbd.active { background: ${ACCENT}22; border-color: ${ACCENT}60; color: ${ACCENT}; }
  .spaced-hint-label { font-size: 10px; color: rgba(255,255,255,0.22); transition: color 0.12s; }
  .spaced-hint.active .spaced-hint-label { color: rgba(255,255,255,0.75); }

  .spaced-anchor-panel {
    width: 0; overflow: hidden; flex-shrink: 0;
    border-left: 1px solid transparent;
    display: flex; align-items: center; justify-content: center;
    transition: width 0.18s ease, border-color 0.18s;
  }
  .spaced-anchor-panel.open {
    width: 108px;
    border-left-color: rgba(255,255,255,0.07);
  }
  .spaced-anchor-dot {
    cursor: pointer; transition: r 0.1s;
  }
  .spaced-anchor-dot:hover circle { stroke: rgba(255,255,255,0.8); }

  .spaced-modal-backdrop {
    position: fixed; inset: 0; pointer-events: auto;
    background: rgba(0,0,0,0.55); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center;
  }
  .spaced-modal {
    background: rgba(18,18,22,0.97); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(255,255,255,0.11); border-radius: 14px;
    box-shadow: 0 24px 64px rgba(0,0,0,0.65), 0 1px 0 rgba(255,255,255,0.05) inset;
    width: 340px; max-width: calc(100vw - 40px); max-height: calc(100vh - 80px);
    overflow-y: auto; padding: 20px 22px;
    font-family: system-ui, sans-serif; color: rgba(255,255,255,0.7);
  }
  .spaced-modal-header {
    display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;
  }
  .spaced-modal-title { font-size: 13.5px; font-weight: 600; color: #fff; letter-spacing: -0.01em; }
  .spaced-modal-close {
    background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.1);
    border-radius: 6px; color: rgba(255,255,255,0.45); cursor: pointer;
    width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;
    font-size: 14px; line-height: 1; transition: background 0.1s, color 0.1s;
  }
  .spaced-modal-close:hover { background: rgba(255,255,255,0.12); color: rgba(255,255,255,0.9); }
  .spaced-modal-section { margin-bottom: 18px; }
  .spaced-modal-section:last-child { margin-bottom: 0; }
  .spaced-modal-section-title {
    font-size: 9px; font-family: ui-monospace, monospace; text-transform: uppercase;
    letter-spacing: 0.1em; color: rgba(255,255,255,0.28); margin-bottom: 8px;
  }
  .spaced-modal-row {
    display: flex; align-items: baseline; justify-content: space-between;
    gap: 12px; padding: 5px 0; font-size: 11.5px; line-height: 1.45;
    border-bottom: 1px solid rgba(255,255,255,0.05);
  }
  .spaced-modal-row:last-child { border-bottom: none; padding-bottom: 0; }
  .spaced-modal-desc { color: rgba(255,255,255,0.45); font-size: 11px; flex: 1; }
  .spaced-modal-keys { display: flex; gap: 3px; flex-shrink: 0; }
`;
