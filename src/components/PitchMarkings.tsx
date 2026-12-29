import React from 'react';
import { PITCH, PITCH_THEMES } from '../data/presets';
import type { PitchTheme, TeamVisibility } from '../types';

interface PitchMarkingsProps {
  theme: PitchTheme;
  showZones: boolean;
  teamVisibility: TeamVisibility;
}

const STRIPE_COUNT = 12;
const STRIPE_H = PITCH.FIELD_H / STRIPE_COUNT;

// Exact penalty arc intersection dx = sqrt(91.5^2 - (165 - 110)^2) = 73.125
const ARC_DX = 73.125;

export const PitchMarkings: React.FC<PitchMarkingsProps> = React.memo(
  ({ theme, showZones, teamVisibility }) => {
    const p = PITCH_THEMES[theme];
    const penLeft = PITCH.CX - PITCH.PENALTY_W / 2;
    const goalAreaLeft = PITCH.CX - PITCH.GOAL_AREA_W / 2;
    const goalLeft = PITCH.CX - PITCH.GOAL_W / 2;
    const topPenY = PITCH.FIELD_TOP + PITCH.PENALTY_H;
    const botPenY = PITCH.FIELD_BOTTOM - PITCH.PENALTY_H;
    const cornerR = 13;

    // 5 vertical channels aligned with 18-yard & 6-yard box lines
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
        {/* Apron background */}
        <rect x={0} y={0} width={PITCH.WIDTH} height={PITCH.HEIGHT} fill={p.apronBg} />

        {/* Subtle outer apron frame border */}
        <rect
          x={12}
          y={12}
          width={PITCH.WIDTH - 24}
          height={PITCH.HEIGHT - 24}
          rx={14}
          fill="none"
          stroke={p.outerBorder}
          strokeWidth={1.5}
        />

        {/* Mowed grass horizontal stripes */}
        <g>
          {Array.from({ length: STRIPE_COUNT }).map((_, i) => (
            <rect
              key={i}
              x={PITCH.FIELD_LEFT}
              y={PITCH.FIELD_TOP + i * STRIPE_H}
              width={PITCH.FIELD_W}
              height={STRIPE_H + 0.5}
              fill={i % 2 === 0 ? p.turfLight : p.turfDark}
            />
          ))}
        </g>

        {/* Subtle broadcast spotlight vignette on turf (classic & night only) */}
        {theme !== 'whiteboard' && (
          <rect
            x={PITCH.FIELD_LEFT}
            y={PITCH.FIELD_TOP}
            width={PITCH.FIELD_W}
            height={PITCH.FIELD_H}
            fill="url(#turf-vignette)"
          />
        )}

        {/* Optional 5-channel & thirds tactical grid */}
        {showZones && (
          <g>
            {channelXs.map((cx, i) => (
              <line
                key={`ch-${i}`}
                x1={cx}
                y1={PITCH.FIELD_TOP}
                x2={cx}
                y2={PITCH.FIELD_BOTTOM}
                stroke={p.zoneLineColor}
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
                stroke={p.zoneLineColor}
                strokeWidth={1.5}
                strokeDasharray="8 6"
              />
            ))}
            {/* Subtle channel labels at top & bottom apron */}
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
                fill={p.zoneLabelColor}
                fontSize={10.5}
                fontWeight={600}
              >
                {item.label}
              </text>
            ))}
          </g>
        )}

        {/* Top & Bottom Goal Nets */}
        <g>
          {/* Top Goal */}
          <rect
            x={goalLeft}
            y={PITCH.FIELD_TOP - PITCH.GOAL_DEPTH}
            width={PITCH.GOAL_W}
            height={PITCH.GOAL_DEPTH}
            rx={3}
            fill="url(#goal-net-pattern)"
            stroke={p.lineColor}
            strokeWidth={2.4}
          />
          <line
            x1={goalLeft}
            y1={PITCH.FIELD_TOP}
            x2={goalLeft + PITCH.GOAL_W}
            y2={PITCH.FIELD_TOP}
            stroke={p.lineColor}
            strokeWidth={4}
            strokeLinecap="round"
          />

          {/* Bottom Goal */}
          <rect
            x={goalLeft}
            y={PITCH.FIELD_BOTTOM}
            width={PITCH.GOAL_W}
            height={PITCH.GOAL_DEPTH}
            rx={3}
            fill="url(#goal-net-pattern)"
            stroke={p.lineColor}
            strokeWidth={2.4}
          />
          <line
            x1={goalLeft}
            y1={PITCH.FIELD_BOTTOM}
            x2={goalLeft + PITCH.GOAL_W}
            y2={PITCH.FIELD_BOTTOM}
            stroke={p.lineColor}
            strokeWidth={4}
            strokeLinecap="round"
          />
        </g>

        {/* Crisp FIFA Chalk Field Lines */}
        <g fill="none" stroke={p.lineColor} strokeWidth={2.5} strokeLinejoin="round">
          {/* Outer boundary */}
          <rect
            x={PITCH.FIELD_LEFT}
            y={PITCH.FIELD_TOP}
            width={PITCH.FIELD_W}
            height={PITCH.FIELD_H}
          />

          {/* Halfway line */}
          <line x1={PITCH.FIELD_LEFT} y1={PITCH.CY} x2={PITCH.FIELD_RIGHT} y2={PITCH.CY} />

          {/* Center circle & spot */}
          <circle cx={PITCH.CX} cy={PITCH.CY} r={PITCH.CENTER_RADIUS} />
          <circle cx={PITCH.CX} cy={PITCH.CY} r={4.2} fill={p.lineColor} stroke="none" />

          {/* Top Penalty Area & Goal Area */}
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
            r={3.8}
            fill={p.lineColor}
            stroke="none"
          />
          {/* Top penalty arc */}
          <path
            d={`M ${(PITCH.CX - ARC_DX).toFixed(2)} ${topPenY} A ${PITCH.CENTER_RADIUS} ${PITCH.CENTER_RADIUS} 0 0 0 ${(PITCH.CX + ARC_DX).toFixed(2)} ${topPenY}`}
          />

          {/* Bottom Penalty Area & Goal Area */}
          <rect
            x={penLeft}
            y={botPenY}
            width={PITCH.PENALTY_W}
            height={PITCH.PENALTY_H}
          />
          <rect
            x={goalAreaLeft}
            y={PITCH.FIELD_BOTTOM - PITCH.GOAL_AREA_H}
            width={PITCH.GOAL_AREA_W}
            height={PITCH.GOAL_AREA_H}
          />
          <circle
            cx={PITCH.CX}
            cy={PITCH.FIELD_BOTTOM - PITCH.PENALTY_SPOT_OFFSET}
            r={3.8}
            fill={p.lineColor}
            stroke="none"
          />
          {/* Bottom penalty arc */}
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

        {/* Subtle team half orientation watermarks on apron corners */}
        {teamVisibility !== 'home' && (
          <text
            x={PITCH.FIELD_LEFT + 6}
            y={PITCH.FIELD_TOP - 14}
            fill={p.zoneLabelColor}
            fontSize={11}
            fontWeight={600}
            letterSpacing="0.04em"
          >
            客队半场 ↓
          </text>
        )}
        {teamVisibility !== 'away' && !showZones && (
          <text
            x={PITCH.FIELD_LEFT + 6}
            y={PITCH.FIELD_BOTTOM + 22}
            fill={p.zoneLabelColor}
            fontSize={11}
            fontWeight={600}
            letterSpacing="0.04em"
          >
            主队半场 ↑
          </text>
        )}
      </g>
    );
  }
);

PitchMarkings.displayName = 'PitchMarkings';
