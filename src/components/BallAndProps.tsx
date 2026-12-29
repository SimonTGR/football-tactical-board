import React from 'react';
import type { PitchProp, Point } from '../types';

interface BallNodeProps {
  position: Point;
  isSelected: boolean;
  isSelectTool: boolean;
  onPointerDown: (e: React.PointerEvent<SVGGElement>) => void;
  onKeyDown: (e: React.KeyboardEvent<SVGGElement>) => void;
}

export const BallNode: React.FC<BallNodeProps> = React.memo(
  ({ position, isSelected, isSelectTool, onPointerDown, onKeyDown }) => {
    return (
      <g
        transform={`translate(${position.x}, ${position.y})`}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        tabIndex={isSelectTool ? 0 : -1}
        role="button"
        aria-label="足球"
        className={isSelectTool ? 'cursor-grab active:cursor-grabbing outline-none' : 'pointer-events-none'}
      >
        {isSelected && (
          <circle
            data-export-ignore="true"
            r={18}
            fill="rgba(74, 222, 128, 0.18)"
            stroke="#4ADE80"
            strokeWidth={2.2}
            strokeDasharray="4 3"
          />
        )}
        {/* Invisible slightly larger hit target for touch */}
        <circle r={18} fill="transparent" />
        {/* Classic soccer ball */}
        <circle
          r={12}
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth={1.6}
          filter="url(#token-shadow)"
        />
        {/* Center pentagon */}
        <polygon points="0,-5 4.7,-1.5 2.9,4 -2.9,4 -4.7,-1.5" fill="#1E293B" />
        {/* Seam lines & edge patches */}
        <g stroke="#1E293B" strokeWidth={1.1} fill="#1E293B">
          <line x1={0} y1={-5} x2={0} y2={-11.5} />
          <line x1={4.7} y1={-1.5} x2={10.8} y2={-3.8} />
          <line x1={2.9} y1={4} x2={6.8} y2={9.4} />
          <line x1={-2.9} y1={4} x2={-6.8} y2={9.4} />
          <line x1={-4.7} y1={-1.5} x2={-10.8} y2={-3.8} />
          <circle cx={0} cy={-11.2} r={2.1} />
          <circle cx={10.6} cy={-3.5} r={2.1} />
          <circle cx={6.6} cy={9.3} r={2.1} />
          <circle cx={-6.6} cy={9.3} r={2.1} />
          <circle cx={-10.6} cy={-3.5} r={2.1} />
        </g>
        {/* Specular gleam */}
        <ellipse cx={-3.5} cy={-4} rx={3} ry={1.8} fill="#FFFFFF" opacity={0.45} />
      </g>
    );
  }
);

BallNode.displayName = 'BallNode';

interface PropNodeProps {
  prop: PitchProp;
  isSelected: boolean;
  isSelectTool: boolean;
  onPointerDown: (e: React.PointerEvent<SVGGElement>, prop: PitchProp) => void;
  onKeyDown: (e: React.KeyboardEvent<SVGGElement>, prop: PitchProp) => void;
}

const CONE_COLORS: Record<string, { body: string; light: string; rim: string; label: string }> = {
  'cone-yellow': { body: '#FACC15', light: '#FEF08A', rim: '#A16207', label: '黄色标志桶' },
  'cone-red': { body: '#EF4444', light: '#FCA5A5', rim: '#991B1B', label: '红色标志桶' },
  'cone-blue': { body: '#3B82F6', light: '#93C5FD', rim: '#1E40AF', label: '蓝色标志桶' },
};

export const PropNode: React.FC<PropNodeProps> = React.memo(
  ({ prop, isSelected, isSelectTool, onPointerDown, onKeyDown }) => {
    const isWall = prop.kind === 'wall';
    const cone = CONE_COLORS[prop.kind];

    return (
      <g
        transform={`translate(${prop.x}, ${prop.y})`}
        onPointerDown={(e) => onPointerDown(e, prop)}
        onKeyDown={(e) => onKeyDown(e, prop)}
        tabIndex={isSelectTool ? 0 : -1}
        role="button"
        aria-label={isWall ? '任意球人墙' : cone?.label ?? '训练器材'}
        className={isSelectTool ? 'cursor-grab active:cursor-grabbing outline-none' : 'pointer-events-none'}
      >
        {isSelected && (
          <rect
            data-export-ignore="true"
            x={isWall ? -42 : -18}
            y={isWall ? -18 : -18}
            width={isWall ? 84 : 36}
            height={36}
            rx={10}
            fill="rgba(74, 222, 128, 0.16)"
            stroke="#4ADE80"
            strokeWidth={2}
            strokeDasharray="4 3"
          />
        )}

        {isWall ? (
          <g filter="url(#token-shadow)">
            {[-24, 0, 24].map((ox) => (
              <g key={ox} transform={`translate(${ox}, 0)`}>
                <rect
                  x={-9}
                  y={-5}
                  width={18}
                  height={12}
                  rx={5}
                  fill="#F59E0B"
                  stroke="#78350F"
                  strokeWidth={1.6}
                />
                <circle cx={0} cy={-8} r={5.2} fill="#FDE68A" stroke="#78350F" strokeWidth={1.5} />
              </g>
            ))}
          </g>
        ) : (
          <g filter="url(#token-shadow)">
            {/* Base */}
            <ellipse cx={0} cy={6} rx={12} ry={6.5} fill={cone.rim} />
            <ellipse cx={0} cy={5} rx={11.2} ry={5.8} fill={cone.body} />
            {/* Cone pyramid */}
            <path d="M -8,5 L -2.2,-10 L 2.2,-10 L 8,5 Z" fill={cone.body} stroke={cone.rim} strokeWidth={1} />
            {/* White reflective band */}
            <path d="M -5.4,-1.5 L -3.6,-6 L 3.6,-6 L 5.4,-1.5 Z" fill="#FFFFFF" opacity={0.85} />
            {/* Top cap */}
            <ellipse cx={0} cy={-10} rx={2.2} ry={1.1} fill={cone.light} />
          </g>
        )}
      </g>
    );
  }
);

PropNode.displayName = 'PropNode';
