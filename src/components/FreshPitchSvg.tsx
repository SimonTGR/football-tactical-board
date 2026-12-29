import React from 'react';
import { PITCH } from '../engine/pitchCoords';

interface FreshPitchSvgProps {
  showZones: boolean;
}

const STRIPE_COUNT = 12;
const STRIPE_H = PITCH.FIELD_H / STRIPE_COUNT;
const ARC_DX = 73.125;

/**
 * Vivid sunlit fresh-green FIFA vertical stadium pitch ("鲜绿"风格 — bright, crisp, broadcast quality).
 */
export const FreshPitchSvg: React.FC<FreshPitchSvgProps> = React.memo(({ showZones }) => {
  const penLeft = PITCH.CX - PITCH.PENALTY_W / 2;
  const goalAreaLeft = PITCH.CX - PITCH.GOAL_AREA_W / 2;
  const goalLeft = PITCH.CX - PITCH.GOAL_W / 2;
  const topPenY = PITCH.FIELD_TOP + PITCH.PENALTY_H;
  const botPenY = PITCH.FIELD_BOTTOM - PITCH.PENALTY_H;
  const cornerR = 13;

  const channelXs = [
    penLeft,
    goalAreaLeft,
    goalAreaLeft + PITCH.GOAL_AREA_W,
    penLeft + PITCH.PENALTY_W,
  ];
  const thirdY1 = PITCH.FIELD_TOP + PITCH.FIELD_H / 3;
  const thirdY2 = PITCH.FIELD_TOP + (PITCH.FIELD_H * 2) / 3;

  return (
    <g className="pointer-events-none">
      {/* Vibrant fresh emerald apron */}
      <rect x={0} y={0} width={PITCH.WIDTH} height={PITCH.HEIGHT} fill="#2B9846" />

      {/* Crisp subtle stadium frame */}
      <rect
        x={12}
        y={12}
        width={PITCH.WIDTH - 24}
        height={PITCH.HEIGHT - 24}
        rx={14}
        fill="none"
        stroke="rgba(255, 255, 255, 0.24)"
        strokeWidth={1.5}
      />

      {/* Fresh mowed spring-green horizontal stripes */}
      <g>
        {Array.from({ length: STRIPE_COUNT }).map((_, i) => (
          <rect
            key={i}
            x={PITCH.FIELD_LEFT}
            y={PITCH.FIELD_TOP + i * STRIPE_H}
            width={PITCH.FIELD_W}
            height={STRIPE_H + 0.5}
            fill={i % 2 === 0 ? '#3EC25B' : '#34B150'}
          />
        ))}
      </g>

      {/* Gentle sunlit stadium warmth gradient */}
      <rect
        x={PITCH.FIELD_LEFT}
        y={PITCH.FIELD_TOP}
        width={PITCH.FIELD_W}
        height={PITCH.FIELD_H}
        fill="url(#sunlit-glow)"
      />

      {/* 5-Channel Half-Space & Thirds Tactical Grid */}
      {showZones && (
        <g>
          {channelXs.map((cx, i) => (
            <line
              key={`ch-${i}`}
              x1={cx}
              y1={PITCH.FIELD_TOP}
              x2={cx}
              y2={PITCH.FIELD_BOTTOM}
              stroke="rgba(255, 255, 255, 0.30)"
              strokeWidth={1.5}
              strokeDasharray="6 6"
            />
          ))}
          {[thirdY1, thirdY2].map((ty, i) => (
            <line
              key={`th-${i}`}
              x1={PITCH.FIELD_LEFT}
              y1={ty}
              x2={PITCH.FIELD_RIGHT}
              y2={ty}
              stroke="rgba(255, 255, 255, 0.28)"
              strokeWidth={1.5}
              strokeDasharray="8 6"
            />
          ))}
          {[
            { x: (PITCH.FIELD_LEFT + channelXs[0]) / 2, label: '左边路' },
            { x: (channelXs[0] + channelXs[1]) / 2, label: '左肋部' },
            { x: PITCH.CX, label: '中路' },
            { x: (channelXs[2] + channelXs[3]) / 2, label: '右肋部' },
            { x: (channelXs[3] + PITCH.FIELD_RIGHT) / 2, label: '右边路' },
          ].map((item) => (
            <text
              key={item.label}
              x={item.x}
              y={PITCH.FIELD_BOTTOM + 41}
              textAnchor="middle"
              fill="rgba(255, 255, 255, 0.82)"
              fontSize={10.5}
              fontWeight={700}
            >
              {item.label}
            </text>
          ))}
        </g>
      )}

      {/* Goal Nets (Top = Opponent Goal, Bottom = Preston Goal) */}
      <g>
        <rect
          x={goalLeft}
          y={PITCH.FIELD_TOP - PITCH.GOAL_DEPTH}
          width={PITCH.GOAL_W}
          height={PITCH.GOAL_DEPTH}
          rx={3}
          fill="url(#fresh-goal-net)"
          stroke="rgba(255, 255, 255, 0.94)"
          strokeWidth={2.5}
        />
        <line
          x1={goalLeft}
          y1={PITCH.FIELD_TOP}
          x2={goalLeft + PITCH.GOAL_W}
          y2={PITCH.FIELD_TOP}
          stroke="#FFFFFF"
          strokeWidth={4.2}
          strokeLinecap="round"
        />

        <rect
          x={goalLeft}
          y={PITCH.FIELD_BOTTOM}
          width={PITCH.GOAL_W}
          height={PITCH.GOAL_DEPTH}
          rx={3}
          fill="url(#fresh-goal-net)"
          stroke="rgba(255, 255, 255, 0.94)"
          strokeWidth={2.5}
        />
        <line
          x1={goalLeft}
          y1={PITCH.FIELD_BOTTOM}
          x2={goalLeft + PITCH.GOAL_W}
          y2={PITCH.FIELD_BOTTOM}
          stroke="#FFFFFF"
          strokeWidth={4.2}
          strokeLinecap="round"
        />
      </g>

      {/* Pure Chalk White FIFA Pitch Markings */}
      <g fill="none" stroke="rgba(255, 255, 255, 0.96)" strokeWidth={2.7} strokeLinejoin="round">
        <rect
          x={PITCH.FIELD_LEFT}
          y={PITCH.FIELD_TOP}
          width={PITCH.FIELD_W}
          height={PITCH.FIELD_H}
        />
        <line x1={PITCH.FIELD_LEFT} y1={PITCH.CY} x2={PITCH.FIELD_RIGHT} y2={PITCH.CY} />
        <circle cx={PITCH.CX} cy={PITCH.CY} r={PITCH.CENTER_RADIUS} />
        <circle cx={PITCH.CX} cy={PITCH.CY} r={4.5} fill="#FFFFFF" stroke="none" />

        {/* Top Penalty & Goal Box */}
        <rect x={penLeft} y={PITCH.FIELD_TOP} width={PITCH.PENALTY_W} height={PITCH.PENALTY_H} />
        <rect
          x={goalAreaLeft}
          y={PITCH.FIELD_TOP}
          width={PITCH.GOAL_AREA_W}
          height={PITCH.GOAL_AREA_H}
        />
        <circle
          cx={PITCH.CX}
          cy={PITCH.FIELD_TOP + PITCH.PENALTY_SPOT_OFFSET}
          r={4}
          fill="#FFFFFF"
          stroke="none"
        />
        <path
          d={`M ${(PITCH.CX - ARC_DX).toFixed(2)} ${topPenY} A ${PITCH.CENTER_RADIUS} ${PITCH.CENTER_RADIUS} 0 0 0 ${(PITCH.CX + ARC_DX).toFixed(2)} ${topPenY}`}
        />

        {/* Bottom Penalty & Goal Box */}
        <rect x={penLeft} y={botPenY} width={PITCH.PENALTY_W} height={PITCH.PENALTY_H} />
        <rect
          x={goalAreaLeft}
          y={PITCH.FIELD_BOTTOM - PITCH.GOAL_AREA_H}
          width={PITCH.GOAL_AREA_W}
          height={PITCH.GOAL_AREA_H}
        />
        <circle
          cx={PITCH.CX}
          cy={PITCH.FIELD_BOTTOM - PITCH.PENALTY_SPOT_OFFSET}
          r={4}
          fill="#FFFFFF"
          stroke="none"
        />
        <path
          d={`M ${(PITCH.CX - ARC_DX).toFixed(2)} ${botPenY} A ${PITCH.CENTER_RADIUS} ${PITCH.CENTER_RADIUS} 0 0 1 ${(PITCH.CX + ARC_DX).toFixed(2)} ${botPenY}`}
        />

        {/* Four Corner Arcs */}
        <path
          d={`M ${PITCH.FIELD_LEFT} ${PITCH.FIELD_TOP + cornerR} A ${cornerR} ${cornerR} 0 0 0 ${PITCH.FIELD_LEFT + cornerR} ${PITCH.FIELD_TOP}`}
        />
        <path
          d={`M ${PITCH.FIELD_RIGHT - cornerR} ${PITCH.FIELD_TOP} A ${cornerR} ${cornerR} 0 0 0 ${PITCH.FIELD_RIGHT} ${PITCH.FIELD_TOP + cornerR}`}
        />
        <path
          d={`M ${PITCH.FIELD_LEFT} ${PITCH.FIELD_BOTTOM - cornerR} A ${cornerR} ${cornerR} 0 0 1 ${PITCH.FIELD_LEFT + cornerR} ${PITCH.FIELD_BOTTOM}`}
        />
        <path
          d={`M ${PITCH.FIELD_RIGHT - cornerR} ${PITCH.FIELD_BOTTOM} A ${cornerR} ${cornerR} 0 0 1 ${PITCH.FIELD_RIGHT} ${PITCH.FIELD_BOTTOM - cornerR}`}
        />
      </g>

      {/* Direction badges on outer apron */}
      <text
        x={PITCH.FIELD_LEFT + 6}
        y={PITCH.FIELD_TOP - 15}
        fill="rgba(255, 255, 255, 0.85)"
        fontSize={11.5}
        fontWeight={700}
      >
        对手半场 ↓
      </text>
      <text
        x={PITCH.FIELD_RIGHT - 6}
        y={PITCH.FIELD_TOP - 15}
        textAnchor="end"
        fill="rgba(255, 255, 255, 0.78)"
        fontSize={11}
        fontWeight={600}
      >
        进攻方向 ▲
      </text>
    </g>
  );
});

FreshPitchSvg.displayName = 'FreshPitchSvg';
