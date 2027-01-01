import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Grid3X3,
  Pause,
  Play,
  Route,
} from 'lucide-react';
import { getRoleDef } from '../data/fm26Roles';
import { resolveOpponentOiBadges } from '../data/modernPressing';
import { OPPONENT_FORMATIONS } from '../data/opponents';
import { computeArrowHead, normToSvg, PITCH } from '../engine/pitchCoords';
import {
  buildSimulationFrames,
  describeDynamicAttackShape,
  getAdjustedHomeIpPositions,
  getAdjustedHomeOopPositions,
  getFrameStartMsInScope,
  getLocalDurationMs,
  getPhaseFramesRange,
  getScopeRange,
  sampleSimulationAt,
  separateAwayFromHome,
  SIM_PHASES,
} from '../engine/simulator';
import { useSimulatorStore } from '../store/useSimulatorStore';
import type { Point } from '../types/fm26';
import { FreshPitchSvg } from './FreshPitchSvg';

export const SimulatorPitch: React.FC = () => {
  const tactic = useSimulatorStore((s) => s.tactic);
  const opponentId = useSimulatorStore((s) => s.opponentId);
  const opponentBlock = useSimulatorStore((s) => s.opponentBlock);
  const highPressScheme = useSimulatorStore((s) => s.highPressScheme);
  const boardMode = useSimulatorStore((s) => s.boardMode);
  const showZones = useSimulatorStore((s) => s.showZones);
  const showOpponent = useSimulatorStore((s) => s.showOpponent);
  const showTrails = useSimulatorStore((s) => s.showTrails);
  const showOiOverlay = useSimulatorStore((s) => s.showOiOverlay);
  const selectedSlotIndex = useSimulatorStore((s) => s.selectedSlotIndex);
  const isPlaying = useSimulatorStore((s) => s.isPlaying);
  const playbackSpeed = useSimulatorStore((s) => s.playbackSpeed);
  const simLoopMode = useSimulatorStore((s) => s.simLoopMode);
  const activeStudyPhase = useSimulatorStore((s) => s.activeStudyPhase);
  const seekPhaseRequest = useSimulatorStore((s) => s.seekPhaseRequest);
  const stepRequest = useSimulatorStore((s) => s.stepRequest);

  const setBoardMode = useSimulatorStore((s) => s.setBoardMode);
  const toggleZones = useSimulatorStore((s) => s.toggleZones);
  const toggleOpponent = useSimulatorStore((s) => s.toggleOpponent);
  const toggleTrails = useSimulatorStore((s) => s.toggleTrails);
  const setSelectedSlotIndex = useSimulatorStore((s) => s.setSelectedSlotIndex);
  const setEditingSlotIndex = useSimulatorStore((s) => s.setEditingSlotIndex);
  const togglePlaying = useSimulatorStore((s) => s.togglePlaying);
  const setPlaybackSpeed = useSimulatorStore((s) => s.setPlaybackSpeed);
  const setSimLoopMode = useSimulatorStore((s) => s.setSimLoopMode);
  const jumpToPhase = useSimulatorStore((s) => s.jumpToPhase);
  const stepFrame = useSimulatorStore((s) => s.stepFrame);

  const opponent = OPPONENT_FORMATIONS[opponentId];

  const frames = useMemo(
    () => buildSimulationFrames(tactic, opponentId, opponentBlock, highPressScheme),
    [tactic, opponentId, opponentBlock, highPressScheme]
  );
  const shapeInfo = useMemo(() => describeDynamicAttackShape(tactic), [tactic]);
  const scopeDurationMs = useMemo(
    () => getLocalDurationMs(frames, simLoopMode, activeStudyPhase),
    [frames, simLoopMode, activeStudyPhase]
  );

  const [elapsedMs, setElapsedMs] = useState(0);
  const elapsedRef = useRef(0);
  const lastTsRef = useRef<number | null>(null);

  // Reset to start of active chapter when switching opponent, block, pressing scheme, preset, or loop mode
  useEffect(() => {
    elapsedRef.current = 0;
    setElapsedMs(0);
  }, [opponentId, opponentBlock, highPressScheme, tactic.id, simLoopMode]);

  // Handle explicit chapter jumps across all 3 modes ('attack' | 'phase' | 'full')
  useEffect(() => {
    if (!seekPhaseRequest) return;
    if (simLoopMode === 'phase') {
      elapsedRef.current = 0;
      setElapsedMs(0);
    } else {
      const { startIdx } = getPhaseFramesRange(frames, seekPhaseRequest.phase);
      const start = getFrameStartMsInScope(frames, startIdx, simLoopMode, seekPhaseRequest.phase);
      elapsedRef.current = start;
      setElapsedMs(start);
    }
  }, [frames, seekPhaseRequest, simLoopMode]);

  // Handle crisp single-step prev/next frame navigation
  useEffect(() => {
    if (!stepRequest) return;
    const current = sampleSimulationAt(frames, elapsedRef.current, simLoopMode, activeStudyPhase);
    const { startIdx, endIdx } = getScopeRange(frames, simLoopMode, activeStudyPhase);

    const count = endIdx - startIdx + 1;
    const curLocal = current.frameIndex - startIdx;
    const nextLocal = ((curLocal + stepRequest.dir) % count + count) % count;
    const targetGlobalIdx = startIdx + nextLocal;

    // Land at ~78% of target frame so the transition has completed cleanly for inspection!
    const baseMs = getFrameStartMsInScope(frames, targetGlobalIdx, simLoopMode, activeStudyPhase);
    const settledMs = baseMs + Math.round(frames[targetGlobalIdx].durationMs * 0.78);
    elapsedRef.current = settledMs;
    setElapsedMs(settledMs);
  }, [stepRequest, frames, simLoopMode, activeStudyPhase]);

  useEffect(() => {
    if (boardMode !== 'simulate' || !isPlaying) {
      lastTsRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (ts: number) => {
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(64, ts - lastTsRef.current) * playbackSpeed;
      lastTsRef.current = ts;
      elapsedRef.current = (elapsedRef.current + dt) % scopeDurationMs;
      setElapsedMs(elapsedRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [boardMode, isPlaying, playbackSpeed, scopeDurationMs]);

  const simSample = useMemo(
    () => sampleSimulationAt(frames, elapsedMs, simLoopMode, activeStudyPhase),
    [frames, elapsedMs, simLoopMode, activeStudyPhase]
  );

  const ipPositions = useMemo(() => getAdjustedHomeIpPositions(tactic), [tactic]);
  const oopPositions = useMemo(() => getAdjustedHomeOopPositions(tactic), [tactic]);

  const isDisplayingOop =
    boardMode === 'oop' || (boardMode === 'simulate' && simSample.isOopPhase);

  const displayHomeNorm: Point[] =
    boardMode === 'simulate'
      ? simSample.homePos
      : boardMode === 'oop'
        ? oopPositions
        : ipPositions;

  const displayAwayNorm: Point[] = useMemo(() => {
    if (boardMode === 'simulate') return simSample.awayPos;
    const rawAway =
      boardMode === 'oop'
        ? opponent.players.map((p) => ({ x: p.basePos.x, y: Math.max(0.28, p.basePos.y - 0.16) }))
        : opponentBlock === 'high'
          ? opponent.players.map((p) => p.pressPos)
          : opponentBlock === 'low'
            ? opponent.players.map((p) => p.defendPos)
            : opponent.players.map((p) => p.basePos);
    return separateAwayFromHome(rawAway, displayHomeNorm);
  }, [boardMode, simSample.awayPos, opponent.players, opponentBlock, displayHomeNorm]);

  const displayBallSvg = normToSvg(
    boardMode === 'simulate'
      ? simSample.ball
      : boardMode === 'oop'
        ? { x: 0.50, y: 0.54 }
        : { x: 0.50, y: 0.45 }
  );

  const oopDefLineY = useMemo(() => {
    const cbAvg = (oopPositions[1].y + oopPositions[2].y + oopPositions[3].y) / 3;
    return normToSvg({ x: 0.5, y: cbAvg }).y;
  }, [oopPositions]);

  const oopEngageLineY = useMemo(() => {
    const frontMax = Math.max(oopPositions[8].y, oopPositions[10].y);
    return normToSvg({ x: 0.5, y: frontMax }).y;
  }, [oopPositions]);

  const boxHighlightPoints = useMemo(() => {
    let indices: number[] | null = null;
    if (boardMode === 'simulate' && simSample.frame.highlightBoxIndices) {
      indices = simSample.frame.highlightBoxIndices;
    } else if (boardMode === 'ip') {
      indices = [4, 5, 8, 7];
    }
    if (!indices) return null;
    const pts = indices.map((i) => normToSvg(displayHomeNorm[i]));
    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
    const cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
    pts.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
    return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  }, [boardMode, displayHomeNorm, simSample.frame.highlightBoxIndices]);

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const ratio = Number(e.target.value);
    const nextMs = ratio * scopeDurationMs;
    elapsedRef.current = nextMs;
    setElapsedMs(nextMs);
  };

  return (
    <section className="stage-backdrop relative flex flex-col h-full min-h-0 flex-1 items-center justify-between px-3 py-2 overflow-hidden">
      {/* Compact Live Tactical Shape & Step Explanation Header Above Pitch */}
      <div className="glass-dock rounded-xl px-3 py-1.5 mb-1.5 w-full max-w-[860px] shrink-0 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`px-2 py-0.5 rounded-md text-[10.5px] font-extrabold whitespace-nowrap shrink-0 ${
              isDisplayingOop
                ? 'bg-[#1d4ed8] text-white'
                : 'bg-[#047857] text-white'
            }`}
          >
            {boardMode === 'simulate'
              ? simSample.frame.liveShapeBadge
              : boardMode === 'ip'
                ? `基础站位 ${tactic.ipFormationName} · 推进态 ${shapeInfo.attackShape}`
                : boardMode === 'oop'
                  ? `无球站位 · ${tactic.oopFormationName}`
                  : `双阶段透视 · ${tactic.ipFormationName} ↔ ${tactic.oopFormationName.split(' ')[0]}`}
          </span>
          <p
            title={boardMode === 'simulate' ? simSample.frame.commentary : undefined}
            className="text-[11.5px] font-bold text-[#14243e] truncate"
          >
            {boardMode === 'simulate'
              ? simSample.frame.commentary
              : boardMode === 'morph'
                ? `象牙白实心 = 持球 ${tactic.ipFormationName} · 深色虚线 = 无球 ${tactic.oopFormationName}`
                : `点击球场上任意棋子，即可自定义 FM26 持球/无球角色与个人指令`}
          </p>
        </div>

        <span className="hidden xl:inline-flex text-[10.5px] font-extrabold text-[#14243e] bg-[#e5e1d8] border border-[#cfc9be] px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
          {boardMode === 'simulate' ? simSample.frame.restDefenceNote : shapeInfo.restDefence}
        </span>
      </div>

      {/* Main Oversized Vivid Fresh-Green Vertical Pitch */}
      <div className="relative flex-1 min-h-0 w-full flex items-center justify-center">
        {/* Compact vertical overlay toggle buttons tucked cleanly at top-right */}
        <div className="glass-dock absolute top-1 right-1 z-20 rounded-xl p-1 flex flex-col gap-1">
          <button
            type="button"
            aria-pressed={showZones}
            onClick={toggleZones}
            title="5 通道肋部与五条线标尺"
            aria-label="切换 5 通道与五条线标尺"
            className={`p-2 rounded-lg cursor-pointer transition-colors ${
              showZones ? 'bg-[#d1fae5] text-[#047857]' : 'text-[#526074] hover:text-[#14243e] hover:bg-[#e5e1d8]'
            }`}
          >
            <Grid3X3 className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-pressed={showTrails}
            onClick={toggleTrails}
            title="传跑箭头与战术区域高亮"
            aria-label="切换传跑箭头与战术区域高亮"
            className={`p-2 rounded-lg cursor-pointer transition-colors ${
              showTrails ? 'bg-[#d1fae5] text-[#047857]' : 'text-[#526074] hover:text-[#14243e] hover:bg-[#e5e1d8]'
            }`}
          >
            <Route className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-pressed={showOpponent}
            onClick={toggleOpponent}
            title="显示/隐藏对手"
            aria-label="切换对手阵型显示"
            className={`p-2 rounded-lg cursor-pointer transition-colors ${
              showOpponent ? 'bg-[#1e293b] text-[#faf8f4]' : 'text-[#526074] hover:text-[#14243e] hover:bg-[#e5e1d8]'
            }`}
          >
            {showOpponent ? (
              <Eye className="w-4 h-4" aria-hidden="true" />
            ) : (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Pitch Container — crisp architectural warm-stone border frame */}
        <div
          className="relative h-full max-w-full rounded-2xl overflow-hidden shadow-[0_20px_48px_rgba(20,36,62,0.22),0_4px_12px_rgba(20,36,62,0.10)] ring-[3px] ring-[#c4bfb3]"
          style={{
            aspectRatio: `${PITCH.WIDTH} / ${PITCH.HEIGHT}`,
            backgroundColor: '#259B43',
          }}
        >
          <svg
            viewBox={`0 0 ${PITCH.WIDTH} ${PITCH.HEIGHT}`}
            className="w-full h-full block select-none"
            role="img"
            aria-label="FM26 普雷斯顿 3-4-2-1 竖版 2D 战术模拟球场"
          >
            <defs>
              <filter id="disc-shadow" x="-35%" y="-35%" width="170%" height="170%">
                <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#072811" floodOpacity="0.42" />
              </filter>

              <filter id="arrow-shadow" x="-25%" y="-25%" width="150%" height="150%">
                <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#06220e" floodOpacity="0.42" />
              </filter>

              <radialGradient id="sunlit-glow" cx="50%" cy="44%" r="65%">
                <stop offset="0%" stopColor="#FFFEE8" stopOpacity="0.12" />
                <stop offset="68%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="100%" stopColor="#0E5A23" stopOpacity="0.14" />
              </radialGradient>

              <pattern id="fresh-goal-net" width="8" height="8" patternUnits="userSpaceOnUse">
                <path
                  d="M 8 0 L 0 0 0 8"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.55)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            {/* Layer 1: Fresh Sunlit Green Pitch */}
            <FreshPitchSvg showZones={showZones} />

            {/* Layer 2: OOP Defensive Line & Engagement Line Guides */}
            {boardMode === 'oop' && (
              <g className="pointer-events-none">
                <line
                  x1={PITCH.FIELD_LEFT}
                  y1={oopDefLineY}
                  x2={PITCH.FIELD_RIGHT}
                  y2={oopDefLineY}
                  stroke="#0F2557"
                  strokeOpacity={0.85}
                  strokeWidth={2.8}
                  strokeDasharray="11 7"
                />
                <rect
                  x={PITCH.FIELD_LEFT + 6}
                  y={oopDefLineY - 26}
                  width={104}
                  height={22}
                  rx={7}
                  fill="rgba(15, 23, 42, 0.9)"
                />
                <text
                  x={PITCH.FIELD_LEFT + 58}
                  y={oopDefLineY - 14.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#93C5FD"
                  fontSize={12.5}
                  fontWeight={700}
                >
                  防线高度线
                </text>

                <line
                  x1={PITCH.FIELD_LEFT}
                  y1={oopEngageLineY}
                  x2={PITCH.FIELD_RIGHT}
                  y2={oopEngageLineY}
                  stroke="#FDE047"
                  strokeOpacity={0.92}
                  strokeWidth={2.8}
                  strokeDasharray="11 7"
                />
                <rect
                  x={PITCH.FIELD_RIGHT - 110}
                  y={oopEngageLineY - 26}
                  width={104}
                  height={22}
                  rx={7}
                  fill="rgba(15, 23, 42, 0.9)"
                />
                <text
                  x={PITCH.FIELD_RIGHT - 58}
                  y={oopEngageLineY - 14.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#FDE047"
                  fontSize={12.5}
                  fontWeight={700}
                >
                  逼抢启动线
                </text>
              </g>
            )}

            {/* Layer 3: Tactical Zone Highlight Polygon */}
            {showTrails && boxHighlightPoints && (
              <polygon
                points={boxHighlightPoints}
                fill="rgba(254, 240, 138, 0.19)"
                stroke="rgba(254, 240, 138, 0.85)"
                strokeWidth={2.4}
                strokeDasharray="8 6"
                className="pointer-events-none"
              />
            )}

            {/* Layer 4: IP <-> OOP Morph Ghost Tokens & Transition Arrows */}
            {boardMode === 'morph' && (
              <g>
                {tactic.slots.map((slot, i) => {
                  const pIp = normToSvg(ipPositions[i]);
                  const pOop = normToSvg(oopPositions[i]);
                  const distPx = Math.hypot(pOop.x - pIp.x, pOop.y - pIp.y);
                  const isFocus = selectedSlotIndex === i;

                  return (
                    <g key={`morph-${slot.id}`} opacity={selectedSlotIndex !== null && !isFocus ? 0.3 : 1}>
                      {distPx > 16 && (() => {
                        const head = computeArrowHead(pIp.x, pIp.y, pOop.x, pOop.y, 13);
                        return (
                          <>
                            <line
                              x1={pIp.x}
                              y1={pIp.y}
                              x2={head.shaftEndX}
                              y2={head.shaftEndY}
                              stroke={isFocus ? '#FDE047' : '#0F172A'}
                              strokeWidth={isFocus ? 3.8 : 2.8}
                              strokeDasharray="7 5"
                              strokeLinecap="round"
                            />
                            <polygon
                              points={head.polygon}
                              fill={isFocus ? '#FDE047' : '#0F172A'}
                            />
                          </>
                        );
                      })()}

                      <g transform={`translate(${pOop.x}, ${pOop.y})`} className="pointer-events-none">
                        <circle
                          r={19.5}
                          fill="rgba(15, 23, 42, 0.78)"
                          stroke="#FDE047"
                          strokeWidth={2.2}
                          strokeDasharray="5 3"
                        />
                        <text
                          y={0.8}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#FEF08A"
                          fontSize={slot.oopRole.length >= 4 ? 10.5 : 12.5}
                          fontWeight={800}
                          className="font-display"
                        >
                          {slot.oopRole}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </g>
            )}

            {/* Layer 5: Modern Pressing Overlays (Cover Shadows, Space Zones, Jump Vectors) + Dynamic Pass & Run Arrows */}
            {boardMode === 'simulate' && showTrails && (
              <g className="pointer-events-none">
                {/* 5A: Cover Shadow Cones (Red = Opponent Pressing Shadow | Sky-Blue = Our Pressing Shadow) */}
                {simSample.frame.coverShadows?.map((cs, idx) => {
                  const p0 = normToSvg(cs.from);
                  const pT = normToSvg(cs.toward);
                  const angle = Math.atan2(pT.y - p0.y, pT.x - p0.x);
                  const lenPx = (cs.length ?? 0.20) * PITCH.FIELD_H;
                  const halfRad = ((cs.halfAngleDeg ?? 18) * Math.PI) / 180;
                  const x1 = p0.x + Math.cos(angle - halfRad) * lenPx;
                  const y1 = p0.y + Math.sin(angle - halfRad) * lenPx;
                  const x2 = p0.x + Math.cos(angle + halfRad) * lenPx;
                  const y2 = p0.y + Math.sin(angle + halfRad) * lenPx;
                  const isHomeShadow = cs.tone === 'home';
                  const isVerticalDown = isHomeShadow && Math.abs(pT.x - p0.x) < 42;
                  const lx = isHomeShadow
                    ? p0.x + Math.cos(angle) * (lenPx * 0.42) + (isVerticalDown ? -48 : 10)
                    : p0.x + Math.cos(angle) * (lenPx * 0.56);
                  const ly = isHomeShadow
                    ? p0.y + Math.sin(angle) * (lenPx * 0.42) + (isVerticalDown ? 6 : -14)
                    : p0.y + Math.sin(angle) * (lenPx * 0.56) + 22;
                  const lw = cs.label ? Math.max(66, cs.label.length * 11.5 + 14) : 0;

                  return (
                    <g key={`shadow-${idx}`}>
                      <path
                        d={`M ${p0.x} ${p0.y} L ${x1} ${y1} Q ${(x1 + x2) / 2 + Math.cos(angle) * 14} ${(y1 + y2) / 2 + Math.sin(angle) * 14} ${x2} ${y2} Z`}
                        fill={isHomeShadow ? 'rgba(2, 132, 199, 0.28)' : 'rgba(220, 38, 38, 0.25)'}
                        stroke={isHomeShadow ? 'rgba(186, 230, 253, 0.90)' : 'rgba(252, 165, 165, 0.85)'}
                        strokeWidth={1.8}
                        strokeDasharray="5 4"
                      />
                      {cs.label && (
                        <g transform={`translate(${lx}, ${ly})`}>
                          <rect
                            x={-lw / 2}
                            y={-10}
                            width={lw}
                            height={20}
                            rx={10}
                            fill={isHomeShadow ? 'rgba(12, 74, 110, 0.92)' : 'rgba(127, 29, 29, 0.90)'}
                            stroke={isHomeShadow ? 'rgba(186, 230, 253, 0.65)' : 'rgba(254, 202, 202, 0.55)'}
                            strokeWidth={1}
                          />
                          <text
                            y={0.6}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={isHomeShadow ? '#E0F2FE' : '#FEF2F2'}
                            fontSize={11}
                            fontWeight={700}
                          >
                            {cs.label}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* 5B: Target Vacuum & Exploit Space Zones */}
                {simSample.frame.spaceZones?.map((sz, idx) => {
                  const c = normToSvg(sz.center);
                  const rx = sz.rx * PITCH.FIELD_W;
                  const ry = sz.ry * PITCH.FIELD_H;
                  const isAmber = sz.tone === 'amber';
                  const isSky = sz.tone === 'sky';
                  const lw = Math.max(76, sz.label.length * 11.5 + 16);
                  const labelY =
                    sz.labelPos === 'top'
                      ? -ry - 11
                      : sz.labelPos === 'bottom'
                        ? ry + 11
                        : 0;
                  return (
                    <g key={`zone-${idx}`} transform={`translate(${c.x}, ${c.y})`}>
                      <ellipse
                        rx={rx}
                        ry={ry}
                        fill={
                          isAmber
                            ? 'rgba(250, 204, 21, 0.22)'
                            : isSky
                              ? 'rgba(56, 189, 248, 0.21)'
                              : 'rgba(52, 211, 153, 0.22)'
                        }
                        stroke={isAmber ? '#FDE047' : isSky ? '#7DD3FC' : '#6EE7B7'}
                        strokeWidth={2.2}
                        strokeDasharray="7 5"
                      />
                      <g transform={`translate(0, ${labelY})`}>
                        <rect
                          x={-lw / 2}
                          y={-11}
                          width={lw}
                          height={22}
                          rx={11}
                          fill="rgba(15, 23, 42, 0.90)"
                          stroke={
                            isAmber
                              ? 'rgba(253, 224, 71, 0.65)'
                              : isSky
                                ? 'rgba(125, 211, 252, 0.72)'
                                : 'rgba(110, 231, 183, 0.65)'
                          }
                          strokeWidth={1.1}
                        />
                        <text
                          y={0.6}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={isAmber ? '#FEF08A' : isSky ? '#BAE6FD' : '#A7F3D0'}
                          fontSize={11.5}
                          fontWeight={700}
                        >
                          {sz.label}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* 5C: Jump-Press / Lateral-Slide Vectors (Red = Opponent | Sky-Blue = Our Press) */}
                {simSample.frame.pressVectors?.map((pv, idx) => {
                  const a = normToSvg(pv.from);
                  const b = normToSvg(pv.to);
                  if (Math.hypot(b.x - a.x, b.y - a.y) < 12) return null;
                  const isHomePv = pv.tone === 'home';
                  const head = computeArrowHead(a.x, a.y, b.x, b.y, 14);
                  const mx = (a.x + b.x) / 2;
                  const my = (a.y + b.y) / 2;
                  return (
                    <g key={`pv-${idx}`} filter="url(#arrow-shadow)">
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={head.shaftEndX}
                        y2={head.shaftEndY}
                        stroke={isHomePv ? '#7DD3FC' : '#FCA5A5'}
                        strokeWidth={3.2}
                        strokeDasharray="6 5"
                        strokeLinecap="round"
                      />
                      <polygon points={head.polygon} fill={isHomePv ? '#38BDF8' : '#F87171'} />
                      {pv.label && (
                        <g transform={`translate(${mx}, ${my})`}>
                          <rect
                            x={-34}
                            y={-9.5}
                            width={68}
                            height={19}
                            rx={9.5}
                            fill={isHomePv ? 'rgba(12, 74, 110, 0.92)' : 'rgba(153, 27, 27, 0.9)'}
                          />
                          <text
                            y={0.6}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={isHomePv ? '#E0F2FE' : '#FEE2E2'}
                            fontSize={10.5}
                            fontWeight={700}
                          >
                            {pv.label}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* 5D: Home Off-Ball Run Arrows */}
                {simSample.frame.runArrows?.map((ra, idx) => {
                  const a = normToSvg(ra.from);
                  const b = normToSvg(ra.to);
                  if (Math.hypot(b.x - a.x, b.y - a.y) < 12) return null;
                  const head = computeArrowHead(a.x, a.y, b.x, b.y, 14);
                  return (
                    <g key={`run-${idx}`} filter="url(#arrow-shadow)">
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={head.shaftEndX}
                        y2={head.shaftEndY}
                        stroke="#F4F7F4"
                        strokeOpacity={0.92}
                        strokeWidth={3.4}
                        strokeDasharray="8 6"
                        strokeLinecap="round"
                      />
                      <polygon points={head.polygon} fill="#F4F7F4" />
                    </g>
                  );
                })}

                {/* 5E: Primary Pass Arrow (with optional ① step badge for Third-Man!) */}
                {simSample.frame.passArrow && (() => {
                  const pa = simSample.frame.passArrow;
                  const a = normToSvg(pa.from);
                  const b = normToSvg(pa.to);
                  if (Math.hypot(b.x - a.x, b.y - a.y) < 12) return null;
                  const strokeCol = simSample.frame.isShot
                    ? '#FB923C'
                    : simSample.frame.isOopPhase
                      ? '#FCA5A5'
                      : '#FDE047';

                  const mx = (a.x + b.x) / 2;
                  const my = pa.curved ? (a.y + b.y) / 2 - 48 : (a.y + b.y) / 2;

                  if (pa.curved) {
                    const head = computeArrowHead(mx, my, b.x, b.y, 16);
                    return (
                      <g filter="url(#arrow-shadow)">
                        <path
                          d={`M ${a.x} ${a.y} Q ${mx} ${my} ${head.shaftEndX} ${head.shaftEndY}`}
                          fill="none"
                          stroke={strokeCol}
                          strokeWidth={4.6}
                          strokeLinecap="round"
                        />
                        <polygon points={head.polygon} fill={strokeCol} />
                        {pa.stepBadge && (
                          <g transform={`translate(${mx}, ${my + 16})`}>
                            <circle r={12} fill="#142029" stroke={strokeCol} strokeWidth={2} />
                            <text y={0.8} textAnchor="middle" dominantBaseline="central" fill="#FEF08A" fontSize={13} fontWeight={800}>
                              {pa.stepBadge}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  }

                  const head = computeArrowHead(a.x, a.y, b.x, b.y, 16);
                  return (
                    <g filter="url(#arrow-shadow)">
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={head.shaftEndX}
                        y2={head.shaftEndY}
                        stroke={strokeCol}
                        strokeWidth={simSample.frame.isShot ? 5.2 : 4.4}
                        strokeDasharray={pa.dashed ? '9 6' : undefined}
                        strokeLinecap="round"
                      />
                      <polygon points={head.polygon} fill={strokeCol} />
                      {pa.stepBadge && (
                        <g transform={`translate(${mx}, ${my})`}>
                          <circle r={12} fill="#142029" stroke={strokeCol} strokeWidth={2} />
                          <text y={0.8} textAnchor="middle" dominantBaseline="central" fill="#FEF08A" fontSize={13} fontWeight={800}>
                            {pa.stepBadge}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })()}

                {/* 5F: Secondary Third-Man Pass Arrows (② bounce / switch!) */}
                {simSample.frame.secondaryArrows?.map((sa, idx) => {
                  const a = normToSvg(sa.from);
                  const b = normToSvg(sa.to);
                  if (Math.hypot(b.x - a.x, b.y - a.y) < 12) return null;
                  const mx = (a.x + b.x) / 2;
                  const my = sa.curved ? (a.y + b.y) / 2 - 52 : (a.y + b.y) / 2;
                  const strokeCol = '#6EE7B7';

                  if (sa.curved) {
                    const head = computeArrowHead(mx, my, b.x, b.y, 16);
                    return (
                      <g key={`sec-${idx}`} filter="url(#arrow-shadow)">
                        <path
                          d={`M ${a.x} ${a.y} Q ${mx} ${my} ${head.shaftEndX} ${head.shaftEndY}`}
                          fill="none"
                          stroke={strokeCol}
                          strokeWidth={4.4}
                          strokeLinecap="round"
                        />
                        <polygon points={head.polygon} fill={strokeCol} />
                        {sa.stepBadge && (
                          <g transform={`translate(${mx}, ${my + 18})`}>
                            <circle r={12} fill="#064E3B" stroke={strokeCol} strokeWidth={2} />
                            <text y={0.8} textAnchor="middle" dominantBaseline="central" fill="#ECFDF5" fontSize={13} fontWeight={800}>
                              {sa.stepBadge}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  }

                  const head = computeArrowHead(a.x, a.y, b.x, b.y, 16);
                  return (
                    <g key={`sec-${idx}`} filter="url(#arrow-shadow)">
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={head.shaftEndX}
                        y2={head.shaftEndY}
                        stroke={strokeCol}
                        strokeWidth={4.4}
                        strokeDasharray={sa.dashed ? '8 5' : undefined}
                        strokeLinecap="round"
                      />
                      <polygon points={head.polygon} fill={strokeCol} />
                      {sa.stepBadge && (
                        <g transform={`translate(${mx}, ${my})`}>
                          <circle r={12} fill="#064E3B" stroke={strokeCol} strokeWidth={2} />
                          <text y={0.8} textAnchor="middle" dominantBaseline="central" fill="#ECFDF5" fontSize={13} fontWeight={800}>
                            {sa.stepBadge}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {simSample.frame.pressTarget && (() => {
                  const pt = normToSvg(simSample.frame.pressTarget);
                  return (
                    <g transform={`translate(${pt.x}, ${pt.y})`}>
                      <circle r={54} fill="rgba(239, 68, 68, 0.16)" stroke="#FCA5A5" strokeWidth={2.5} strokeDasharray="7 5" />
                      <circle r={34} fill="none" stroke="#EF4444" strokeWidth={2.8} />
                    </g>
                  );
                })()}
              </g>
            )}

            {/* Layer 6: Opponent Tokens */}
            {showOpponent && (
              <g className="pointer-events-none">
                {opponent.players.map((op, i) => {
                  const pos = normToSvg(displayAwayNorm[i]);
                  const isGk = i === 0;
                  const roleLen = op.role.length;
                  const awayFontSize = roleLen >= 4 ? 12.0 : roleLen === 3 ? 14.0 : 15.2;
                  return (
                    <g
                      key={op.id}
                      transform={`translate(${pos.x}, ${pos.y})`}
                      opacity={boardMode === 'morph' ? 0.42 : 1}
                    >
                      <circle
                        r={21.5}
                        fill={isGk ? '#334155' : '#9E1C28'}
                        stroke={isGk ? '#0F172A' : '#3B0810'}
                        strokeWidth={2.8}
                        filter="url(#disc-shadow)"
                      />
                      <circle
                        r={18}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeOpacity={0.14}
                        strokeWidth={1.0}
                      />
                      <text
                        y={0.6}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#FFFFFF"
                        fontSize={awayFontSize}
                        fontWeight={700}
                        letterSpacing={roleLen >= 4 ? '0.01em' : '0.04em'}
                        className="font-display"
                        style={{ textRendering: 'geometricPrecision' }}
                      >
                        {op.role}
                      </text>
                      {showOiOverlay &&
                        isDisplayingOop &&
                        (() => {
                          const badges =
                            boardMode === 'simulate'
                              ? simSample.frame.oiBadges
                              : resolveOpponentOiBadges(opponentId);
                          const hit = badges?.find((b) => b.awayIdx === i);
                          if (!hit) return null;
                          const bw = Math.max(46, hit.text.length * 10.2 + 12);
                          return (
                            <g transform="translate(0, -31)">
                              <rect
                                x={-bw / 2}
                                y={-9}
                                width={bw}
                                height={18}
                                rx={9}
                                fill="rgba(12, 74, 110, 0.94)"
                                stroke="#7DD3FC"
                                strokeWidth={1.1}
                              />
                              <text
                                y={0.5}
                                textAnchor="middle"
                                dominantBaseline="central"
                                fill="#E0F2FE"
                                fontSize={10}
                                fontWeight={700}
                              >
                                {hit.text}
                              </text>
                            </g>
                          );
                        })()}
                    </g>
                  );
                })}
              </g>
            )}

            {/* Layer 7: Preston North End Tokens (Soft Warm-Ivory Discs, Zero Overlap!) */}
            <g>
              {tactic.slots.map((slot, i) => {
                const pos = normToSvg(displayHomeNorm[i]);
                const roleCode = isDisplayingOop ? slot.oopRole : slot.ipRole;
                const roleDef = getRoleDef(roleCode, isDisplayingOop ? 'oop' : 'ip');
                const isGk = slot.ipPosGroup === 'GK';
                const isSelected = selectedSlotIndex === i;

                const discFill = isGk
                  ? '#F4C430'
                  : isDisplayingOop
                    ? '#14212E'
                    : '#F2F5F0';
                const discStroke = isGk
                  ? '#15231C'
                  : isDisplayingOop
                    ? '#60A5FA'
                    : '#15231C';
                const discText = isGk
                  ? '#15231C'
                  : isDisplayingOop
                    ? '#F1F5F9'
                    : '#15231C';

                const tagText = roleDef?.shortZh ?? roleDef?.nameZh ?? slot.slotLabel;

                return (
                  <g
                    key={slot.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onClick={() => {
                      setSelectedSlotIndex(i);
                      setEditingSlotIndex(i, isDisplayingOop ? 'oop' : 'ip');
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`${slot.slotLabel} ${isDisplayingOop ? '无球角色' : '有球角色'} ${roleCode} ${tagText}，点击修改角色`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedSlotIndex(i);
                        setEditingSlotIndex(i, isDisplayingOop ? 'oop' : 'ip');
                      }
                    }}
                    className="cursor-pointer outline-none"
                  >
                    <title>{`${slot.slotLabel} · ${roleCode}（${tagText}）`}</title>
                    {isSelected && (
                      <circle
                        r={27.5}
                        fill="rgba(250, 204, 21, 0.28)"
                        stroke="#FDE047"
                        strokeWidth={3}
                      />
                    )}

                    <circle
                      r={21.5}
                      fill={discFill}
                      stroke={discStroke}
                      strokeWidth={3}
                      filter="url(#disc-shadow)"
                    />
                    <circle
                      r={17.5}
                      fill="none"
                      stroke={discText}
                      strokeOpacity={0.14}
                      strokeWidth={1.1}
                    />

                    <text
                      y={0.8}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={discText}
                      fontSize={roleCode.length >= 4 ? 12.2 : 14.8}
                      fontWeight={800}
                      className="font-display"
                    >
                      {roleCode}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Layer 8: Match Ball (compact proportional size) */}
            <g transform={`translate(${displayBallSvg.x}, ${displayBallSvg.y})`} className="pointer-events-none">
              {boardMode === 'simulate' && simSample.frame.isShot && (
                <circle r={22} fill="rgba(251, 146, 60, 0.35)" stroke="#FDE047" strokeWidth={2.6} />
              )}
              <circle
                r={10.5}
                fill="#F4F6F2"
                stroke="#15231C"
                strokeWidth={1.8}
                filter="url(#disc-shadow)"
              />
              <polygon points="0,-4.2 4,-1.3 2.5,3.5 -2.5,3.5 -4,-1.3" fill="#15231C" />
              <g stroke="#15231C" strokeWidth={1.1}>
                <line x1={0} y1={-4.2} x2={0} y2={-9.8} />
                <line x1={4} y1={-1.3} x2={9.4} y2={-3} />
                <line x1={2.5} y1={3.5} x2={5.9} y2={7.9} />
                <line x1={-2.5} y1={3.5} x2={-5.9} y2={7.9} />
                <line x1={-4} y1={-1.3} x2={-9.4} y2={-3} />
              </g>
            </g>
          </svg>
        </div>
      </div>

      {/* Upgraded 3-Mode Transport & Phase Study Bar (完整推进 | 分步精研 | 攻防闭环) */}
      <div className="glass-dock rounded-2xl px-2.5 py-1.5 mt-1.5 w-full max-w-[900px] shrink-0 flex flex-col gap-1.5">
        {/* Row 1: Transport + 3-Mode Animation Switcher + 5 Chapter Buttons + Speed */}
        <div className="flex items-center gap-1 flex-wrap xl:flex-nowrap">
          {/* Prev / Play-Pause / Next Step Transport */}
          <div className="flex items-center gap-0.5 bg-[#e2dfd7] p-0.5 rounded-lg shrink-0 border border-[#cfc9be]">
            <button
              type="button"
              onClick={() => stepFrame(-1)}
              title="上一步（单帧剖析 · 快捷键 ←）"
              aria-label="上一步单帧剖析"
              className="w-6 h-6 rounded-md hover:bg-[#f7f5f0] text-[#14243e] flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={togglePlaying}
              aria-label={isPlaying && boardMode === 'simulate' ? '暂停 2D 演练' : '播放 2D 演练'}
              className="w-7 h-6 rounded-md bg-[#047857] hover:bg-[#065f46] text-white flex items-center justify-center shadow-xs cursor-pointer transition-all"
            >
              {isPlaying && boardMode === 'simulate' ? (
                <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              ) : (
                <Play className="w-3.5 h-3.5 ml-0.5 fill-current" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => stepFrame(1)}
              title="下一步（单帧剖析 · 快捷键 →）"
              aria-label="下一步单帧剖析"
              className="w-6 h-6 rounded-md hover:bg-[#f7f5f0] text-[#14243e] flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* 3-Mode Animation Switcher (分步精研 FIRST, 完整推进 SECOND) */}
          <div
            role="group"
            aria-label="2D 动画播放模式"
            className="flex items-center gap-0.5 bg-[#e2dfd7] p-0.5 rounded-lg shrink-0 border border-[#cfc9be]"
          >
            <button
              type="button"
              aria-pressed={simLoopMode === 'phase'}
              onClick={() => setSimLoopMode('phase')}
              title="锁定当前阶段逐步精研（默认暂停，支持左右箭头逐帧步进）"
              className={`px-1.5 py-1 rounded-md text-[10.5px] font-extrabold whitespace-nowrap cursor-pointer transition-all ${
                simLoopMode === 'phase'
                  ? 'bg-[#047857] text-white shadow-xs'
                  : 'text-[#425269] hover:text-[#14243e]'
              }`}
            >
              分步精研
            </button>
            <button
              type="button"
              aria-pressed={simLoopMode === 'attack'}
              onClick={() => setSimLoopMode('attack')}
              title="从门将出球到破门一气呵成连贯播放（完整进攻）"
              className={`px-1.5 py-1 rounded-md text-[10.5px] font-extrabold whitespace-nowrap cursor-pointer transition-all ${
                simLoopMode === 'attack'
                  ? 'bg-[#14243e] text-white shadow-xs'
                  : 'text-[#425269] hover:text-[#14243e]'
              }`}
            >
              完整推进
            </button>
            <button
              type="button"
              aria-pressed={simLoopMode === 'full'}
              onClick={() => setSimLoopMode('full')}
              title="连贯播放完整进攻 + 丢球转换落位闭环"
              className={`px-1.5 py-1 rounded-md text-[10.5px] font-extrabold whitespace-nowrap cursor-pointer transition-all ${
                simLoopMode === 'full'
                  ? 'bg-[#1d4ed8] text-white shadow-xs'
                  : 'text-[#425269] hover:text-[#14243e]'
              }`}
            >
              攻防闭环
            </button>
          </div>

          {/* 5 Chapter Jump Buttons (Zero Clipping!) */}
          <div className="flex items-center gap-0.5 flex-1 min-w-0 justify-center">
            {SIM_PHASES.map((ph) => {
              const active =
                boardMode === 'simulate' &&
                (simLoopMode === 'phase'
                  ? activeStudyPhase === ph.id
                  : simSample.frame.phase === ph.id);
              return (
                <button
                  key={ph.id}
                  type="button"
                  title={ph.topic}
                  onClick={() => jumpToPhase(ph.id)}
                  className={`px-1.5 py-1 rounded-lg text-[10.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? ph.id === 'oop-transition' || ph.id === 'our-high-press'
                        ? 'bg-[#1d4ed8] text-white shadow-xs'
                        : 'bg-[#047857] text-white shadow-xs'
                      : 'text-[#425269] hover:text-[#14243e] hover:bg-[#e2dfd7]'
                  }`}
                >
                  {ph.short}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              setPlaybackSpeed(playbackSpeed === 0.5 ? 1 : playbackSpeed === 1 ? 1.5 : 0.5)
            }
            title="切换 2D 动画播放倍速"
            className="font-display px-2 py-1 rounded-lg bg-[#e2dfd7] hover:bg-[#d5d0c5] text-[#14243e] text-xs font-extrabold cursor-pointer shrink-0 border border-[#cfc9be]"
          >
            {playbackSpeed}x
          </button>
        </div>

        {/* Row 2: Scrubber + Sub-Hint + Exact Step Indicator */}
        <div className="flex items-center gap-2.5">
          <input
            type="range"
            min={0}
            max={0.999}
            step={0.002}
            value={boardMode === 'simulate' ? simSample.progress01 : 0}
            onChange={(e) => {
              if (boardMode !== 'simulate') setBoardMode('simulate');
              handleScrub(e);
            }}
            aria-label="2D 战术动画进度条"
            className="fm-range flex-1"
          />
          <span className="hidden md:inline text-[11px] font-semibold text-[#475870] truncate max-w-[400px]">
            {boardMode === 'simulate' ? simSample.frame.subHint : ''}
          </span>
          <span className="font-display text-[11.5px] text-[#14243e] font-extrabold shrink-0 bg-[#e5e1d8] px-2 py-0.5 rounded-md">
            {boardMode === 'simulate'
              ? (() => {
                  const sc = getScopeRange(frames, simLoopMode, activeStudyPhase);
                  const totalInScope = sc.endIdx - sc.startIdx + 1;
                  const localPos = simSample.frameIndex - sc.startIdx + 1;
                  return simLoopMode === 'phase'
                    ? `第 ${simSample.frame.stepInPhase}/${simSample.frame.phaseTotalSteps} 步`
                    : simLoopMode === 'attack'
                      ? `推进 ${localPos}/${totalInScope}`
                      : `闭环 ${localPos}/${totalInScope}`;
                })()
              : 'STATIC'}
          </span>
        </div>
      </div>
    </section>
  );
};
