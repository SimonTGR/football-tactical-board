import type { Point } from '../types/fm26';

export const PITCH = {
  WIDTH: 768,
  HEIGHT: 1162,
  FIELD_LEFT: 44,
  FIELD_RIGHT: 724,
  FIELD_TOP: 56,
  FIELD_BOTTOM: 1106,
  FIELD_W: 680,
  FIELD_H: 1050,
  CX: 384,
  CY: 581,
  CENTER_RADIUS: 91.5,
  PENALTY_W: 403.2,
  PENALTY_H: 165,
  GOAL_AREA_W: 183.2,
  GOAL_AREA_H: 55,
  PENALTY_SPOT_OFFSET: 110,
  GOAL_W: 73.2,
  GOAL_DEPTH: 26,
} as const;

/**
 * Converts normalized pitch coordinates:
 *  - x: 0 (left touchline) -> 1 (right touchline)
 *  - y: 0 (home/bottom goal line) -> 1 (away/top goal line)
 * into SVG pixel coordinates.
 */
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
  size = 12
): { polygon: string; shaftEndX: number; shaftEndY: number } {
  const dx = tipX - fromX;
  const dy = tipY - fromY;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;

  const headLen = size;
  const headHalfW = size * 0.54;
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
