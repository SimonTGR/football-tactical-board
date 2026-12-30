import React from 'react';

interface Fm26TiVisualIconProps {
  instructionKey: string;
  value: string | number | boolean;
  phase: 'ip' | 'oop';
  inverted?: boolean;
}

/**
 * 27 bespoke, state-reactive FM26 tactical mini-diagram SVG icons
 * directly inspired by Football Manager 26's In Possession (18) & Out of Possession (9)
 * visual tile graphics, tailored for crisp modern light-studio UI.
 */
export const Fm26TiVisualIcon: React.FC<Fm26TiVisualIconProps> = React.memo(
  ({ instructionKey, value, phase, inverted = false }) => {
    const accent = inverted
      ? '#FFFFFF'
      : phase === 'ip'
        ? '#059669'
        : '#2563EB';
    const accentSoft = inverted
      ? 'rgba(255,255,255,0.28)'
      : phase === 'ip'
        ? 'rgba(16,185,129,0.20)'
        : 'rgba(37,99,235,0.18)';
    const muted = inverted ? 'rgba(255,255,255,0.42)' : '#CBD5E1';
    const ink = inverted ? 'rgba(255,255,255,0.88)' : '#475569';
    const warm = inverted ? '#FDE047' : '#F59E0B';
    const rose = inverted ? '#FDA4AF' : '#E11D48';

    switch (instructionKey) {
      // ==================== 18 IN POSSESSION VISUAL ICONS ====================
      case 'passingDirectness': {
        const lvl = Number(value) || 3; // 1..5
        const lengths = [16, 23, 31, 39, 46];
        const ys = [36, 30, 24, 17, 10];
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            {lengths.map((len, idx) => {
              const active = idx + 1 === lvl;
              const y = ys[idx];
              const x1 = 10;
              const x2 = x1 + len;
              return (
                <g key={idx}>
                  <line
                    x1={x1}
                    y1={y}
                    x2={x2 - 4}
                    y2={y}
                    stroke={active ? accent : muted}
                    strokeWidth={active ? 2.6 : 1.5}
                    strokeLinecap="round"
                  />
                  <polygon
                    points={`${x2},${y} ${x2 - 5},${y - 2.6} ${x2 - 5},${y + 2.6}`}
                    fill={active ? accent : muted}
                  />
                  {active && (
                    <circle cx={x2 + 4} cy={y} r={3} fill={accent} stroke={inverted ? '#065F46' : '#FFF'} strokeWidth={0.9} />
                  )}
                </g>
              );
            })}
          </svg>
        );
      }

      case 'tempo': {
        const lvl = Number(value) || 3; // 1..5
        // Angle from -155deg (slow) to -25deg (fast)
        const angleDeg = -155 + (lvl - 1) * 32.5;
        const rad = (angleDeg * Math.PI) / 180;
        const cx = 34;
        const cy = 34;
        const r = 21;
        const nx = cx + Math.cos(rad) * 16;
        const ny = cy + Math.sin(rad) * 16;
        const arcEndX = cx + Math.cos(rad) * r;
        const arcEndY = cy + Math.sin(rad) * r;
        const gaugeColor = lvl >= 4 ? warm : accent;
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            {/* Base semicircle track */}
            <path
              d="M 13 34 A 21 21 0 0 1 55 34"
              fill="none"
              stroke={muted}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
            {/* Active arc */}
            <path
              d={`M 13 34 A 21 21 0 0 1 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`}
              fill="none"
              stroke={gaugeColor}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
            {/* Needle */}
            <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={ink} strokeWidth={2.2} strokeLinecap="round" />
            <circle cx={cx} cy={cy} r={4} fill={gaugeColor} />
            <path d="M33.2 31.8 L35 31.8 L34 34 L35.6 34 L33 36.8 L33.6 34.4 L32.2 34.4 Z" fill="#FFF" />
          </svg>
        );
      }

      case 'timeWasting': {
        const v = String(value);
        const sweepPath =
          v === 'more'
            ? 'M 34 24 L 34 11 A 13 13 0 1 1 21 24 Z'
            : v === 'less'
              ? 'M 34 24 L 34 11 A 13 13 0 0 1 43.2 14.8 Z'
              : 'M 34 24 L 34 11 A 13 13 0 0 1 47 24 Z';
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <rect x={30} y={5} width={8} height={2.8} rx={1.4} fill={ink} />
            <line x1={44} y1={10} x2={47} y2={7.5} stroke={ink} strokeWidth={2} strokeLinecap="round" />
            <circle cx={34} cy={24} r={14} fill="none" stroke={ink} strokeWidth={2.2} />
            <path d={sweepPath} fill={v === 'more' ? warm : accentSoft} />
            <line x1={34} y1={24} x2={34} y2={14} stroke={ink} strokeWidth={2} strokeLinecap="round" />
            <line
              x1={34}
              y1={24}
              x2={v === 'more' ? 24 : v === 'less' ? 40 : 42}
              y2={v === 'more' ? 24 : v === 'less' ? 18 : 24}
              stroke={v === 'more' ? warm : accent}
              strokeWidth={2}
              strokeLinecap="round"
            />
            <circle cx={34} cy={24} r={2} fill={ink} />
          </svg>
        );
      }

      case 'attackingTransition': {
        const v = String(value);
        const col = v === 'counter' ? rose : v === 'hold' ? accent : muted;
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <circle cx={34} cy={22} r={16} fill="none" stroke={col} strokeOpacity={0.25} strokeWidth={2} />
            <circle cx={34} cy={22} r={11} fill="none" stroke={col} strokeOpacity={0.55} strokeWidth={2.2} />
            <circle cx={34} cy={22} r={6} fill={v === 'standard' ? muted : col} />
            {v === 'counter' && (
              <path d="M 34 4 L 34 11 M 30.5 7.5 L 34 4 L 37.5 7.5" fill="none" stroke={rose} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            )}
            {v === 'hold' && (
              <rect x={29} y={20} width={10} height={4} rx={2} fill="#FFF" />
            )}
          </svg>
        );
      }

      case 'attackingWidth': {
        const lvl = Number(value) || 3; // 1..5
        const span = 6 + lvl * 4.2; // 10..27 half-width
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            {/* Top half pitch outline */}
            <path d="M 10 38 L 10 9 L 58 9 L 58 38" fill="none" stroke={ink} strokeWidth={1.8} strokeLinejoin="round" />
            <rect x={24} y={9} width={20} height={9} fill="none" stroke={ink} strokeWidth={1.5} />
            {/* Horizontal double width arrow */}
            <line x1={34 - span} y1={28} x2={34 + span} y2={28} stroke={accent} strokeWidth={2.8} strokeLinecap="round" />
            <polygon points={`${34 - span - 2},28 ${34 - span + 4},24.5 ${34 - span + 4},31.5`} fill={accent} />
            <polygon points={`${34 + span + 2},28 ${34 + span - 4},24.5 ${34 + span - 4},31.5`} fill={accent} />
          </svg>
        );
      }

      case 'playForSetPieces': {
        const active = value === 'set-pieces';
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            {/* Corner flag */}
            <line x1={22} y1={36} x2={22} y2={10} stroke={ink} strokeWidth={2.2} strokeLinecap="round" />
            <polygon points="22,10 34,14.5 22,19" fill={active ? accent : muted} />
            <circle cx={26} cy={34} r={3.2} fill={ink} />
            <path
              d="M 29 33 Q 45 28 48 13"
              fill="none"
              stroke={active ? accent : rose}
              strokeWidth={2.2}
              strokeDasharray={active ? undefined : '3 3'}
              strokeLinecap="round"
            />
            <polygon points="48,10 44,16 51,16" fill={active ? accent : rose} />
          </svg>
        );
      }

      case 'creativeFreedom': {
        const v = String(value);
        const starCol = v === 'expressive' ? accent : v === 'disciplined' ? muted : ink;
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <circle cx={34} cy={23} r={10} fill="none" stroke={v === 'expressive' ? accent : ink} strokeWidth={2.2} />
            <polygon points="34,17.5 39,21 37,27 31,27 29,21" fill={v === 'expressive' ? accent : ink} />
            {v !== 'disciplined' && (
              <>
                <path d="M 17 15 L 18.5 11 L 20 15 L 24 16.5 L 20 18 L 18.5 22 L 17 18 L 13 16.5 Z" fill={starCol} />
                <path d="M 49 12 L 50 9 L 51 12 L 54 13 L 51 14 L 50 17 L 49 14 L 46 13 Z" fill={starCol} />
              </>
            )}
            {v === 'disciplined' && (
              <rect x={16} y={9} width={36} height={28} rx={4} fill="none" stroke={muted} strokeWidth={1.6} strokeDasharray="3 3" />
            )}
          </svg>
        );
      }

      case 'buildUpStrategy': {
        const v = String(value);
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            {/* Defender dots */}
            <circle cx={34} cy={36} r={2.6} fill={ink} />
            <circle cx={21} cy={22} r={2.4} fill={v === 'play-through' ? accent : muted} />
            <circle cx={47} cy={22} r={2.4} fill={v === 'play-through' ? accent : muted} />
            <circle cx={34} cy={9} r={2.6} fill={v === 'bypass' ? warm : accent} />
            {/* Opponent X pressers */}
            <text x={28} y={24} fontSize={7.5} fontWeight={800} fill={muted} textAnchor="middle">×</text>
            <text x={40} y={24} fontSize={7.5} fontWeight={800} fill={muted} textAnchor="middle">×</text>
            {v === 'bypass' ? (
              <path d="M 34 33 Q 52 21 37 11" fill="none" stroke={warm} strokeWidth={2.4} strokeLinecap="round" />
            ) : (
              <>
                <path d="M 32 34 L 23 24 L 32 11" fill="none" stroke={v === 'play-through' ? accent : muted} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
                <path d="M 36 34 L 45 24 L 36 11" fill="none" stroke={v === 'play-through' ? accent : muted} strokeWidth={1.6} strokeDasharray="2.5 2.5" />
              </>
            )}
          </svg>
        );
      }

      case 'goalKicks': {
        const v = String(value);
        const len = v === 'short' ? 11 : v === 'long' ? 24 : 17;
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <path d="M 14 38 L 14 14 L 54 14 L 54 38" fill="none" stroke={ink} strokeWidth={1.8} />
            <rect x={26} y={32} width={16} height={6} fill="none" stroke={ink} strokeWidth={1.5} />
            <circle cx={34} cy={35} r={2.2} fill={ink} />
            <line x1={34} y1={33} x2={34} y2={33 - len} stroke={accent} strokeWidth={2.4} strokeLinecap="round" />
            <line x1={31} y1={33} x2={22} y2={35 - len * 0.85} stroke={accent} strokeWidth={2} strokeLinecap="round" />
            <line x1={37} y1={33} x2={46} y2={35 - len * 0.85} stroke={accent} strokeWidth={2} strokeLinecap="round" />
          </svg>
        );
      }

      case 'gkDistribution': {
        const v = String(value);
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <rect x={9} y={8} width={50} height={28} rx={2} fill="none" stroke={ink} strokeWidth={1.6} />
            <line x1={34} y1={8} x2={34} y2={36} stroke={muted} strokeWidth={1.2} />
            <circle cx={34} cy={22} r={5} fill="none" stroke={muted} strokeWidth={1.2} />
            {/* Highlight target zone */}
            {v === 'cb' && <rect x={11} y={13} width={11} height={18} rx={1.5} fill={accentSoft} stroke={accent} strokeWidth={1.6} />}
            {v === 'fb' && (
              <>
                <rect x={15} y={9.5} width={11} height={6} rx={1} fill={accentSoft} stroke={accent} strokeWidth={1.4} />
                <rect x={15} y={28.5} width={11} height={6} rx={1} fill={accentSoft} stroke={accent} strokeWidth={1.4} />
              </>
            )}
            {v === 'flanks' && (
              <>
                <rect x={28} y={9.5} width={18} height={6} rx={1} fill={accentSoft} stroke={accent} strokeWidth={1.4} />
                <rect x={28} y={28.5} width={18} height={6} rx={1} fill={accentSoft} stroke={accent} strokeWidth={1.4} />
              </>
            )}
            {v === 'playmaker' && <circle cx={29} cy={22} r={6} fill={accentSoft} stroke={accent} strokeWidth={1.6} />}
            {v === 'tf' && <rect x={41} y={15} width={11} height={14} rx={1.5} fill={accentSoft} stroke={accent} strokeWidth={1.6} />}
            {v === 'over-def' && <rect x={48} y={11} width={9} height={22} rx={1.5} fill={accentSoft} stroke={accent} strokeWidth={1.6} />}
            {v === 'balanced' && <rect x={11} y={13} width={11} height={18} rx={1.5} fill={muted} fillOpacity={0.35} />}
            <circle cx={11} cy={22} r={2.2} fill={ink} />
          </svg>
        );
      }

      case 'supportingRuns': {
        const v = String(value);
        const isOverlap = v.startsWith('overlap');
        const isUnderlap = v.startsWith('underlap');
        const showTop = v.endsWith('-l') || v.endsWith('-both') || v === 'balanced';
        const showBot = v.endsWith('-r') || v.endsWith('-both') || v === 'balanced';
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <rect x={9} y={8} width={50} height={28} rx={2} fill="none" stroke={ink} strokeWidth={1.6} />
            <line x1={34} y1={8} x2={34} y2={36} stroke={muted} strokeWidth={1.2} />
            {showTop && (
              <path
                d={isUnderlap ? 'M 26 12 Q 40 19 52 15' : 'M 26 16 Q 40 9 52 12'}
                fill="none"
                stroke={isOverlap || isUnderlap ? accent : muted}
                strokeWidth={isOverlap || isUnderlap ? 2.4 : 1.4}
                strokeLinecap="round"
              />
            )}
            {showBot && (
              <path
                d={isUnderlap ? 'M 26 32 Q 40 25 52 29' : 'M 26 28 Q 40 35 52 32'}
                fill="none"
                stroke={isOverlap || isUnderlap ? accent : muted}
                strokeWidth={isOverlap || isUnderlap ? 2.4 : 1.4}
                strokeLinecap="round"
              />
            )}
          </svg>
        );
      }

      case 'dribbling': {
        const v = String(value);
        const col = v === 'encourage' ? accent : v === 'discourage' ? rose : ink;
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <circle cx={15} cy={30} r={3} fill={col} />
            <path
              d="M 18 29 Q 26 16 33 24 T 51 14"
              fill="none"
              stroke={col}
              strokeWidth={2.4}
              strokeDasharray={v === 'discourage' ? '3 3' : '4 2.5'}
              strokeLinecap="round"
            />
            <polygon points="54,12 47,12 51,18" fill={col} />
            <text x={24} y={16} fontSize={7.5} fontWeight={800} fill={muted}>×</text>
            <text x={39} y={32} fontSize={7.5} fontWeight={800} fill={muted}>×</text>
          </svg>
        );
      }

      case 'progressThrough': {
        const v = String(value);
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <rect x={9} y={8} width={50} height={28} rx={2} fill="none" stroke={ink} strokeWidth={1.6} />
            {v === 'middle' && <rect x={10} y={16} width={48} height={12} fill={accentSoft} />}
            {(v === 'left' || v === 'flanks') && <rect x={10} y={9} width={48} height={8} fill={accentSoft} />}
            {(v === 'right' || v === 'flanks') && <rect x={10} y={27} width={48} height={8} fill={accentSoft} />}
            <line
              x1={16}
              y1={v === 'left' ? 13 : v === 'right' ? 31 : 22}
              x2={49}
              y2={v === 'left' ? 13 : v === 'right' ? 31 : 22}
              stroke={v === 'balanced' ? muted : accent}
              strokeWidth={2.8}
              strokeLinecap="round"
            />
            <polygon
              points={
                v === 'left'
                  ? '53,13 46,9.5 46,16.5'
                  : v === 'right'
                    ? '53,31 46,27.5 46,34.5'
                    : '53,22 46,18.5 46,25.5'
              }
              fill={v === 'balanced' ? muted : accent}
            />
          </svg>
        );
      }

      case 'passReception': {
        const v = String(value);
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <circle cx={16} cy={31} r={2.6} fill={ink} />
            <circle cx={46} cy={31} r={2.6} fill={v === 'feet' ? accent : muted} />
            <rect x={44} y={10} width={10} height={10} rx={2} fill={v === 'space' ? accentSoft : 'none'} stroke={v === 'space' ? accent : muted} strokeWidth={1.6} />
            {v === 'space' ? (
              <path d="M 19 29 Q 30 14 42 15" fill="none" stroke={accent} strokeWidth={2.5} strokeLinecap="round" />
            ) : (
              <line x1={19} y1={31} x2={42} y2={31} stroke={v === 'feet' ? accent : muted} strokeWidth={2.5} strokeLinecap="round" />
            )}
          </svg>
        );
      }

      case 'patience': {
        const v = String(value);
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <line x1={10} y1={13} x2={58} y2={13} stroke={ink} strokeWidth={1.8} />
            <rect x={24} y={13} width={20} height={10} fill={v === 'work-box' ? accentSoft : 'none'} stroke={ink} strokeWidth={1.5} />
            <path d="M 16 34 Q 24 22 33 21" fill="none" stroke={v === 'early-crosses' ? warm : accent} strokeWidth={2.2} strokeLinecap="round" />
            <path d="M 52 34 Q 44 22 35 21" fill="none" stroke={v === 'early-crosses' ? warm : accent} strokeWidth={2.2} strokeLinecap="round" />
            {v === 'work-box' && <circle cx={34} cy={18} r={2.6} fill={accent} />}
          </svg>
        );
      }

      case 'shotsFromDistance': {
        const v = String(value);
        const col = v === 'encourage' ? warm : v === 'discourage' ? rose : muted;
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <line x1={12} y1={12} x2={56} y2={12} stroke={ink} strokeWidth={1.8} />
            <rect x={22} y={12} width={24} height={12} fill="none" stroke={ink} strokeWidth={1.5} />
            <circle cx={34} cy={35} r={2.8} fill={col} />
            <line x1={34} y1={31} x2={34} y2={17} stroke={col} strokeWidth={2.5} strokeDasharray={v === 'discourage' ? '2.5 2.5' : undefined} strokeLinecap="round" />
            <polygon points="34,13 30.5,19 37.5,19" fill={col} />
          </svg>
        );
      }

      case 'crossingStyle': {
        const v = String(value);
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <line x1={12} y1={12} x2={56} y2={12} stroke={ink} strokeWidth={1.8} />
            <rect x={21} y={12} width={26} height={13} fill="none" stroke={ink} strokeWidth={1.5} />
            <rect x={30} y={13.5} width={8} height={9} rx={1.5} fill={v === 'balanced' ? muted : accentSoft} stroke={v === 'balanced' ? muted : accent} strokeWidth={1.3} />
            {v === 'low' && <line x1={14} y1={24} x2={32} y2={18} stroke={accent} strokeWidth={2.6} strokeLinecap="round" />}
            {v === 'whipped' && <path d="M 14 27 Q 22 15 34 18" fill="none" stroke={accent} strokeWidth={2.5} strokeLinecap="round" />}
            {v === 'floated' && <path d="M 14 30 Q 24 8 36 18" fill="none" stroke={accent} strokeWidth={2.5} strokeDasharray="3 2" strokeLinecap="round" />}
            {v === 'balanced' && <path d="M 14 26 Q 23 19 33 18" fill="none" stroke={muted} strokeWidth={2} strokeLinecap="round" />}
          </svg>
        );
      }

      case 'gkDistributionSpeed': {
        const v = String(value);
        const col = v === 'quick' ? accent : v === 'slow' ? warm : muted;
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <line x1={34} y1={35} x2={34} y2={13} stroke={col} strokeWidth={2.6} strokeLinecap="round" />
            <polygon points="34,9 29.5,15.5 38.5,15.5" fill={col} />
            <path d="M 19 29 L 23 25 L 27 29 M 19 23 L 23 19 L 27 23" fill="none" stroke={v === 'quick' ? accent : muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 41 29 L 45 25 L 49 29 M 41 23 L 45 19 L 49 23" fill="none" stroke={v === 'quick' ? accent : muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      }

      // ==================== 9 OUT OF POSSESSION VISUAL ICONS ====================
      case 'lineOfEngagement': {
        const v = String(value);
        const barY = v === 'high' ? 14 : v === 'low' ? 30 : 22;
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <rect x={21} y={6} width={26} height={32} rx={2} fill="none" stroke={ink} strokeWidth={1.6} />
            <line x1={21} y1={22} x2={47} y2={22} stroke={muted} strokeWidth={1} />
            <rect x={22} y={7} width={24} height={Math.max(4, barY - 7)} fill={accentSoft} />
            <line x1={16} y1={barY} x2={52} y2={barY} stroke={accent} strokeWidth={3} strokeLinecap="round" />
          </svg>
        );
      }

      case 'defensiveLine': {
        const lvl = Number(value) || 3; // 1..5
        const lineY = 33 - (lvl - 1) * 4.5; // 33 (deep) -> 15 (very high)
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <rect x={12} y={8} width={44} height={29} rx={2} fill="none" stroke={ink} strokeWidth={1.6} />
            <rect x={13} y={lineY} width={42} height={36 - lineY} fill={accentSoft} />
            <line x1={13} y1={lineY} x2={55} y2={lineY} stroke={accent} strokeWidth={1.8} strokeDasharray="3 2.5" />
            {[20, 29, 39, 48].map((x) => (
              <circle key={x} cx={x} cy={lineY} r={2.6} fill={accent} stroke="#FFF" strokeWidth={0.8} />
            ))}
          </svg>
        );
      }

      case 'triggerPress': {
        const lvl = Number(value) || 3; // 1..5
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <circle cx={34} cy={31} r={3.6} fill={ink} />
            {/* Center chevron */}
            <path d="M 29 21 L 34 16 L 39 21" fill="none" stroke={lvl >= 3 ? accent : muted} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 29 14 L 34 9 L 39 14" fill="none" stroke={lvl >= 4 ? accent : muted} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
            {/* Flank pressing chevrons */}
            <path d="M 19 26 L 23 22 L 24 27" fill="none" stroke={lvl >= 2 ? accent : muted} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 49 26 L 45 22 L 44 27" fill="none" stroke={lvl >= 2 ? accent : muted} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
            {lvl >= 5 && (
              <circle cx={34} cy={31} r={8.5} fill="none" stroke={rose} strokeWidth={1.5} strokeDasharray="3 2" />
            )}
          </svg>
        );
      }

      case 'defensiveTransition': {
        const v = String(value);
        const up = v === 'counter-press';
        const down = v === 'regroup';
        const col = up ? accent : down ? warm : muted;
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <rect x={23} y={6} width={22} height={32} rx={2} fill={v === 'standard' ? 'none' : accentSoft} stroke={ink} strokeWidth={1.6} />
            {[15, 22, 29].map((y) => (
              <path
                key={y}
                d={up ? `M 29 ${y + 2} L 34 ${y - 3} L 39 ${y + 2}` : `M 29 ${y - 2} L 34 ${y + 3} L 39 ${y - 2}`}
                fill="none"
                stroke={col}
                strokeWidth={2.3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>
        );
      }

      case 'tackling': {
        const v = String(value);
        const col = v === 'get-stuck-in' ? rose : v === 'stay-on-feet' ? accent : ink;
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <path d="M 16 17 L 21 22 L 16 27" fill="none" stroke={col} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 24 17 L 29 22 L 24 27" fill="none" stroke={v === 'stay-on-feet' ? muted : col} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 32 17 L 37 22 L 32 27" fill="none" stroke={v === 'get-stuck-in' ? rose : muted} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />
            {/* Stylized cleat / shield */}
            <path d="M 42 26 L 52 26 L 54 22 L 48 18 L 43 21 Z" fill={col} />
          </svg>
        );
      }

      case 'crossEngagement': {
        const v = String(value);
        const col = v === 'stop' ? accent : v === 'invite' ? warm : muted;
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <line x1={14} y1={34} x2={54} y2={34} stroke={ink} strokeWidth={1.8} />
            <rect x={24} y={25} width={20} height={9} fill="none" stroke={ink} strokeWidth={1.5} />
            <path d="M 14 14 Q 20 26 28 28" fill="none" stroke={col} strokeWidth={2.2} strokeDasharray={v === 'stop' ? '3 2.5' : undefined} strokeLinecap="round" />
            <path d="M 54 14 Q 48 26 40 28" fill="none" stroke={col} strokeWidth={2.2} strokeDasharray={v === 'stop' ? '3 2.5' : undefined} strokeLinecap="round" />
            {v === 'stop' && (
              <>
                <circle cx={21} cy={22} r={2.5} fill={accent} />
                <circle cx={47} cy={22} r={2.5} fill={accent} />
              </>
            )}
          </svg>
        );
      }

      case 'pressingTrap': {
        const v = String(value);
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <rect x={21} y={6} width={26} height={32} rx={2} fill="none" stroke={ink} strokeWidth={1.6} />
            {v === 'outside' && (
              <>
                <polygon points="22,7 28,7 25,37 22,37" fill={accentSoft} />
                <polygon points="46,7 40,7 43,37 46,37" fill={accentSoft} />
                <path d="M 32 16 L 26 14 M 36 16 L 42 14" stroke={accent} strokeWidth={2.3} strokeLinecap="round" />
              </>
            )}
            {v === 'inside' && (
              <>
                <rect x={29} y={7} width={10} height={30} fill={accentSoft} />
                <path d="M 24 15 L 31 17 M 44 15 L 37 17" stroke={accent} strokeWidth={2.3} strokeLinecap="round" />
              </>
            )}
            {v === 'balanced' && (
              <line x1={22} y1={22} x2={46} y2={22} stroke={muted} strokeWidth={1.5} strokeDasharray="3 3" />
            )}
          </svg>
        );
      }

      case 'preventShortGk': {
        const active = Boolean(value);
        const col = active ? accent : muted;
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <line x1={14} y1={10} x2={54} y2={10} stroke={ink} strokeWidth={1.8} />
            <rect x={25} y={10} width={18} height={9} fill="none" stroke={ink} strokeWidth={1.5} />
            <line x1={34} y1={14} x2={34} y2={28} stroke={ink} strokeWidth={2} strokeLinecap="round" />
            <polygon points="34,31 30.5,26 37.5,26" fill={ink} />
            {/* Pressing chevrons closing on short pass lanes */}
            <path d="M 18 28 L 22 23 L 26 26" fill="none" stroke={col} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 50 28 L 46 23 L 42 26" fill="none" stroke={col} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      }

      case 'defensiveLineBehaviour': {
        const v = String(value);
        const col = v === 'step-up' ? accent : v === 'drop-off' ? warm : muted;
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <rect x={12} y={8} width={44} height={28} rx={2} fill="none" stroke={ink} strokeWidth={1.6} />
            {[20, 29, 39, 48].map((x) => (
              <g key={x}>
                <circle cx={x} cy={22} r={2.4} fill={v === 'balanced' ? ink : col} />
                {v === 'step-up' && (
                  <path d={`M ${x} 18 L ${x} 12`} stroke={accent} strokeWidth={1.8} strokeLinecap="round" />
                )}
                {v === 'drop-off' && (
                  <path d={`M ${x} 26 L ${x} 32`} stroke={warm} strokeWidth={1.8} strokeLinecap="round" />
                )}
              </g>
            ))}
          </svg>
        );
      }

      default:
        return (
          <svg viewBox="0 0 68 44" className="w-[62px] h-[40px]" aria-hidden="true">
            <circle cx={34} cy={22} r={10} fill="none" stroke={muted} strokeWidth={2} />
          </svg>
        );
    }
  }
);

Fm26TiVisualIcon.displayName = 'Fm26TiVisualIcon';
