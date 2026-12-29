import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  GitCompareArrows,
  Grid3X3,
  Pause,
  Play,
  Route,
  Shield,
  Sparkles,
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
import type { BoardMode, Point } from '../types/fm26';
import { FreshPitchSvg } from './FreshPitchSvg';

const MODES: { id: BoardMode; label: string; icon: React.ReactNode }[] = [
  { id: 'simulate', label: '2D 动态演练', icon: <Play className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: 'ip', label: '有球 IP', icon: <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: 'oop', label: '无球 OOP', icon: <Shield className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: 'morph', label: '变形透视', icon: <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" /> },
];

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

  // Build reactive 2D simulation frames whenever tactic OR opponent changes
  const frames = useMemo(() => buildSimulationFrames(tactic, opponentId), [tactic, opponentId]);
  const totalDurationMs = useMemo(() => getTotalDurationMs(frames), [frames]);

  const [elapsedMs, setElapsedMs] = useState(0);
  const elapsedRef = useRef(0);
  const lastTsRef = useRef<number | null>(null);

  // Reset elapsed smoothly when switching opponent or preset
  useEffect(() => {
    elapsedRef.current = 0;
    setElapsedMs(0);
  }, [opponentId, tactic.id]);

  // Honor explicit phase jumps
  useEffect(() => {
    if (!seekPhaseRequest) return;
    const start = getPhaseStartMs(frames, seekPhaseRequest.phase);
    elapsedRef.current = start;
    setElapsedMs(start);
  }, [frames, seekPhaseRequest]);

  // 60fps requestAnimationFrame playback loop
  useEffect(() => {
    if (boardMode !== 'simulate' || !isPlaying) {
      lastTsRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (ts: number) => {
      if (lastTsRef.current === null) {
        lastTsRef.current = ts;
      }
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

  // Compute displayed positions based on boardMode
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

  // Defensive line & engagement line Y guides in OOP mode
  const oopDefLineY = useMemo(() => {
    const cbAvg = (oopPositions[1].y + oopPositions[2].y + oopPositions[3].y) / 3;
    return normToSvg({ x: 0.5, y: cbAvg }).y;
  }, [oopPositions]);

  const oopEngageLineY = useMemo(() => {
    const frontMax = Math.max(oopPositions[8].y, oopPositions[10].y);
    return normToSvg({ x: 0.5, y: frontMax }).y;
  }, [oopPositions]);

  // Polygon highlight (box midfield / 3-2 buildup)
  const boxHighlightPoints = useMemo(() => {
    let indices: number[] | null = null;
    if (boardMode === 'simulate' && simSample.frame.highlightBoxIndices) {
      indices = simSample.frame.highlightBoxIndices;
    } else if (boardMode === 'ip') {
      indices = [4, 5, 8, 7]; // Iconic 2+2 Box Midfield (DLP-DM-AM-AP)
    }
    if (!indices) return null;
    // Order polygon vertices cleanly around centroid so polygon never self-intersects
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
    <section className="flex flex-col h-full min-h-0 flex-1 items-center gap-2 px-2 py-1">
      {/* Top Mode & Overlay Strip */}
      <div className="studio-pill rounded-2xl px-2 py-1.5 flex items-center justify-between gap-2 w-full max-w-[600px] shrink-0">
        <div role="group" aria-label="视图模式" className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {MODES.map((m) => {
            const active = boardMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => setBoardMode(m.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? 'bg-[#0f2557] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 shrink-0 border-l border-slate-200 pl-2">
          <button
            type="button"
            aria-pressed={showZones}
            onClick={toggleZones}
            title="显示/隐藏 5 通道肋部网格"
            aria-label="切换 5 通道肋部网格"
            className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
              showZones ? 'bg-emerald-100 text-emerald-800' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <Grid3X3 className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-pressed={showTrails}
            onClick={toggleTrails}
            title="显示/隐藏传跑箭头与魔方高亮"
            aria-label="切换传跑箭头与魔方高亮"
            className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
              showTrails ? 'bg-emerald-100 text-emerald-800' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <Route className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-pressed={showOpponent}
            onClick={toggleOpponent}
            title="显示/隐藏对手阵型棋子"
            aria-label="切换对手阵型显示"
            className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
              showOpponent ? 'bg-rose-100 text-rose-700' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            {showOpponent ? (
              <Eye className="w-4 h-4" aria-hidden="true" />
            ) : (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Live Commentary / Phase Status Bar */}
      <div className="studio-card rounded-xl px-3 py-2 w-full max-w-[600px] shrink-0 flex items-start gap-2.5">
        <span
          className={`font-display text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md shrink-0 mt-0.5 ${
            isDisplayingOop
              ? 'bg-[#0f2557] text-amber-300'
              : 'bg-emerald-600 text-white'
          }`}
        >
          {boardMode === 'morph'
            ? 'IP ↔ OOP'
            : isDisplayingOop
              ? `OOP · ${tactic.oopFormationName.split(' ')[0]}`
              : `IP · ${tactic.ipFormationName.split(' ')[0]}`}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold text-slate-900 leading-snug">
            {boardMode === 'simulate'
              ? simSample.frame.commentary
              : boardMode === 'ip'
                ? `有球进攻阵型 ${tactic.ipFormationName} · 点击任意蓝色棋子可直接切换 FM26 角色`
                : boardMode === 'oop'
                  ? `无球防守阵型 ${tactic.oopFormationName} · 防线与逼抢线随左侧指令实时联动`
                  : `FM26 双阶段变形透视：实心白盘 = 有球 ${tactic.ipFormationName}，虚线蓝盘 = 无球 ${tactic.oopFormationName}`}
          </div>
          <div className="text-[11px] text-slate-500 leading-snug mt-0.5 truncate">
            {boardMode === 'simulate'
              ? simSample.frame.subHint
              : `当前对阵：普雷斯顿（下 ↑）VS 对手 ${opponent.label}（上 ↓）`}
          </div>
        </div>
      </div>

      {/* Center Fresh-Green Vertical FIFA Pitch SVG */}
      <div className="relative flex-1 min-h-0 w-full flex items-center justify-center py-0.5">
        <div
          className="relative h-full max-w-full rounded-2xl overflow-hidden shadow-[0_14px_40px_rgba(20,90,42,0.28)] ring-2 ring-emerald-700/20"
          style={{
            aspectRatio: `${PITCH.WIDTH} / ${PITCH.HEIGHT}`,
            backgroundColor: '#2B9846',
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
                <feDropShadow dx="0" dy="3" stdDeviation="3.2" floodColor="#0b2e16" floodOpacity="0.34" />
              </filter>

              <filter id="arrow-shadow" x="-25%" y="-25%" width="150%" height="150%">
                <feDropShadow dx="0" dy="1.5" stdDeviation="1.6" floodColor="#082410" floodOpacity="0.35" />
              </filter>

              {/* Bright sunlit warmth on fresh grass */}
              <radialGradient id="sunlit-glow" cx="50%" cy="42%" r="65%">
                <stop offset="0%" stopColor="#FFFDE4" stopOpacity="0.14" />
                <stop offset="65%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="100%" stopColor="#135E28" stopOpacity="0.14" />
              </radialGradient>

              <pattern id="fresh-goal-net" width="7" height="7" patternUnits="userSpaceOnUse">
                <path
                  d="M 7 0 L 0 0 0 7"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.55)"
                  strokeWidth="0.95"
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
                  strokeOpacity={0.75}
                  strokeWidth={2.2}
                  strokeDasharray="10 6"
                />
                <rect
                  x={PITCH.FIELD_RIGHT - 96}
                  y={oopDefLineY - 22}
                  width={90}
                  height={18}
                  rx={6}
                  fill="rgba(15, 37, 87, 0.88)"
                />
                <text
                  x={PITCH.FIELD_RIGHT - 51}
                  y={oopDefLineY - 12.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#FFFFFF"
                  fontSize={10}
                  fontWeight={700}
                >
                  防线高度线
                </text>

                <line
                  x1={PITCH.FIELD_LEFT}
                  y1={oopEngageLineY}
                  x2={PITCH.FIELD_RIGHT}
                  y2={oopEngageLineY}
                  stroke="#F59E0B"
                  strokeOpacity={0.85}
                  strokeWidth={2.2}
                  strokeDasharray="10 6"
                />
                <rect
                  x={PITCH.FIELD_RIGHT - 96}
                  y={oopEngageLineY - 22}
                  width={90}
                  height={18}
                  rx={6}
                  fill="rgba(217, 119, 6, 0.92)"
                />
                <text
                  x={PITCH.FIELD_RIGHT - 51}
                  y={oopEngageLineY - 12.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#FFFFFF"
                  fontSize={10}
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
                fill="rgba(250, 204, 21, 0.20)"
                stroke="rgba(254, 240, 138, 0.82)"
                strokeWidth={2}
                strokeDasharray="7 5"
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
                    <g key={`morph-${slot.id}`} opacity={selectedSlotIndex !== null && !isFocus ? 0.32 : 1}>
                      {distPx > 14 && (
                        <>
                          {(() => {
                            const head = computeArrowHead(pIp.x, pIp.y, pOop.x, pOop.y, 10);
                            return (
                              <>
                                <line
                                  x1={pIp.x}
                                  y1={pIp.y}
                                  x2={head.shaftEndX}
                                  y2={head.shaftEndY}
                                  stroke={isFocus ? '#FDE047' : '#0F2557'}
                                  strokeWidth={isFocus ? 3.2 : 2.2}
                                  strokeDasharray="6 4"
                                  strokeLinecap="round"
                                />
                                <polygon
                                  points={head.polygon}
                                  fill={isFocus ? '#FDE047' : '#0F2557'}
                                />
                              </>
                            );
                          })()}
                        </>
                      )}

                      {/* OOP Ghost Token */}
                      <g transform={`translate(${pOop.x}, ${pOop.y})`} className="pointer-events-none">
                        <circle
                          r={19}
                          fill="rgba(15, 37, 87, 0.72)"
                          stroke="#FDE047"
                          strokeWidth={2}
                          strokeDasharray="4 3"
                        />
                        <text
                          y={0.5}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#FEF08A"
                          fontSize={12}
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
                  if (Math.hypot(b.x - a.x, b.y - a.y) < 10) return null;
                  const head = computeArrowHead(a.x, a.y, b.x, b.y, 11);
                  return (
                    <g key={`run-${idx}`} filter="url(#arrow-shadow)">
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={head.shaftEndX}
                        y2={head.shaftEndY}
                        stroke="#FFFFFF"
                        strokeOpacity={0.88}
                        strokeWidth={2.8}
                        strokeDasharray="7 5"
                        strokeLinecap="round"
                      />
                      <polygon points={head.polygon} fill="#FFFFFF" fillOpacity={0.92} />
                    </g>
                  );
                })}

                {simSample.frame.passArrow && (() => {
                  const a = normToSvg(simSample.frame.passArrow.from);
                  const b = normToSvg(simSample.frame.passArrow.to);
                  if (Math.hypot(b.x - a.x, b.y - a.y) < 10) return null;
                  const strokeCol = simSample.frame.isShot
                    ? '#F97316'
                    : simSample.frame.isOopPhase
                      ? '#FCA5A5'
                      : '#FDE047';

                  if (simSample.frame.passArrow.curved) {
                    const mx = (a.x + b.x) / 2;
                    const my = (a.y + b.y) / 2 - 42;
                    const head = computeArrowHead(mx, my, b.x, b.y, 13);
                    return (
                      <g filter="url(#arrow-shadow)">
                        <path
                          d={`M ${a.x} ${a.y} Q ${mx} ${my} ${head.shaftEndX} ${head.shaftEndY}`}
                          fill="none"
                          stroke={strokeCol}
                          strokeWidth={3.8}
                          strokeLinecap="round"
                        />
                        <polygon points={head.polygon} fill={strokeCol} />
                      </g>
                    );
                  }

                  const head = computeArrowHead(a.x, a.y, b.x, b.y, 13);
                  return (
                    <g filter="url(#arrow-shadow)">
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={head.shaftEndX}
                        y2={head.shaftEndY}
                        stroke={strokeCol}
                        strokeWidth={simSample.frame.isShot ? 4.4 : 3.6}
                        strokeDasharray={simSample.frame.passArrow.dashed ? '8 5' : undefined}
                        strokeLinecap="round"
                      />
                      <polygon points={head.polygon} fill={strokeCol} />
                    </g>
                  );
                })()}

                {/* Pressing trap radar ring during OOP phase */}
                {simSample.frame.pressTarget && (() => {
                  const pt = normToSvg(simSample.frame.pressTarget);
                  return (
                    <g transform={`translate(${pt.x}, ${pt.y})`}>
                      <circle r={42} fill="rgba(239, 68, 68, 0.14)" stroke="#FCA5A5" strokeWidth={2} strokeDasharray="6 4" />
                      <circle r={26} fill="none" stroke="#EF4444" strokeWidth={2.2} />
                    </g>
                  );
                })()}
              </g>
            )}

            {/* Layer 6: Opponent Tokens (Crimson Red, Pure Role Labels) */}
            {showOpponent && (
              <g className="pointer-events-none">
                {opponent.players.map((op, i) => {
                  const pos = normToSvg(displayAwayNorm[i]);
                  const isGk = i === 0;
                  return (
                    <g key={op.id} transform={`translate(${pos.x}, ${pos.y})`} opacity={boardMode === 'morph' ? 0.45 : 0.94}>
                      <circle
                        r={19}
                        fill={isGk ? '#334155' : '#DC2626'}
                        stroke="#FFFFFF"
                        strokeWidth={2.4}
                        filter="url(#disc-shadow)"
                      />
                      <text
                        y={0.5}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#FFFFFF"
                        fontSize={12.5}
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

            {/* Layer 7: Preston North End Tokens (Pure FM26 Roles, Clickable to Customize!) */}
            <g>
              {tactic.slots.map((slot, i) => {
                const pos = normToSvg(displayHomeNorm[i]);
                const roleCode = isDisplayingOop ? slot.oopRole : slot.ipRole;
                const roleDef = getRoleDef(roleCode, isDisplayingOop ? 'oop' : 'ip');
                const isGk = slot.group === 'GK';
                const isSelected = selectedSlotIndex === i;

                const discFill = isGk
                  ? '#FACC15'
                  : isDisplayingOop
                    ? '#0F2557'
                    : '#FFFFFF';
                const discStroke = isGk
                  ? '#0F2557'
                  : isDisplayingOop
                    ? '#93C5FD'
                    : '#0F2557';
                const discText = isGk
                  ? '#0F2557'
                  : isDisplayingOop
                    ? '#FFFFFF'
                    : '#0F2557';

                const tagText = roleDef?.nameZh ?? slot.slotLabel;
                const tagW = Math.max(44, tagText.length * 10.2 + 12);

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
                        r={27}
                        fill="rgba(250, 204, 21, 0.25)"
                        stroke="#FDE047"
                        strokeWidth={2.8}
                      />
                    )}

                    {/* Main Lilywhite / Royal Navy Role Disc */}
                    <circle
                      r={22}
                      fill={discFill}
                      stroke={discStroke}
                      strokeWidth={3}
                      filter="url(#disc-shadow)"
                    />
                    <circle
                      r={18}
                      fill="none"
                      stroke={discText}
                      strokeOpacity={0.14}
                      strokeWidth={1.1}
                    />

                    {/* Crisp Condensed FM26 Role Code */}
                    <text
                      y={0.8}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={discText}
                      fontSize={roleCode.length >= 4 ? 11.8 : 14.5}
                      fontWeight={800}
                      className="font-display"
                    >
                      {roleCode}
                    </text>

                    {/* Micro Chinese Role Pill Below */}
                    <g transform="translate(0, 31)">
                      <rect
                        x={-tagW / 2}
                        y={-8.5}
                        width={tagW}
                        height={17}
                        rx={8.5}
                        fill={isDisplayingOop ? 'rgba(15, 37, 87, 0.88)' : 'rgba(9, 44, 22, 0.80)'}
                        stroke="rgba(255, 255, 255, 0.28)"
                        strokeWidth={0.8}
                      />
                      <text
                        y={0.5}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#FFFFFF"
                        fontSize={9.6}
                        fontWeight={600}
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
                <circle r={24} fill="rgba(249, 115, 22, 0.35)" stroke="#FDE047" strokeWidth={2.5} />
              )}
              <circle
                r={11.5}
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth={1.6}
                filter="url(#disc-shadow)"
              />
              <polygon points="0,-4.6 4.4,-1.4 2.7,3.8 -2.7,3.8 -4.4,-1.4" fill="#0F172A" />
              <g stroke="#0F172A" strokeWidth={1}>
                <line x1={0} y1={-4.6} x2={0} y2={-10.8} />
                <line x1={4.4} y1={-1.4} x2={10.2} y2={-3.4} />
                <line x1={2.7} y1={3.8} x2={6.4} y2={8.8} />
                <line x1={-2.7} y1={3.8} x2={-6.4} y2={8.8} />
                <line x1={-4.4} y1={-1.4} x2={-10.2} y2={-3.4} />
              </g>
            </g>
          </svg>
        </div>
      </div>

      {/* Bottom 2D Animation Transport Bar */}
      <div className="studio-pill rounded-2xl px-2.5 py-1.5 w-full max-w-[600px] shrink-0 flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlaying}
            aria-label={isPlaying && boardMode === 'simulate' ? '暂停 2D 演练' : '播放 2D 演练'}
            className="w-8 h-8 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white flex items-center justify-center shadow-sm cursor-pointer shrink-0 transition-all"
          >
            {isPlaying && boardMode === 'simulate' ? (
              <Pause className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
            )}
          </button>

          {/* Phase Jump Pills */}
          <div className="flex-1 flex items-center gap-1 overflow-x-auto no-scrollbar">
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
                        ? 'bg-[#0f2557] text-amber-300'
                        : 'bg-emerald-600/15 text-emerald-800 ring-1 ring-emerald-500/40'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {ph.short}
                </button>
              );
            })}
          </div>

          {/* Speed Selector */}
          <button
            type="button"
            onClick={() =>
              setPlaybackSpeed(playbackSpeed === 0.5 ? 1 : playbackSpeed === 1 ? 1.5 : 0.5)
            }
            title="切换 2D 动画播放倍速"
            className="font-display px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer shrink-0"
          >
            {playbackSpeed}x
          </button>
        </div>

        {/* Scrubber */}
        <div className="flex items-center gap-2 px-0.5">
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
          <span className="font-display text-[11px] text-slate-500 font-bold w-10 text-right">
            {boardMode === 'simulate'
              ? `${simSample.frameIndex + 1}/${frames.length}`
              : 'STATIC'}
          </span>
        </div>
      </div>
    </section>
  );
};
