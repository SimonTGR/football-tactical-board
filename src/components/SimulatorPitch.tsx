import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  Grid3X3,
  Pause,
  Play,
  Route,
} from 'lucide-react';
import { getRoleDef } from '../data/fm26Roles';
import { OPPONENT_FORMATIONS } from '../data/opponents';
import { computeArrowHead, normToSvg, PITCH } from '../engine/pitchCoords';
import {
  buildSimulationFrames,
  getAdjustedHomeIpPositions,
  getAdjustedHomeOopPositions,
  getPhaseStartMs,
  getTotalDurationMs,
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
  const seekPhaseRequest = useSimulatorStore((s) => s.seekPhaseRequest);

  const setBoardMode = useSimulatorStore((s) => s.setBoardMode);
  const toggleZones = useSimulatorStore((s) => s.toggleZones);
  const toggleOpponent = useSimulatorStore((s) => s.toggleOpponent);
  const toggleTrails = useSimulatorStore((s) => s.toggleTrails);
  const setSelectedSlotIndex = useSimulatorStore((s) => s.setSelectedSlotIndex);
  const setEditingSlotIndex = useSimulatorStore((s) => s.setEditingSlotIndex);
  const togglePlaying = useSimulatorStore((s) => s.togglePlaying);
  const setPlaybackSpeed = useSimulatorStore((s) => s.setPlaybackSpeed);
  const jumpToPhase = useSimulatorStore((s) => s.jumpToPhase);

  const opponent = OPPONENT_FORMATIONS[opponentId];

  const frames = useMemo(() => buildSimulationFrames(tactic, opponentId), [tactic, opponentId]);
  const totalDurationMs = useMemo(() => getTotalDurationMs(frames), [frames]);

  const [elapsedMs, setElapsedMs] = useState(0);
  const elapsedRef = useRef(0);
  const lastTsRef = useRef<number | null>(null);

  useEffect(() => {
    elapsedRef.current = 0;
    setElapsedMs(0);
  }, [opponentId, tactic.id]);

  useEffect(() => {
    if (!seekPhaseRequest) return;
    const start = getPhaseStartMs(frames, seekPhaseRequest.phase);
    elapsedRef.current = start;
    setElapsedMs(start);
  }, [frames, seekPhaseRequest]);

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
      elapsedRef.current = (elapsedRef.current + dt) % totalDurationMs;
      setElapsedMs(elapsedRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [boardMode, isPlaying, playbackSpeed, totalDurationMs]);

  const simSample = useMemo(
    () => sampleSimulationAt(frames, elapsedMs),
    [frames, elapsedMs]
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
    const nextMs = ratio * totalDurationMs;
    elapsedRef.current = nextMs;
    setElapsedMs(nextMs);
  };

  return (
    <section className="stage-backdrop relative flex flex-col h-full min-h-0 flex-1 items-center justify-between px-3 py-2 overflow-hidden">
      {/* Main Oversized Fresh-Green Vertical Pitch (Maximizes 100% of available stage height!) */}
      <div className="relative flex-1 min-h-0 w-full flex items-center justify-center">
        {/* Compact vertical overlay toggle buttons tucked cleanly at top-right of stage */}
        <div className="glass-dock absolute top-1 right-1 z-20 rounded-xl p-1 flex flex-col gap-1">
          <button
            type="button"
            aria-pressed={showZones}
            onClick={toggleZones}
            title="5 通道肋部网格"
            aria-label="切换 5 通道肋部网格"
            className={`p-2 rounded-lg cursor-pointer transition-colors ${
              showZones ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Grid3X3 className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-pressed={showTrails}
            onClick={toggleTrails}
            title="传跑箭头与魔方高亮"
            aria-label="切换传跑箭头与魔方高亮"
            className={`p-2 rounded-lg cursor-pointer transition-colors ${
              showTrails ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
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
              showOpponent ? 'bg-rose-50 text-rose-600' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {showOpponent ? (
              <Eye className="w-4 h-4" aria-hidden="true" />
            ) : (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Pitch Container — bright crisp elevation frame on daylight stage */}
        <div
          className="relative h-full max-w-full rounded-2xl overflow-hidden shadow-[0_18px_48px_rgba(15,23,42,0.16),0_4px_12px_rgba(22,163,74,0.14)] ring-4 ring-white"
          style={{
            aspectRatio: `${PITCH.WIDTH} / ${PITCH.HEIGHT}`,
            backgroundColor: '#259B43',
          }}
        >
          <svg
            viewBox={`0 0 ${PITCH.WIDTH} ${PITCH.HEIGHT}`}
            className="w-full h-full block select-none"
            role="img"
            aria-label="FM26 普雷斯顿 3-2-4-1 竖版 2D 战术模拟球场"
          >
            <defs>
              <filter id="disc-shadow" x="-35%" y="-35%" width="170%" height="170%">
                <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#072811" floodOpacity="0.42" />
              </filter>

              <filter id="arrow-shadow" x="-25%" y="-25%" width="150%" height="150%">
                <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#06220e" floodOpacity="0.42" />
              </filter>

              <radialGradient id="sunlit-glow" cx="50%" cy="44%" r="65%">
                <stop offset="0%" stopColor="#FFFEE8" stopOpacity="0.14" />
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
                  x={PITCH.FIELD_RIGHT - 110}
                  y={oopDefLineY - 26}
                  width={104}
                  height={22}
                  rx={7}
                  fill="rgba(15, 23, 42, 0.9)"
                />
                <text
                  x={PITCH.FIELD_RIGHT - 58}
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

            {/* Layer 3: Tactical Box-Midfield / 3-2 Build-Up Highlight Polygon */}
            {showTrails && boxHighlightPoints && (
              <polygon
                points={boxHighlightPoints}
                fill="rgba(254, 240, 138, 0.22)"
                stroke="rgba(254, 240, 138, 0.90)"
                strokeWidth={2.5}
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
                          r={27}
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
                          fontSize={16.5}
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
                        stroke="#FFFFFF"
                        strokeOpacity={0.92}
                        strokeWidth={3.4}
                        strokeDasharray="8 6"
                        strokeLinecap="round"
                      />
                      <polygon points={head.polygon} fill="#FFFFFF" />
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

                {/* OOP Pressing Trigger Pulse */}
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

            {/* Layer 6: Opponent Tokens (Bold Crimson Red, Huge Legible Role Codes) */}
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
                        r={25}
                        fill={isGk ? '#334155' : '#DC2626'}
                        stroke="#FFFFFF"
                        strokeWidth={3}
                        filter="url(#disc-shadow)"
                      />
                      <text
                        y={1}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#FFFFFF"
                        fontSize={16.5}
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

            {/* Layer 7: Preston North End Tokens (LARGE, ULTRA-LEGIBLE FM26 ROLE BADGES) */}
            <g>
              {tactic.slots.map((slot, i) => {
                const pos = normToSvg(displayHomeNorm[i]);
                const roleCode = isDisplayingOop ? slot.oopRole : slot.ipRole;
                const roleDef = getRoleDef(roleCode, isDisplayingOop ? 'oop' : 'ip');
                const isGk = slot.ipPosGroup === 'GK';
                const isSelected = selectedSlotIndex === i;

                const discFill = isGk
                  ? '#FACC15'
                  : isDisplayingOop
                    ? '#111827'
                    : '#FFFFFF';
                const discStroke = isGk
                  ? '#0F172A'
                  : isDisplayingOop
                    ? '#60A5FA'
                    : '#0F172A';
                const discText = isGk
                  ? '#0F172A'
                  : isDisplayingOop
                    ? '#FFFFFF'
                    : '#0F172A';

                const tagText = roleDef?.shortZh ?? roleDef?.nameZh ?? slot.slotLabel;
                const tagW = Math.max(60, tagText.length * 13.5 + 18);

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
                        r={38}
                        fill="rgba(250, 204, 21, 0.28)"
                        stroke="#FDE047"
                        strokeWidth={3.5}
                      />
                    )}

                    {/* Bold Large Player Disc (r=31) */}
                    <circle
                      r={31}
                      fill={discFill}
                      stroke={discStroke}
                      strokeWidth={3.8}
                      filter="url(#disc-shadow)"
                    />
                    <circle
                      r={25.5}
                      fill="none"
                      stroke={discText}
                      strokeOpacity={0.14}
                      strokeWidth={1.4}
                    />

                    {/* Giant Condensed FM26 Role Code */}
                    <text
                      y={1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={discText}
                      fontSize={roleCode.length >= 4 ? 17.5 : 21.5}
                      fontWeight={800}
                      className="font-display"
                    >
                      {roleCode}
                    </text>

                    {/* Crisp High-Contrast Chinese Role Pill Below */}
                    <g transform="translate(0, 42)">
                      <rect
                        x={-tagW / 2}
                        y={-11.5}
                        width={tagW}
                        height={23}
                        rx={11.5}
                        fill={isDisplayingOop ? 'rgba(15, 23, 42, 0.92)' : 'rgba(9, 25, 15, 0.86)'}
                        stroke={isDisplayingOop ? 'rgba(96, 165, 250, 0.5)' : 'rgba(255, 255, 255, 0.3)'}
                        strokeWidth={1.1}
                      />
                      <text
                        y={0.8}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#FFFFFF"
                        fontSize={13}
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
                r={14.5}
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth={2}
                filter="url(#disc-shadow)"
              />
              <polygon points="0,-5.8 5.5,-1.8 3.4,4.8 -3.4,4.8 -5.5,-1.8" fill="#0F172A" />
              <g stroke="#0F172A" strokeWidth={1.3}>
                <line x1={0} y1={-5.8} x2={0} y2={-13.5} />
                <line x1={5.5} y1={-1.8} x2={12.8} y2={-4.2} />
                <line x1={3.4} y1={4.8} x2={8} y2={11} />
                <line x1={-3.4} y1={4.8} x2={-8} y2={11} />
                <line x1={-5.5} y1={-1.8} x2={-12.8} y2={-4.2} />
              </g>
            </g>
          </svg>
        </div>
      </div>

      {/* Slim Floating Bright Glass Playback + Live Commentary Bar */}
      <div className="glass-dock rounded-2xl px-3 py-1.5 mt-2 w-full max-w-[780px] shrink-0 flex flex-col gap-1">
        {/* Row 1: Play + Phases + Live Commentary Snippet + Speed */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlaying}
            aria-label={isPlaying && boardMode === 'simulate' ? '暂停 2D 演练' : '播放 2D 演练'}
            className="w-7 h-7 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white flex items-center justify-center shadow-xs cursor-pointer shrink-0 transition-all"
          >
            {isPlaying && boardMode === 'simulate' ? (
              <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 ml-0.5 fill-current" aria-hidden="true" />
            )}
          </button>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar shrink-0">
            {SIM_PHASES.map((ph) => {
              const active = boardMode === 'simulate' && simSample.frame.phase === ph.id;
              return (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => jumpToPhase(ph.id)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? ph.id === 'oop-transition'
                        ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-500/35'
                        : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/35'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {ph.short}
                </button>
              );
            })}
          </div>

          {/* Live 1-line commentary ticker */}
          <div className="hidden xl:flex items-center gap-1.5 flex-1 min-w-0 pl-2 border-l border-slate-200">
            <span
              className={`font-display text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                isDisplayingOop
                  ? 'bg-blue-50 text-blue-700'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {isDisplayingOop ? 'OOP' : 'IP'}
            </span>
            <span className="text-[11px] text-slate-600 font-medium truncate">
              {boardMode === 'simulate'
                ? simSample.frame.commentary
                : boardMode === 'morph'
                  ? `实心白 = 有球 ${tactic.ipFormationName} · 虚线 = 无球 ${tactic.oopFormationName}`
                  : `点击场上任意角色棋子可立即更换 FM26 有球/无球角色`}
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              setPlaybackSpeed(playbackSpeed === 0.5 ? 1 : playbackSpeed === 1 ? 1.5 : 0.5)
            }
            title="切换 2D 动画播放倍速"
            className="font-display ml-auto px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer shrink-0"
          >
            {playbackSpeed}x
          </button>
        </div>

        {/* Row 2: Ultra-thin Scrubber */}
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
          <span className="font-display text-[10.5px] text-slate-400 font-bold w-9 text-right">
            {boardMode === 'simulate'
              ? `${simSample.frameIndex + 1}/${frames.length}`
              : 'STATIC'}
          </span>
        </div>
      </div>
    </section>
  );
};
