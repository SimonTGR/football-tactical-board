import type { Point } from '../types/fm26';

/**
 * Broad, bold FM26 broadcast vertical pitch geometry (860 x 1040, aspect ~0.83)
 * with tight outer apron so the fresh green pitch fills the center viewport generously
 * and player role badges render huge & effortlessly readable.
 */
export const PITCH = {
  WIDTH: 860,
  HEIGHT: 1040,
  FIELD_LEFT: 30,
  FIELD_RIGHT: 830,
  FIELD_TOP: 42,
  FIELD_BOTTOM: 998,
  FIELD_W: 800,
  FIELD_H: 956,
  CX: 430,
  CY: 520,
  CENTER_RADIUS: 92,
  PENALTY_W: 446,
  PENALTY_H: 152,
  GOAL_AREA_W: 204,
  GOAL_AREA_H: 52,
  PENALTY_SPOT_OFFSET: 104,
  GOAL_W: 86,
  GOAL_DEPTH: 24,
} as const;

export function normToSvg(p: Point): Point {
  return {
    x: PITCH.FIELD_LEFT + p.x * PITCH.FIELD_W,
    y: PITCH.FIELD_BOTTOM - p.y * PITCH.FIELD_H,
  };
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpPoint(a: Point, b: Point, t: number): Point {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function clamp01(v: number, min = 0.03, max = 0.97): number {
  return Math.max(min, Math.min(max, v));
}

export function computeArrowHead(
  fromX: number,
  fromY: number,
  tipX: number,
  tipY: number,
  size = 15
): { polygon: string; shaftEndX: number; shaftEndY: number } {
  const dx = tipX - fromX;
  const dy = tipY - fromY;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;

  const headLen = size;
  const headHalfW = size * 0.56;
  const baseX = tipX - ux * headLen;
  const baseY = tipY - uy * headLen;
  const leftX = baseX - uy * headHalfW;
  const leftY = baseY + ux * headHalfW;
  const rightX = baseX + uy * headHalfW;
  const rightY = baseY - ux * headHalfW;
  const notchX = tipX - ux * (headLen * 0.78);
  const notchY = tipY - uy * (headLen * 0.78);

  return {
    polygon: `${tipX.toFixed(1)},${tipY.toFixed(1)} ${leftX.toFixed(1)},${leftY.toFixed(1)} ${notchX.toFixed(1)},${notchY.toFixed(1)} ${rightX.toFixed(1)},${rightY.toFixed(1)}`,
    shaftEndX: notchX,
    shaftEndY: notchY,
  };
}
