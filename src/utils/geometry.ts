import type { PitchView, Point } from '../types';
import { PITCH } from '../data/presets';

export function getViewBox(view: PitchView): {
  x: number;
  y: number;
  width: number;
  height: number;
  str: string;
} {
  if (view === 'top-half') {
    return { x: 0, y: 0, width: PITCH.WIDTH, height: 632, str: `0 0 ${PITCH.WIDTH} 632` };
  }
  if (view === 'bottom-half') {
    return { x: 0, y: 530, width: PITCH.WIDTH, height: 632, str: `0 530 ${PITCH.WIDTH} 632` };
  }
  return {
    x: 0,
    y: 0,
    width: PITCH.WIDTH,
    height: PITCH.HEIGHT,
    str: `0 0 ${PITCH.WIDTH} ${PITCH.HEIGHT}`,
  };
}

export function clientToSvgPoint(svg: SVGSVGElement, clientX: number, clientY: number): Point {
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: PITCH.CX, y: PITCH.CY };
  const transformed = pt.matrixTransform(ctm.inverse());
  return { x: transformed.x, y: transformed.y };
}

export function clampToBoard(p: Point, margin = 16): Point {
  return {
    x: Math.max(margin, Math.min(PITCH.WIDTH - margin, p.x)),
    y: Math.max(margin, Math.min(PITCH.HEIGHT - margin, p.y)),
  };
}

export function dist(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Default quadratic control point offset perpendicular to the segment.
 */
export function computeDefaultCurveControl(x1: number, y1: number, x2: number, y2: number): Point {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const offset = Math.min(110, Math.max(28, len * 0.24));
  // Perpendicular vector
  const nx = -dy / len;
  const ny = dx / len;
  return { x: mx + nx * offset, y: my + ny * offset };
}

/**
 * Computes clean filled triangular arrowhead polygon points and the shortened shaft end.
 */
export function computeArrowHead(
  fromX: number,
  fromY: number,
  tipX: number,
  tipY: number,
  strokeWidth: number
): {
  polygon: string;
  shaftEndX: number;
  shaftEndY: number;
} {
  const dx = tipX - fromX;
  const dy = tipY - fromY;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;

  const headLen = Math.max(14, strokeWidth * 3.8);
  const headHalfW = Math.max(7.5, strokeWidth * 1.95);

  const baseX = tipX - ux * headLen;
  const baseY = tipY - uy * headLen;
  const leftX = baseX - uy * headHalfW;
  const leftY = baseY + ux * headHalfW;
  const rightX = baseX + uy * headHalfW;
  const rightY = baseY - ux * headHalfW;

  // Slightly notched inner back for a sleek modern tactical arrow
  const notchX = tipX - ux * (headLen * 0.78);
  const notchY = tipY - uy * (headLen * 0.78);

  return {
    polygon: `${tipX.toFixed(1)},${tipY.toFixed(1)} ${leftX.toFixed(1)},${leftY.toFixed(1)} ${notchX.toFixed(1)},${notchY.toFixed(1)} ${rightX.toFixed(1)},${rightY.toFixed(1)}`,
    shaftEndX: notchX,
    shaftEndY: notchY,
  };
}

/**
 * Generates an authentic football coaching wavy dribble path along (x1,y1)->(x2,y2).
 */
export function buildWavyPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  amplitude = 6.5,
  wavelength = 20
): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const totalLen = Math.hypot(dx, dy);
  if (totalLen < 12) return `M ${x1} ${y1} L ${x2} ${y2}`;

  const ux = dx / totalLen;
  const uy = dy / totalLen;
  const nx = -uy;
  const ny = ux;

  const samples = Math.max(12, Math.floor(totalLen / 3));
  const parts: string[] = [`M ${x1.toFixed(1)} ${y1.toFixed(1)}`];

  for (let i = 1; i <= samples; i++) {
    const t = i / samples;
    const d = t * totalLen;
    // Taper amplitude smoothly near both ends so it joins the arrowhead cleanly
    const envelope = Math.sin(Math.PI * Math.min(1, t * 4)) * Math.sin(Math.PI * Math.min(1, (1 - t) * 4));
    const wave = Math.sin((d / wavelength) * Math.PI * 2) * amplitude * Math.max(0.15, envelope);
    const px = x1 + ux * d + nx * wave;
    const py = y1 + uy * d + ny * wave;
    parts.push(`L ${px.toFixed(1)} ${py.toFixed(1)}`);
  }

  return parts.join(' ');
}

/**
 * Smooth quadratic SVG path for freehand drawing points.
 */
export function buildSmoothFreehandPath(points: Point[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  if (points.length === 2) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} L ${points[1].x.toFixed(1)} ${points[1].y.toFixed(1)}`;
  }

  const parts: string[] = [`M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`];
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    parts.push(`Q ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`);
  }
  const last = points[points.length - 1];
  parts.push(`L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`);
  return parts.join(' ');
}
