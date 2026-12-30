import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Grid3X3,
  Pause,
  Play,
  Repeat,
  Route,
} from 'lucide-react';
import { getRoleDef } from '../data/fm26Roles';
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
  sampleSimulationAt,
  SIM_PHASES,
} from '../engine/simulator';
import { useSimulatorStore } from '../store/useSimulatorStore';
import type { Point } from '../types/fm26';
import { FreshPitchSvg } from './FreshPitchSvg';

export const SimulatorPitch: React.FC = () => {
  const tactic = useSimulatorStore((s) => s.tactic);
  const opponentId = useSimulatorStore((s) => s.opponentId);
  const boardMode = useSimulatorStore((s) => s.boardMode);
  const showZones = useSimulatorStore((s) => s.showZones);
  const showOpponent = useSimulatorStore((s) => s.showOpponent);
  const showTrails = useSimulatorStore((s) => s.showTrails);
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

  const frames = useMemo(() => buildSimulationFrames(tactic, opponentId), [tactic, opponentId]);
  const shapeInfo = useMemo(() => describeDynamicAttackShape(tactic), [tactic]);
  const scopeDurationMs = useMemo(
    () => getLocalDurationMs(frames, simLoopMode, activeStudyPhase),
    [frames, simLoopMode, activeStudyPhase]
  );

  const [elapsedMs, setElapsedMs] = useState(0);
  const elapsedRef = useRef(0);
  const lastTsRef = useRef<number | null>(null);

  // Reset to start of active chapter when switching opponent, preset, or loop mode
  useEffect(() => {
    elapsedRef.current = 0;
    setElapsedMs(0);
  }, [opponentId, tactic.id, simLoopMode]);

  // Handle explicit chapter jumps
  useEffect(() => {
    if (!seekPhaseRequest) return;
    if (simLoopMode === 'phase') {
      elapsedRef.current = 0;
      setElapsedMs(0);
    } else {
      const { startIdx } = getPhaseFramesRange(frames, seekPhaseRequest.phase);
      const start = getFrameStartMsInScope(frames, startIdx, 'full', seekPhaseRequest.phase);
      elapsedRef.current = start;
      setElapsedMs(start);
    }
  }, [frames, seekPhaseRequest, simLoopMode]);

  // Handle crisp single-step prev/next frame navigation
  useEffect(() => {
    if (!stepRequest) return;
    const current = sampleSimulationAt(frames, elapsedRef.current, simLoopMode, activeStudyPhase);
    const { startIdx, endIdx } =
      simLoopMode === 'phase'
        ? getPhaseFramesRange(frames, activeStudyPhase)
        : { startIdx: 0, endIdx: frames.length - 1 };

    const count = endIdx - startIdx + 1;
    const curLocal = current.frameIndex - startIdx;
    const nextLocal = ((curLocal + stepRequest.dir) % count + count) % count;
    const targetGlobalIdx = startIdx + nextLocal;

    // Land at ~75% of target frame so the transition has completed cleanly for inspection!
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

  const displayAwayNorm: Point[] =
    boardMode === 'simulate'
      ? simSample.awayPos
      : boardMode === 'oop'
        ? opponent.players.map((p) => ({ x: p.basePos.x, y: Math.max(0.28, p.basePos.y - 0.16) }))
        : opponent.players.map((p) => p.basePos);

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
      <div className="glass-dock rounded-xl px-3 py-1.5 mb-1.5 w-full max-w-[840px] shrink-0 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`px-2 py-0.5 rounded-md text-[10.5px] font-extrabold whitespace-nowrap shrink-0 ${
              isDisplayingOop
                ? 'bg-[#1e56b6] text-[#eff5fc]'
                : 'bg-[#0d7a58] text-[#eef5f1]'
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
            className="text-[11.5px] font-semibold text-[#1c2c24] truncate"
          >
            {boardMode === 'simulate'
              ? simSample.frame.commentary
              : boardMode === 'morph'
                ? `象牙白实心 = 持球 ${tactic.ipFormationName} · 深色虚线 = 无球 ${tactic.oopFormationName}`
                : `点击球场上任意棋子，即可自定义 FM26 持球/无球角色与个人指令`}
          </p>
        </div>

        <span className="hidden xl:inline-flex text-[10.5px] font-bold text-[#44594e] bg-[#d4dfd8] px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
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
              showZones ? 'bg-[#cfe7dd] text-[#0b5c42]' : 'text-[#556a5f] hover:text-[#18261f] hover:bg-[#d4dfd8]'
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
              showTrails ? 'bg-[#cfe7dd] text-[#0b5c42]' : 'text-[#556a5f] hover:text-[#18261f] hover:bg-[#d4dfd8]'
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
              showOpponent ? 'bg-[#f2d6dc] text-[#9b1c31]' : 'text-[#556a5f] hover:text-[#18261f] hover:bg-[#d4dfd8]'
            }`}
          >
            {showOpponent ? (
              <Eye className="w-4 h-4" aria-hidden="true" />
            ) : (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Pitch Container — soft matte sage border ring (Zero white glare!) */}
        <div
          className="relative h-full max-w-full rounded-2xl overflow-hidden shadow-[0_18px_44px_rgba(16,38,24,0.20),0_4px_12px_rgba(16,38,24,0.10)] ring-[3px] ring-[#c1cfc6]"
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
                          r={26}
                          fill="rgba(15, 23, 42, 0.78)"
                          stroke="#FDE047"
                          strokeWidth={2.4}
                          strokeDasharray="5 3"
                        />
                        <text
                          y={1}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#FEF08A"
                          fontSize={16}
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

            {/* Layer 5: Dynamic Pass & Run Arrows during 2D Simulation */}
            {boardMode === 'simulate' && showTrails && (
              <g className="pointer-events-none">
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

                {simSample.frame.passArrow && (() => {
                  const a = normToSvg(simSample.frame.passArrow.from);
                  const b = normToSvg(simSample.frame.passArrow.to);
                  if (Math.hypot(b.x - a.x, b.y - a.y) < 12) return null;
                  const strokeCol = simSample.frame.isShot
                    ? '#FB923C'
                    : simSample.frame.isOopPhase
                      ? '#FCA5A5'
                      : '#FDE047';

                  if (simSample.frame.passArrow.curved) {
                    const mx = (a.x + b.x) / 2;
                    const my = (a.y + b.y) / 2 - 48;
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
                        strokeDasharray={simSample.frame.passArrow.dashed ? '9 6' : undefined}
                        strokeLinecap="round"
                      />
                      <polygon points={head.polygon} fill={strokeCol} />
                    </g>
                  );
                })()}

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
                  return (
                    <g
                      key={op.id}
                      transform={`translate(${pos.x}, ${pos.y})`}
                      opacity={boardMode === 'morph' ? 0.42 : 0.96}
                    >
                      <circle
                        r={23.5}
                        fill={isGk ? '#334155' : '#C82538'}
                        stroke="#F2F5F0"
                        strokeWidth={2.8}
                        filter="url(#disc-shadow)"
                      />
                      <text
                        y={1}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#F8FAF8"
                        fontSize={15.5}
                        fontWeight={800}
                        className="font-display"
                      >
                        {op.role}
                      </text>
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
                const tagW = Math.max(58, tagText.length * 13 + 16);

                return (
                  <g
                    key={slot.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onClick={() => {
                      setSelectedSlotIndex(i);
                      setEditingSlotIndex(i);
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`${slot.slotLabel} ${isDisplayingOop ? '无球角色' : '有球角色'} ${roleCode} ${tagText}，点击修改角色`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedSlotIndex(i);
                        setEditingSlotIndex(i);
                      }
                    }}
                    className="cursor-pointer outline-none"
                  >
                    {isSelected && (
                      <circle
                        r={36}
                        fill="rgba(250, 204, 21, 0.28)"
                        stroke="#FDE047"
                        strokeWidth={3.5}
                      />
                    )}

                    <circle
                      r={28.5}
                      fill={discFill}
                      stroke={discStroke}
                      strokeWidth={3.5}
                      filter="url(#disc-shadow)"
                    />
                    <circle
                      r={23.5}
                      fill="none"
                      stroke={discText}
                      strokeOpacity={0.14}
                      strokeWidth={1.3}
                    />

                    <text
                      y={1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={discText}
                      fontSize={roleCode.length >= 4 ? 16 : 20}
                      fontWeight={800}
                      className="font-display"
                    >
                      {roleCode}
                    </text>

                    <g transform="translate(0, 39)">
                      <rect
                        x={-tagW / 2}
                        y={-10.5}
                        width={tagW}
                        height={21}
                        rx={10.5}
                        fill={isDisplayingOop ? 'rgba(15, 25, 42, 0.92)' : 'rgba(12, 28, 18, 0.86)'}
                        stroke={isDisplayingOop ? 'rgba(96, 165, 250, 0.5)' : 'rgba(242, 245, 240, 0.28)'}
                        strokeWidth={1.1}
                      />
                      <text
                        y={0.6}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#F4F7F4"
                        fontSize={12}
                        fontWeight={700}
                      >
                        {tagText}
                      </text>
                    </g>
                  </g>
                );
              })}
            </g>

            {/* Layer 8: Match Ball */}
            <g transform={`translate(${displayBallSvg.x}, ${displayBallSvg.y})`} className="pointer-events-none">
              {boardMode === 'simulate' && simSample.frame.isShot && (
                <circle r={30} fill="rgba(251, 146, 60, 0.35)" stroke="#FDE047" strokeWidth={3} />
              )}
              <circle
                r={14}
                fill="#F4F6F2"
                stroke="#15231C"
                strokeWidth={2}
                filter="url(#disc-shadow)"
              />
              <polygon points="0,-5.5 5.2,-1.7 3.2,4.6 -3.2,4.6 -5.2,-1.7" fill="#15231C" />
              <g stroke="#15231C" strokeWidth={1.3}>
                <line x1={0} y1={-5.5} x2={0} y2={-13} />
                <line x1={5.2} y1={-1.7} x2={12.4} y2={-4} />
                <line x1={3.2} y1={4.6} x2={7.8} y2={10.5} />
                <line x1={-3.2} y1={4.6} x2={-7.8} y2={10.5} />
                <line x1={-5.2} y1={-1.7} x2={-12.4} y2={-4} />
              </g>
            </g>
          </svg>
        </div>
      </div>

      {/* Upgraded Phase-by-Phase Study Transport & Scrubber Bar */}
      <div className="glass-dock rounded-2xl px-3 py-1.5 mt-1.5 w-full max-w-[780px] shrink-0 flex flex-col gap-1">
        {/* Row 1: Single-Step Transport + 4 Study Chapters + Study/Full Mode Toggle + Speed */}
        <div className="flex items-center gap-1.5">
          {/* Prev / Play-Pause / Next Step Transport */}
          <div className="flex items-center gap-0.5 bg-[#d4dfd8] p-0.5 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => stepFrame(-1)}
              title="上一步（单帧剖析 · 快捷键 ←）"
              aria-label="上一步单帧剖析"
              className="w-6 h-6 rounded-md hover:bg-[#e8eee9] text-[#283930] flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={togglePlaying}
              aria-label={isPlaying && boardMode === 'simulate' ? '暂停 2D 演练' : '播放 2D 演练'}
              className="w-7 h-6 rounded-md bg-[#0d7a58] hover:bg-[#0a684a] text-[#eef5f1] flex items-center justify-center shadow-xs cursor-pointer transition-all"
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
              className="w-6 h-6 rounded-md hover:bg-[#e8eee9] text-[#283930] flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* 4 Independent Tactical Study Chapters */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar flex-1 min-w-0">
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
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? ph.id === 'oop-transition'
                        ? 'bg-[#1e56b6] text-[#eff5fc] shadow-xs'
                        : 'bg-[#0d7a58] text-[#eef5f1] shadow-xs'
                      : 'text-[#45594e] hover:text-[#18261f] hover:bg-[#d4dfd8]'
                  }`}
                >
                  {ph.short}
                </button>
              );
            })}
          </div>

          {/* Loop Scope Toggle: 单章精研 vs 全程连播 */}
          <button
            type="button"
            aria-pressed={simLoopMode === 'phase'}
            onClick={() => setSimLoopMode(simLoopMode === 'phase' ? 'full' : 'phase')}
            title="切换：单章精研（只循环剖析当前选中的章节） / 全程连播（12 步连贯播放）"
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-bold whitespace-nowrap cursor-pointer shrink-0 transition-colors ${
              simLoopMode === 'phase'
                ? 'bg-[#cfe7dd] text-[#0b5c42] border border-[#96c4b0]'
                : 'bg-[#d4dfd8] text-[#35483e] hover:bg-[#c8d6ce]'
            }`}
          >
            <Repeat className="w-3 h-3" aria-hidden="true" />
            <span>{simLoopMode === 'phase' ? '单章精研' : '全程连播'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setPlaybackSpeed(playbackSpeed === 0.5 ? 1 : playbackSpeed === 1 ? 1.5 : 0.5)
            }
            title="切换 2D 动画播放倍速"
            className="font-display px-2 py-0.5 rounded-md bg-[#d4dfd8] hover:bg-[#c5d4cb] text-[#1c2c24] text-xs font-bold cursor-pointer shrink-0"
          >
            {playbackSpeed}x
          </button>
        </div>

        {/* Row 2: Scrubber + Sub-Hint + Exact Step Indicator */}
        <div className="flex items-center gap-2">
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
          <span className="hidden md:inline text-[10.5px] text-[#4c6055] truncate max-w-[360px]">
            {boardMode === 'simulate' ? simSample.frame.subHint : ''}
          </span>
          <span className="font-display text-[11px] text-[#35483e] font-bold shrink-0">
            {boardMode === 'simulate'
              ? simLoopMode === 'phase'
                ? `第 ${simSample.frame.stepInPhase}/${simSample.frame.phaseTotalSteps} 步`
                : `${simSample.frameIndex + 1}/${frames.length}`
              : 'STATIC'}
          </span>
        </div>
      </div>
    </section>
  );
};
