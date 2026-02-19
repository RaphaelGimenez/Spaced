export const ACCENT = '#2f9eff';
export const QUICK_SIZES = [4, 8, 12, 16, 24, 32];
export const DEFAULT_SIZE = 32;
export const SNAP_MARGIN = 16;

export interface Pos { x: number; y: number; }

/** 0 = start (left/top), 0.5 = center, 1 = end (right/bottom) */
export type AnchorVal = 0 | 0.5 | 1;
export interface Anchor { x: AnchorVal; y: AnchorVal; }
export const DEFAULT_ANCHOR: Anchor = { x: 0.5, y: 0.5 };
