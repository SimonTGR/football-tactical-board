import React from 'react';
import { PITCH } from '../engine/pitchCoords';

interface FreshPitchSvgProps {
  showZones: boolean;
}

const STRIPE_COUNT = 10;
const STRIPE_H = PITCH.FIELD_H / STRIPE_COUNT;

// Exact penalty arc half-span: sqrt(92^2 - (152 - 104)^2) = sqrt(8464 - 2304) = 78.485
const ARC_DX = 78.49;

/**
 * Vivid sunlit fresh-green FM26 broadcast vertical pitch ("鲜绿草坪").
 */
export const FreshPitchSvg: React.FC<FreshPitchSvgProps> = React.memo(({ showZones }) => {
  const penLeft = PITCH.CX - PITCH.PENALTY_W / 2;
  const goalAreaLeft = PITCH.CX - PITCH.GOAL_AREA_W / 2;
  const goalLeft = PITCH.CX - PITCH.GOAL_W / 2;
  const topPenY = PITCH.FIELD_TOP + PITCH.PENALTY_H;
  const botPenY = PITCH.FIELD_BOTTOM - PITCH.PENALTY_H;
  const cornerR = 14;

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
      {/* Vivid fresh grass apron */}
      <rect x={0} y={0} width={PITCH.WIDTH} height={PITCH.HEIGHT} fill="#259B43" />

      {/* Mowed vivid spring-green alternating horizontal turf bands */}
      <g>
        {Array.from({ length: STRIPE_COUNT }).map((_, i) => (
          <rect
            key={i}
            x={PITCH.FIELD_LEFT}
            y={PITCH.FIELD_TOP + i * STRIPE_H}
            width={PITCH.FIELD_W}
            height={STRIPE_H + 0.6}
            fill={i % 2 === 0 ? '#39C85B' : '#2FB950'}
          />
        ))}
      </g>

      {/* Crisp daylight stadium sheen */}
      <rect
        x={PITCH.FIELD_LEFT}
        y={PITCH.FIELD_TOP}
        width={PITCH.FIELD_W}
        height={PITCH.FIELD_H}
        fill="url(#sunlit-glow)"
      />

      {/* Optional 5-Channel & Thirds Tactical Grid */}
      {showZones && (
        <g>
          {channelXs.map((cx, i) => (
            <line
              key={`ch-${i}`}
              x1={cx}
              y1={PITCH.FIELD_TOP}
              x2={cx}
              y2={PITCH.FIELD_BOTTOM}
              stroke="rgba(255, 255, 255, 0.28)"
              strokeWidth={1.6}
              strokeDasharray="7 7"
            />
          ))}
          {[thirdY1, thirdY2].map((ty, i) => (
            <line
              key={`th-${i}`}
              x1={PITCH.FIELD_LEFT}
              y1={ty}
              x2={PITCH.FIELD_RIGHT}
              y2={ty}
              stroke="rgba(255, 255, 255, 0.24)"
              strokeWidth={1.6}
              strokeDasharray="9 7"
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
              y={PITCH.FIELD_BOTTOM + 37}
              textAnchor="middle"
              fill="rgba(255, 255, 255, 0.84)"
              fontSize={11}
              fontWeight={700}
            >
              {item.label}
            </text>
          ))}

          {/* FM26 Authentic 5 Tactical Strata Guides (left inner margin) */}
          {[
            { yNorm: 0.20, label: '后卫线' },
            { yNorm: 0.36, label: '后腰·翼卫线' },
            { yNorm: 0.49, label: '中场线' },
            { yNorm: 0.61, label: '前腰线' },
            { yNorm: 0.75, label: '前锋线' },
          ].map((line) => {
            const sy = PITCH.FIELD_BOTTOM - line.yNorm * PITCH.FIELD_H;
            return (
              <g key={line.label}>
                <line
                  x1={PITCH.FIELD_LEFT}
                  y1={sy}
                  x2={PITCH.FIELD_LEFT + 14}
                  y2={sy}
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth={1.4}
                />
                <text
                  x={PITCH.FIELD_LEFT + 19}
                  y={sy + 3.5}
                  fill="rgba(255,255,255,0.68)"
                  fontSize={10.5}
                  fontWeight={700}
                >
                  {line.label}
                </text>
              </g>
            );
          })}
        </g>
      )}

      {/* Top & Bottom Goals with Crisp Mesh Net */}
      <g>
        <rect
          x={goalLeft}
          y={PITCH.FIELD_TOP - PITCH.GOAL_DEPTH}
          width={PITCH.GOAL_W}
          height={PITCH.GOAL_DEPTH}
          rx={4}
          fill="url(#fresh-goal-net)"
          stroke="rgba(255, 255, 255, 0.94)"
          strokeWidth={2.8}
        />
        <line
          x1={goalLeft}
          y1={PITCH.FIELD_TOP}
          x2={goalLeft + PITCH.GOAL_W}
          y2={PITCH.FIELD_TOP}
          stroke="#FFFFFF"
          strokeWidth={4.8}
          strokeLinecap="round"
        />

        <rect
          x={goalLeft}
          y={PITCH.FIELD_BOTTOM}
          width={PITCH.GOAL_W}
          height={PITCH.GOAL_DEPTH}
          rx={4}
          fill="url(#fresh-goal-net)"
          stroke="rgba(255, 255, 255, 0.94)"
          strokeWidth={2.8}
        />
        <line
          x1={goalLeft}
          y1={PITCH.FIELD_BOTTOM}
          x2={goalLeft + PITCH.GOAL_W}
          y2={PITCH.FIELD_BOTTOM}
          stroke="#FFFFFF"
          strokeWidth={4.8}
          strokeLinecap="round"
        />
      </g>

      {/* Pure White Chalk Pitch Markings */}
      <g fill="none" stroke="rgba(255, 255, 255, 0.95)" strokeWidth={3} strokeLinejoin="round">
        <rect
          x={PITCH.FIELD_LEFT}
          y={PITCH.FIELD_TOP}
          width={PITCH.FIELD_W}
          height={PITCH.FIELD_H}
        />
        <line x1={PITCH.FIELD_LEFT} y1={PITCH.CY} x2={PITCH.FIELD_RIGHT} y2={PITCH.CY} />
        <circle cx={PITCH.CX} cy={PITCH.CY} r={PITCH.CENTER_RADIUS} />
        <circle cx={PITCH.CX} cy={PITCH.CY} r={5} fill="#FFFFFF" stroke="none" />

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
          r={4.5}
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
          r={4.5}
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

      {/* Subtle top edge labels */}
      <text
        x={PITCH.FIELD_LEFT + 6}
        y={PITCH.FIELD_TOP - 13}
        fill="rgba(255, 255, 255, 0.85)"
        fontSize={12.5}
        fontWeight={700}
      >
        对手半场 ↓
      </text>
      <text
        x={PITCH.FIELD_RIGHT - 6}
        y={PITCH.FIELD_TOP - 13}
        textAnchor="end"
        fill="rgba(255, 255, 255, 0.85)"
        fontSize={12.5}
        fontWeight={700}
      >
        普雷斯顿进攻方向 ▲
      </text>
    </g>
  );
});

FreshPitchSvg.displayName = 'FreshPitchSvg';
