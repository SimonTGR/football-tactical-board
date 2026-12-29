import React from 'react';
import type { DrawingItem } from '../types';
import { buildSmoothFreehandPath, buildWavyPath, computeArrowHead } from '../utils/geometry';

export type HandleKind = 'body' | 'start' | 'end' | 'control' | 'resize';

interface DrawingLayerProps {
  drawings: DrawingItem[];
  draft: DrawingItem | null;
  layer: 'zones' | 'strokes' | 'text';
  selectedDrawingId: string | null;
  isSelectTool: boolean;
  onDrawingPointerDown: (
    e: React.PointerEvent<SVGElement>,
    drawing: DrawingItem,
    handle: HandleKind
  ) => void;
  onTextDoubleClick: (drawingId: string) => void;
}

const DrawingGraphic: React.FC<{
  item: DrawingItem;
  isSelected: boolean;
  isSelectTool: boolean;
  isDraft?: boolean;
  onPointerDown?: (e: React.PointerEvent<SVGElement>, handle: HandleKind) => void;
  onDoubleClick?: () => void;
}> = ({ item, isSelected, isSelectTool, isDraft, onPointerDown, onDoubleClick }) => {
  const interactive = !isDraft && isSelectTool;
  const bodyClass = interactive ? 'cursor-move' : 'pointer-events-none';

  const renderHandle = (cx: number, cy: number, handle: HandleKind, accent = '#4ADE80') => (
    <circle
      data-export-ignore="true"
      cx={cx}
      cy={cy}
      r={7.5}
      fill="#0B1C14"
      stroke={accent}
      strokeWidth={2.5}
      className="cursor-pointer"
      onPointerDown={(e) => onPointerDown?.(e, handle)}
    />
  );

  if (item.type === 'arrow' || item.type === 'dashed-arrow' || item.type === 'wavy-arrow') {
    const length = Math.hypot(item.x2 - item.x1, item.y2 - item.y1);
    if (length < 4) return null;

    const head = computeArrowHead(item.x1, item.y1, item.x2, item.y2, item.strokeWidth);
    const dash = item.type === 'dashed-arrow' ? `${item.strokeWidth * 2.8} ${item.strokeWidth * 2}` : undefined;
    const wavyD =
      item.type === 'wavy-arrow'
        ? buildWavyPath(item.x1, item.y1, head.shaftEndX, head.shaftEndY, 6, 19)
        : '';

    return (
      <g opacity={isDraft ? 0.85 : 1}>
        {/* Hit area */}
        {interactive && (
          <line
            x1={item.x1}
            y1={item.y1}
            x2={item.x2}
            y2={item.y2}
            stroke="transparent"
            strokeWidth={Math.max(20, item.strokeWidth + 16)}
            className={bodyClass}
            onPointerDown={(e) => onPointerDown?.(e, 'body')}
          />
        )}

        {/* Glow underlay when selected */}
        {isSelected && (
          <line
            data-export-ignore="true"
            x1={item.x1}
            y1={item.y1}
            x2={item.x2}
            y2={item.y2}
            stroke="#4ADE80"
            strokeOpacity={0.35}
            strokeWidth={item.strokeWidth + 9}
            strokeLinecap="round"
            className="pointer-events-none"
          />
        )}

        {/* Shaft */}
        {item.type === 'wavy-arrow' ? (
          <path
            d={wavyD}
            fill="none"
            stroke={item.color}
            strokeWidth={item.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#line-shadow)"
            className={bodyClass}
            onPointerDown={interactive ? (e) => onPointerDown?.(e, 'body') : undefined}
          />
        ) : (
          <line
            x1={item.x1}
            y1={item.y1}
            x2={head.shaftEndX}
            y2={head.shaftEndY}
            stroke={item.color}
            strokeWidth={item.strokeWidth}
            strokeDasharray={dash}
            strokeLinecap="round"
            filter="url(#line-shadow)"
            className={bodyClass}
            onPointerDown={interactive ? (e) => onPointerDown?.(e, 'body') : undefined}
          />
        )}

        {/* Arrowhead */}
        <polygon
          points={head.polygon}
          fill={item.color}
          filter="url(#line-shadow)"
          className={bodyClass}
          onPointerDown={interactive ? (e) => onPointerDown?.(e, 'body') : undefined}
        />

        {/* Endpoints when selected */}
        {isSelected && interactive && (
          <g data-export-ignore="true">
            {renderHandle(item.x1, item.y1, 'start')}
            {renderHandle(item.x2, item.y2, 'end')}
          </g>
        )}
      </g>
    );
  }

  if (item.type === 'curved-arrow') {
    const length = Math.hypot(item.x2 - item.x1, item.y2 - item.y1);
    if (length < 4) return null;

    // Tangent at end of quadratic Bezier is along (cx, cy) -> (x2, y2)
    const head = computeArrowHead(item.cx, item.cy, item.x2, item.y2, item.strokeWidth);
    const pathD = `M ${item.x1.toFixed(1)} ${item.y1.toFixed(1)} Q ${item.cx.toFixed(1)} ${item.cy.toFixed(1)} ${head.shaftEndX.toFixed(1)} ${head.shaftEndY.toFixed(1)}`;
    // Midpoint on curve at t=0.5 for intuitive handle placement
    const midX = 0.25 * item.x1 + 0.5 * item.cx + 0.25 * item.x2;
    const midY = 0.25 * item.y1 + 0.5 * item.cy + 0.25 * item.y2;

    return (
      <g opacity={isDraft ? 0.85 : 1}>
        {interactive && (
          <path
            d={pathD}
            fill="none"
            stroke="transparent"
            strokeWidth={Math.max(22, item.strokeWidth + 16)}
            className={bodyClass}
            onPointerDown={(e) => onPointerDown?.(e, 'body')}
          />
        )}

        {isSelected && (
          <path
            data-export-ignore="true"
            d={pathD}
            fill="none"
            stroke="#4ADE80"
            strokeOpacity={0.35}
            strokeWidth={item.strokeWidth + 9}
            strokeLinecap="round"
            className="pointer-events-none"
          />
        )}

        <path
          d={pathD}
          fill="none"
          stroke={item.color}
          strokeWidth={item.strokeWidth}
          strokeLinecap="round"
          filter="url(#line-shadow)"
          className={bodyClass}
          onPointerDown={interactive ? (e) => onPointerDown?.(e, 'body') : undefined}
        />

        <polygon
          points={head.polygon}
          fill={item.color}
          filter="url(#line-shadow)"
          className={bodyClass}
          onPointerDown={interactive ? (e) => onPointerDown?.(e, 'body') : undefined}
        />

        {isSelected && interactive && (
          <g data-export-ignore="true">
            <line
              x1={item.x1}
              y1={item.y1}
              x2={midX}
              y2={midY}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth={1.2}
              strokeDasharray="4 4"
            />
            <line
              x1={item.x2}
              y1={item.y2}
              x2={midX}
              y2={midY}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth={1.2}
              strokeDasharray="4 4"
            />
            {renderHandle(item.x1, item.y1, 'start')}
            {renderHandle(midX, midY, 'control', '#FACC15')}
            {renderHandle(item.x2, item.y2, 'end')}
          </g>
        )}
      </g>
    );
  }

  if (item.type === 'zone-rect' || item.type === 'zone-ellipse') {
    const x = Math.min(item.x, item.x + item.width);
    const y = Math.min(item.y, item.y + item.height);
    const w = Math.abs(item.width);
    const h = Math.abs(item.height);
    if (w < 4 || h < 4) return null;

    return (
      <g opacity={isDraft ? 0.8 : 1}>
        {item.type === 'zone-rect' ? (
          <rect
            x={x}
            y={y}
            width={w}
            height={h}
            rx={10}
            fill={item.color}
            fillOpacity={0.22}
            stroke={isSelected ? '#4ADE80' : item.color}
            strokeWidth={isSelected ? 2.8 : 2.2}
            strokeDasharray="8 5"
            className={bodyClass}
            onPointerDown={interactive ? (e) => onPointerDown?.(e, 'body') : undefined}
          />
        ) : (
          <ellipse
            cx={x + w / 2}
            cy={y + h / 2}
            rx={w / 2}
            ry={h / 2}
            fill={item.color}
            fillOpacity={0.22}
            stroke={isSelected ? '#4ADE80' : item.color}
            strokeWidth={isSelected ? 2.8 : 2.2}
            strokeDasharray="8 5"
            className={bodyClass}
            onPointerDown={interactive ? (e) => onPointerDown?.(e, 'body') : undefined}
          />
        )}

        {isSelected && interactive && (
          <g data-export-ignore="true">
            {renderHandle(x + w, y + h, 'resize', '#4ADE80')}
          </g>
        )}
      </g>
    );
  }

  if (item.type === 'freehand') {
    if (item.points.length < 2) return null;
    const d = buildSmoothFreehandPath(item.points);
    return (
      <g opacity={isDraft ? 0.85 : 1}>
        {interactive && (
          <path
            d={d}
            fill="none"
            stroke="transparent"
            strokeWidth={Math.max(20, item.strokeWidth + 16)}
            className={bodyClass}
            onPointerDown={(e) => onPointerDown?.(e, 'body')}
          />
        )}
        {isSelected && (
          <path
            data-export-ignore="true"
            d={d}
            fill="none"
            stroke="#4ADE80"
            strokeOpacity={0.35}
            strokeWidth={item.strokeWidth + 9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        <path
          d={d}
          fill="none"
          stroke={item.color}
          strokeWidth={item.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#line-shadow)"
          className={bodyClass}
          onPointerDown={interactive ? (e) => onPointerDown?.(e, 'body') : undefined}
        />
      </g>
    );
  }

  if (item.type !== 'text') return null;

  // Text annotation
  const charUnits = Array.from(item.text).reduce(
    (sum, ch) => sum + (ch.charCodeAt(0) > 255 ? 1.05 : 0.62),
    0
  );
  const pillW = Math.max(54, charUnits * item.fontSize + 24);
  const pillH = item.fontSize + 16;

  return (
    <g
      transform={`translate(${item.x}, ${item.y})`}
      className={interactive ? 'cursor-move' : 'pointer-events-none'}
      onPointerDown={interactive ? (e) => onPointerDown?.(e, 'body') : undefined}
      onDoubleClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        onDoubleClick?.();
      }}
    >
      <rect
        x={-pillW / 2}
        y={-pillH / 2}
        width={pillW}
        height={pillH}
        rx={pillH / 2}
        fill="rgba(7, 20, 14, 0.84)"
        stroke={isSelected ? '#4ADE80' : item.color}
        strokeWidth={isSelected ? 2.4 : 1.6}
        filter="url(#token-shadow)"
      />
      <text
        y={1}
        textAnchor="middle"
        dominantBaseline="central"
        fill={item.color}
        fontSize={item.fontSize}
        fontWeight={700}
      >
        {item.text}
      </text>
    </g>
  );
};

function matchesLayer(item: DrawingItem, layer: 'zones' | 'strokes' | 'text'): boolean {
  if (layer === 'zones') return item.type === 'zone-rect' || item.type === 'zone-ellipse';
  if (layer === 'text') return item.type === 'text';
  return item.type !== 'zone-rect' && item.type !== 'zone-ellipse' && item.type !== 'text';
}

export const DrawingLayer: React.FC<DrawingLayerProps> = ({
  drawings,
  draft,
  layer,
  selectedDrawingId,
  isSelectTool,
  onDrawingPointerDown,
  onTextDoubleClick,
}) => {
  const items = drawings.filter((d) => matchesLayer(d, layer));
  const showDraft = draft && matchesLayer(draft, layer);

  return (
    <g>
      {items.map((item) => (
        <DrawingGraphic
          key={item.id}
          item={item}
          isSelected={selectedDrawingId === item.id}
          isSelectTool={isSelectTool}
          onPointerDown={(e, handle) => onDrawingPointerDown(e, item, handle)}
          onDoubleClick={item.type === 'text' ? () => onTextDoubleClick(item.id) : undefined}
        />
      ))}
      {showDraft && draft && (
        <DrawingGraphic item={draft} isSelected={false} isSelectTool={false} isDraft />
      )}
    </g>
  );
};
