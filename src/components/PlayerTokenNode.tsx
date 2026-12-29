import React from 'react';
import type { PlayerToken, TeamKit } from '../types';

interface PlayerTokenNodeProps {
  player: PlayerToken;
  homeKit: TeamKit;
  awayKit: TeamKit;
  showRoles: boolean;
  isSelected: boolean;
  isSelectTool: boolean;
  onPointerDown: (e: React.PointerEvent<SVGGElement>, player: PlayerToken) => void;
  onDoubleClick: (player: PlayerToken) => void;
  onKeyDown: (e: React.KeyboardEvent<SVGGElement>, player: PlayerToken) => void;
}

const TOKEN_RADIUS = 20.5;

export const PlayerTokenNode: React.FC<PlayerTokenNodeProps> = React.memo(
  ({
    player,
    homeKit,
    awayKit,
    showRoles,
    isSelected,
    isSelectTool,
    onPointerDown,
    onDoubleClick,
    onKeyDown,
  }) => {
    let fill = '#FFFFFF';
    let stroke = '#0F172A';
    let text = '#0F172A';

    if (player.customColor) {
      fill = player.customColor;
      stroke = 'rgba(255,255,255,0.92)';
      text = player.customTextColor ?? '#FFFFFF';
    } else if (player.team === 'home') {
      fill = player.isGk ? homeKit.gkFill : homeKit.fill;
      stroke = player.isGk ? homeKit.gkStroke : homeKit.stroke;
      text = player.isGk ? homeKit.gkText : homeKit.text;
    } else if (player.team === 'away') {
      fill = player.isGk ? awayKit.gkFill : awayKit.fill;
      stroke = player.isGk ? awayKit.gkStroke : awayKit.stroke;
      text = player.isGk ? awayKit.gkText : awayKit.text;
    }

    const roleWidth = Math.max(28, player.role.length * 8.2 + 10);
    const nameWidth = player.name ? Math.max(40, player.name.length * 10.5 + 14) : 0;

    return (
      <g
        transform={`translate(${player.x}, ${player.y})`}
        onPointerDown={(e) => onPointerDown(e, player)}
        onDoubleClick={(e) => {
          e.stopPropagation();
          onDoubleClick(player);
        }}
        onKeyDown={(e) => onKeyDown(e, player)}
        tabIndex={isSelectTool ? 0 : -1}
        role="button"
        aria-label={`${player.team === 'home' ? '主队' : player.team === 'away' ? '客队' : '自由'} ${player.number}号 ${player.role}${player.name ? ` ${player.name}` : ''}`}
        className={isSelectTool ? 'cursor-grab active:cursor-grabbing outline-none' : 'pointer-events-none'}
      >
        {/* Selection glow ring (hidden on export) */}
        {isSelected && (
          <circle
            data-export-ignore="true"
            r={TOKEN_RADIUS + 6}
            fill="rgba(74, 222, 128, 0.16)"
            stroke="#4ADE80"
            strokeWidth={2.5}
            strokeDasharray="5 3"
          />
        )}

        {/* Position tag above token */}
        {showRoles && player.role && (
          <g transform={`translate(0, ${-TOKEN_RADIUS - 11})`}>
            <rect
              x={-roleWidth / 2}
              y={-9}
              width={roleWidth}
              height={16}
              rx={8}
              fill="rgba(7, 20, 14, 0.78)"
              stroke="rgba(255, 255, 255, 0.16)"
              strokeWidth={0.8}
            />
            <text
              y={-0.5}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#F8FAFC"
              fontSize={10.2}
              fontWeight={700}
              letterSpacing="0.03em"
            >
              {player.role}
            </text>
          </g>
        )}

        {/* Main jersey token circle */}
        <circle
          r={TOKEN_RADIUS}
          fill={fill}
          stroke={stroke}
          strokeWidth={2.6}
          filter="url(#token-shadow)"
        />

        {/* Delicate inner sheen ring */}
        <circle
          r={TOKEN_RADIUS - 3.6}
          fill="none"
          stroke={text}
          strokeOpacity={0.14}
          strokeWidth={1.1}
        />

        {/* Jersey number */}
        <text
          y={0.5}
          textAnchor="middle"
          dominantBaseline="central"
          fill={text}
          fontSize={player.number.length > 2 ? 12.5 : 16.5}
          fontWeight={800}
          className="tabular-nums-svg"
        >
          {player.number}
        </text>

        {/* Optional player name below token */}
        {player.name && (
          <g transform={`translate(0, ${TOKEN_RADIUS + 12})`}>
            <rect
              x={-nameWidth / 2}
              y={-8.5}
              width={nameWidth}
              height={17}
              rx={8.5}
              fill="rgba(7, 20, 14, 0.82)"
              stroke="rgba(255, 255, 255, 0.15)"
              strokeWidth={0.8}
            />
            <text
              y={0.5}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#F1F5F9"
              fontSize={10.5}
              fontWeight={600}
            >
              {player.name}
            </text>
          </g>
        )}
      </g>
    );
  }
);

PlayerTokenNode.displayName = 'PlayerTokenNode';
