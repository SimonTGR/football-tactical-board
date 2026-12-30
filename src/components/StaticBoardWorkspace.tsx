import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Download,
  Eye,
  EyeOff,
  Grid3X3,
  Hand,
  MoveUpRight,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Undo2,
} from 'lucide-react';
import { STATIC_FORMATION_LIST } from '../data/staticFormations';
import { clamp01, computeArrowHead, normToSvg, PITCH } from '../engine/pitchCoords';
import { useSimulatorStore } from '../store/useSimulatorStore';
import type { Point, StaticBoardTool } from '../types/fm26';
import { FreshPitchSvg } from './FreshPitchSvg';

const QUICK_ROLE_CODES = [
  'BGK', 'SK', 'LGK',
  'CB', 'BCB', 'WCB', 'OCB', 'SCB', 'CCB',
  'FB', 'WB', 'AWB', 'IWB', 'HFB', 'PFB', 'HWB',
  'DM', 'DLP', 'BBM', 'BBP', 'SDM', 'PDM', 'WCDM',
  'CM', 'CHM', 'MP', 'AP', 'AM', 'SS', 'FR',
  'W', 'IW', 'IF', 'TW', 'CFD', 'DLF', 'CHF', 'P', 'TF', 'COCF',
];

const TOOLS: { id: StaticBoardTool; label: string; icon: React.ReactNode; activeCls: string }[] = [
  {
    id: 'drag',
    label: '自由拖动',
    icon: <Hand className="w-3.5 h-3.5" aria-hidden="true" />,
    activeCls: 'bg-slate-900 text-white shadow-xs',
  },
  {
    id: 'pass',
    label: '传球实线',
    icon: <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />,
    activeCls: 'bg-amber-500 text-white shadow-xs',
  },
  {
    id: 'run',
    label: '跑位虚线',
    icon: <MoveUpRight className="w-3.5 h-3.5" aria-hidden="true" />,
    activeCls: 'bg-emerald-600 text-white shadow-xs',
  },
  {
    id: 'defend',
    label: '压迫/补位',
    icon: <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />,
    activeCls: 'bg-blue-600 text-white shadow-xs',
  },
];

interface StaticBoardWorkspaceProps {
  leftOpen: boolean;
}

export const StaticBoardWorkspace: React.FC<StaticBoardWorkspaceProps> = ({ leftOpen }) => {
  const staticHomeFormation = useSimulatorStore((s) => s.staticHomeFormation);
  const staticAwayFormation = useSimulatorStore((s) => s.staticAwayFormation);
  const staticHomeTokens = useSimulatorStore((s) => s.staticHomeTokens);
  const staticAwayTokens = useSimulatorStore((s) => s.staticAwayTokens);
  const staticBall = useSimulatorStore((s) => s.staticBall);
  const staticArrows = useSimulatorStore((s) => s.staticArrows);
  const staticTool = useSimulatorStore((s) => s.staticTool);
  const staticShowAway = useSimulatorStore((s) => s.staticShowAway);
  const staticShowZones = useSimulatorStore((s) => s.staticShowZones);
  const selectedStaticTokenId = useSimulatorStore((s) => s.selectedStaticTokenId);

  const setStaticHomeFormation = useSimulatorStore((s) => s.setStaticHomeFormation);
  const setStaticAwayFormation = useSimulatorStore((s) => s.setStaticAwayFormation);
  const moveStaticToken = useSimulatorStore((s) => s.moveStaticToken);
  const updateStaticTokenMeta = useSimulatorStore((s) => s.updateStaticTokenMeta);
  const moveStaticBall = useSimulatorStore((s) => s.moveStaticBall);
  const setStaticTool = useSimulatorStore((s) => s.setStaticTool);
  const addStaticArrow = useSimulatorStore((s) => s.addStaticArrow);
  const undoStaticArrow = useSimulatorStore((s) => s.undoStaticArrow);
  const clearStaticArrows = useSimulatorStore((s) => s.clearStaticArrows);
  const toggleStaticShowAway = useSimulatorStore((s) => s.toggleStaticShowAway);
  const toggleStaticShowZones = useSimulatorStore((s) => s.toggleStaticShowZones);
  const setSelectedStaticTokenId = useSimulatorStore((s) => s.setSelectedStaticTokenId);
  const resetStaticBoard = useSimulatorStore((s) => s.resetStaticBoard);
  const notify = useSimulatorStore((s) => s.notify);
  const announce = useSimulatorStore((s) => s.announce);

  const svgRef = useRef<SVGSVGElement>(null);

  // Active token or ball drag state (uses pointer capture + grab offset + 4px click threshold)
  const dragRef = useRef<{
    target: 'ball' | string;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    offsetX: number;
    offsetY: number;
    moved: boolean;
  } | null>(null);

  const [draggingId, setDraggingId] = useState<string | null>(null);

  // Active arrow drawing preview
  const [draftArrow, setDraftArrow] = useState<{ from: Point; to: Point } | null>(null);

  const selectedToken = useMemo(() => {
    if (!selectedStaticTokenId) return null;
    return (
      staticHomeTokens.find((t) => t.id === selectedStaticTokenId) ??
      staticAwayTokens.find((t) => t.id === selectedStaticTokenId) ??
      null
    );
  }, [selectedStaticTokenId, staticHomeTokens, staticAwayTokens]);

  const clientToNorm = (clientX: number, clientY: number): Point | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const svgPt = pt.matrixTransform(ctm.inverse());
    const nx = (svgPt.x - PITCH.FIELD_LEFT) / PITCH.FIELD_W;
    const ny = (PITCH.FIELD_BOTTOM - svgPt.y) / PITCH.FIELD_H;
    return {
      x: clamp01(nx, 0.03, 0.97),
      y: clamp01(ny, 0.03, 0.97),
    };
  };

  const handleTokenPointerDown = (
    e: React.PointerEvent<SVGGElement>,
    targetId: 'ball' | string,
    currentPos: Point
  ) => {
    if (staticTool !== 'drag' || e.button !== 0) return;
    e.stopPropagation();
    const pointerNorm = clientToNorm(e.clientX, e.clientY);
    if (!pointerNorm) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      target: targetId,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      offsetX: currentPos.x - pointerNorm.x,
      offsetY: currentPos.y - pointerNorm.y,
      moved: false,
    };
  };

  const handleTokenPointerMove = (e: React.PointerEvent<SVGGElement>) => {
    const d = dragRef.current;
    if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;

    if (!d.moved) {
      const dist = Math.hypot(e.clientX - d.startClientX, e.clientY - d.startClientY);
      if (dist < 4) return;
      d.moved = true;
      setDraggingId(d.target);
    }

    const pointerNorm = clientToNorm(e.clientX, e.clientY);
    if (!pointerNorm) return;
    const next: Point = {
      x: clamp01(pointerNorm.x + d.offsetX, 0.035, 0.965),
      y: clamp01(pointerNorm.y + d.offsetY, 0.035, 0.965),
    };

    if (d.target === 'ball') moveStaticBall(next);
    else moveStaticToken(d.target, next);
  };

  const handleTokenPointerUp = (
    e: React.PointerEvent<SVGGElement>,
    targetId: 'ball' | string,
    labelForSr: string
  ) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    if (!d.moved && targetId !== 'ball') {
      setSelectedStaticTokenId(targetId);
    } else if (d.moved) {
      announce(`${labelForSr} 已移动到新位置`);
    }
    dragRef.current = null;
    setDraggingId(null);
  };

  const handleLostPointerCapture = () => {
    dragRef.current = null;
    setDraggingId(null);
  };

  const handleTokenKeyDown = (
    e: React.KeyboardEvent<SVGGElement>,
    targetId: 'ball' | string,
    currentPos: Point,
    labelForSr: string
  ) => {
    const step = e.shiftKey ? 0.05 : 0.02;
    let dx = 0;
    let dy = 0;
    if (e.key === 'ArrowLeft') dx = -step;
    else if (e.key === 'ArrowRight') dx = step;
    else if (e.key === 'ArrowUp') dy = step;
    else if (e.key === 'ArrowDown') dy = -step;
    else if ((e.key === 'Enter' || e.key === ' ') && targetId !== 'ball') {
      e.preventDefault();
      setSelectedStaticTokenId(targetId);
      return;
    } else {
      return;
    }
    e.preventDefault();
    const next: Point = {
      x: clamp01(currentPos.x + dx, 0.035, 0.965),
      y: clamp01(currentPos.y + dy, 0.035, 0.965),
    };
    if (targetId === 'ball') moveStaticBall(next);
    else moveStaticToken(targetId, next);
    const dir = dx < 0 ? '向左' : dx > 0 ? '向右' : dy > 0 ? '向上' : '向下';
    announce(`${labelForSr} ${dir}移动`);
  };

  // Pitch Arrow Drawing Handlers
  const handlePitchPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    if (staticTool === 'drag') {
      setSelectedStaticTokenId(null);
      return;
    }
    const pt = clientToNorm(e.clientX, e.clientY);
    if (!pt) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraftArrow({ from: pt, to: pt });
  };

  const handlePitchPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draftArrow || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const pt = clientToNorm(e.clientX, e.clientY);
    if (!pt) return;
    setDraftArrow({ ...draftArrow, to: pt });
  };

  const handlePitchPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draftArrow) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const a = normToSvg(draftArrow.from);
    const b = normToSvg(draftArrow.to);
    if (Math.hypot(b.x - a.x, b.y - a.y) > 20 && staticTool !== 'drag') {
      addStaticArrow({
        kind: staticTool,
        from: draftArrow.from,
        to: draftArrow.to,
      });
    }
    setDraftArrow(null);
  };

  // Export crisp high-res PNG of the static tactical board
  const handleExportPng = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = PITCH.WIDTH * 2;
      canvas.height = PITCH.HEIGHT * 2;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(2, 2);
        ctx.drawImage(img, 0, 0);
        const link = document.createElement('a');
        link.download = `tactical-board-${staticHomeFormation}-vs-${staticAwayFormation}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        notify('高清静态战术图已导出为 PNG！');
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const renderArrow = (
    kind: 'pass' | 'run' | 'defend',
    fromNorm: Point,
    toNorm: Point,
    key: string,
    isDraft = false
  ) => {
    const a = normToSvg(fromNorm);
    const b = normToSvg(toNorm);
    if (Math.hypot(b.x - a.x, b.y - a.y) < 14) return null;
    const head = computeArrowHead(a.x, a.y, b.x, b.y, 16);
    const color =
      kind === 'pass' ? '#FDE047' : kind === 'run' ? '#FFFFFF' : '#60A5FA';
    const dashed = kind !== 'pass' ? '10 6' : undefined;

    return (
      <g key={key} opacity={isDraft ? 0.78 : 1} filter="url(#static-arrow-shadow)">
        <line
          x1={a.x}
          y1={a.y}
          x2={head.shaftEndX}
          y2={head.shaftEndY}
          stroke={color}
          strokeWidth={4.4}
          strokeDasharray={dashed}
          strokeLinecap="round"
        />
        <polygon points={head.polygon} fill={color} />
      </g>
    );
  };

  return (
    <div className="flex-1 min-h-0 w-full flex overflow-hidden">
      {/* Left Clean Studio Control Panel for Static Free Tactical Board */}
      <aside
        className={`${
          leftOpen ? 'flex' : 'hidden'
        } w-[296px] xl:w-[318px] shrink-0 h-full min-h-0 panel-surface border-r flex-col overflow-hidden`}
      >
        <div className="px-3.5 py-3 border-b border-[#ccc7bc] bg-[#e5e1d8] shrink-0">
          <h2 className="text-[13px] font-extrabold text-[#14243e]">
            纯静态自由战术板
          </h2>
          <p className="text-[11px] text-[#4e5d73] mt-0.5">
            一键生成两队常见阵型，直接拖拽任意球员/足球或画传跑箭头
          </p>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-3.5 py-3.5 space-y-4">
          {/* Interactive Tools */}
          <section className="space-y-2">
            <div className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
              球场交互工具
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {TOOLS.map((t) => {
                const active = staticTool === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStaticTool(t.id)}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                      active
                        ? t.activeCls
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                    }`}
                  >
                    {t.icon}
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={undoStaticArrow}
                disabled={staticArrows.length === 0}
                className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 text-[11px] font-semibold cursor-pointer"
              >
                <Undo2 className="w-3 h-3" aria-hidden="true" />
                撤销线
              </button>
              <button
                type="button"
                onClick={clearStaticArrows}
                disabled={staticArrows.length === 0}
                className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 text-[11px] font-semibold cursor-pointer"
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" />
                清线条
              </button>
              <button
                type="button"
                onClick={handleExportPng}
                className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
              >
                <Download className="w-3 h-3" aria-hidden="true" />
                存PNG
              </button>
            </div>
          </section>

          {/* One-Click Home Formations */}
          <section className="space-y-2 pt-3 border-t border-slate-200/80">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-900">
                我方默认阵型（白队 · 向上攻 ▲）
              </span>
              <span className="font-display text-xs font-extrabold text-emerald-700">
                {staticHomeFormation}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {STATIC_FORMATION_LIST.map((f) => {
                const active = staticHomeFormation === f.id;
                return (
                  <button
                    key={`home-${f.id}`}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStaticHomeFormation(f.id)}
                    className={`px-2.5 py-2 rounded-xl border text-left cursor-pointer transition-all ${
                      active
                        ? 'bg-[#047857] border-[#047857] text-white shadow-xs'
                        : 'bg-[#f7f5f0] border-[#cfc9be] hover:border-[#047857] hover:bg-[#edf7f1] text-[#14243e]'
                    }`}
                  >
                    <div className="font-display text-sm font-extrabold leading-none">
                      {f.label}
                    </div>
                    <div
                      className={`text-[10px] mt-0.5 ${
                        active ? 'text-emerald-100' : 'text-slate-400'
                      }`}
                    >
                      {f.shortTag}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* One-Click Away Formations */}
          <section className="space-y-2 pt-3 border-t border-slate-200/80">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-rose-700">
                对手默认阵型（红队 · 向下攻 ↓）
              </span>
              <button
                type="button"
                aria-pressed={staticShowAway}
                onClick={toggleStaticShowAway}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-bold cursor-pointer ${
                  staticShowAway
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {staticShowAway ? (
                  <>
                    <Eye className="w-3 h-3" aria-hidden="true" />
                    显示中
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3 h-3" aria-hidden="true" />
                    已隐藏
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {STATIC_FORMATION_LIST.map((f) => {
                const active = staticShowAway && staticAwayFormation === f.id;
                return (
                  <button
                    key={`away-${f.id}`}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStaticAwayFormation(f.id)}
                    className={`px-2.5 py-2 rounded-xl border text-left cursor-pointer transition-all ${
                      active
                        ? 'bg-[#dc2626] border-[#dc2626] text-white shadow-xs'
                        : 'bg-[#f7f5f0] border-[#cfc9be] hover:border-[#dc2626] hover:bg-[#fdf2f4] text-[#14243e]'
                    }`}
                  >
                    <div className="font-display text-sm font-extrabold leading-none">
                      {f.label}
                    </div>
                    <div
                      className={`text-[10px] mt-0.5 ${
                        active ? 'text-rose-100' : 'text-slate-400'
                      }`}
                    >
                      {f.shortTag}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Selected Token Quick Editor */}
          {selectedToken && (
            <section className="p-3 rounded-xl bg-[#e5e1d8] border border-[#ccc7bc] space-y-2.5 animate-fade-slide">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">
                  编辑选中球员（{selectedToken.team === 'home' ? '我方' : '对手'}）
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedStaticTokenId(null)}
                  className="text-[11px] font-semibold text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  取消
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="static-token-code"
                    className="block text-[10px] font-bold text-slate-500 mb-1"
                  >
                    棋子简码 (FM26)
                  </label>
                  <input
                    id="static-token-code"
                    type="text"
                    maxLength={5}
                    value={selectedToken.code}
                    onChange={(e) =>
                      updateStaticTokenMeta(
                        selectedToken.id,
                        e.target.value.toUpperCase(),
                        selectedToken.labelZh
                      )
                    }
                    className="w-full px-2 py-1 rounded-lg bg-[#f7f5f0] border border-[#c4bfb3] text-xs font-display font-extrabold text-[#14243e]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="static-token-label"
                    className="block text-[10px] font-bold text-slate-500 mb-1"
                  >
                    底部中文名称
                  </label>
                  <input
                    id="static-token-label"
                    type="text"
                    maxLength={8}
                    value={selectedToken.labelZh}
                    onChange={(e) =>
                      updateStaticTokenMeta(
                        selectedToken.id,
                        selectedToken.code,
                        e.target.value
                      )
                    }
                    className="w-full px-2 py-1 rounded-lg bg-[#f7f5f0] border border-[#c4bfb3] text-xs font-semibold text-[#14243e]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                {QUICK_ROLE_CODES.map((rc) => (
                  <button
                    key={rc}
                    type="button"
                    onClick={() =>
                      updateStaticTokenMeta(selectedToken.id, rc, selectedToken.labelZh)
                    }
                    className={`font-display px-1.5 py-0.5 rounded text-[10.5px] font-bold cursor-pointer ${
                      selectedToken.code === rc
                        ? 'bg-[#047857] text-white'
                        : 'bg-[#f7f5f0] border border-[#ccc7bc] text-[#35455c] hover:border-[#047857]'
                    }`}
                  >
                    {rc}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-400">
                提示：直接拖动棋子摆阵；选中时按方向键（Shift 加速）可微调站位。
              </p>
            </section>
          )}
        </div>
      </aside>

      {/* Center Oversized Vivid Sunlit Fresh-Green Static Draggable Pitch */}
      <section className="stage-backdrop relative flex-1 min-w-0 h-full min-h-0 flex flex-col items-center justify-between px-3 py-2.5 overflow-hidden">
        <div className="relative flex-1 min-h-0 w-full flex items-center justify-center">
          {/* Quick Floating Overlay Controls */}
          <div className="glass-dock absolute top-1 right-1 z-20 rounded-xl p-1 flex flex-col gap-1">
            <button
              type="button"
              aria-pressed={staticShowZones}
              onClick={toggleStaticShowZones}
              title="切换 5 通道肋部网格"
              aria-label="切换 5 通道肋部网格"
              className={`p-2 rounded-lg cursor-pointer transition-colors ${
                staticShowZones
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Grid3X3 className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-pressed={staticShowAway}
              onClick={toggleStaticShowAway}
              title="显示/隐藏对手阵型"
              aria-label="显示或隐藏对手阵型"
              className={`p-2 rounded-lg cursor-pointer transition-colors ${
                staticShowAway
                  ? 'bg-rose-50 text-rose-600'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {staticShowAway ? (
                <Eye className="w-4 h-4" aria-hidden="true" />
              ) : (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={resetStaticBoard}
              title="复位双方默认站位"
              aria-label="复位双方默认站位"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Pitch Frame — architectural warm-stone border frame */}
          <div
            className="relative h-full max-w-full rounded-2xl overflow-hidden shadow-[0_20px_48px_rgba(20,36,62,0.22),0_4px_12px_rgba(20,36,62,0.10)] ring-[3px] ring-[#c4bfb3]"
            style={{
              aspectRatio: `${PITCH.WIDTH} / ${PITCH.HEIGHT}`,
              backgroundColor: '#259B43',
            }}
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${PITCH.WIDTH} ${PITCH.HEIGHT}`}
              onPointerDown={handlePitchPointerDown}
              onPointerMove={handlePitchPointerMove}
              onPointerUp={handlePitchPointerUp}
              className={`w-full h-full block select-none ${
                staticTool !== 'drag' ? 'cursor-crosshair touch-none' : ''
              }`}
              role="img"
              aria-label="纯静态自由拖拽竖版足球战术板"
            >
              <defs>
                <filter id="static-disc-shadow" x="-35%" y="-35%" width="170%" height="170%">
                  <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#072811" floodOpacity="0.42" />
                </filter>
                <filter id="static-arrow-shadow" x="-25%" y="-25%" width="150%" height="150%">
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

              <FreshPitchSvg showZones={staticShowZones} />

              {/* Drawn Arrows Layer */}
              <g className="pointer-events-none">
                {staticArrows.map((a) => renderArrow(a.kind, a.from, a.to, a.id))}
                {draftArrow &&
                  staticTool !== 'drag' &&
                  renderArrow(staticTool, draftArrow.from, draftArrow.to, 'draft', true)}
              </g>

              {/* Draggable Away Team Tokens (Crimson Red) */}
              {staticShowAway && (
                <g>
                  {staticAwayTokens.map((tok) => {
                    const p = normToSvg(tok.pos);
                    const isSelected = selectedStaticTokenId === tok.id;
                    const isDragging = draggingId === tok.id;
                    const tagW = Math.max(54, tok.labelZh.length * 12.5 + 16);

                    return (
                      <g
                        key={tok.id}
                        transform={`translate(${p.x}, ${p.y})`}
                        onPointerDown={(e) => handleTokenPointerDown(e, tok.id, tok.pos)}
                        onPointerMove={handleTokenPointerMove}
                        onPointerUp={(e) =>
                          handleTokenPointerUp(e, tok.id, `对手 ${tok.code} ${tok.labelZh}`)
                        }
                        onLostPointerCapture={handleLostPointerCapture}
                        onKeyDown={(e) =>
                          handleTokenKeyDown(e, tok.id, tok.pos, `对手 ${tok.code} ${tok.labelZh}`)
                        }
                        role="button"
                        tabIndex={0}
                        aria-label={`对手 ${tok.code} ${tok.labelZh}，可拖动或使用方向键移动`}
                        className={`drag-token outline-none ${
                          staticTool === 'drag'
                            ? isDragging
                              ? 'cursor-grabbing'
                              : 'cursor-grab'
                            : 'pointer-events-none'
                        }`}
                      >
                        {isSelected && (
                          <circle
                            r={36}
                            fill="rgba(250, 204, 21, 0.25)"
                            stroke="#FDE047"
                            strokeWidth={3.2}
                          />
                        )}
                        <circle
                          r={27.5}
                          fill={tok.isGk ? '#334155' : '#DC2626'}
                          stroke="#FFFFFF"
                          strokeWidth={3.2}
                          filter="url(#static-disc-shadow)"
                        />
                        <text
                          y={1}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#FFFFFF"
                          fontSize={tok.code.length >= 4 ? 15.5 : 19}
                          fontWeight={800}
                          className="font-display"
                        >
                          {tok.code}
                        </text>
                        <g transform="translate(0, 38)">
                          <rect
                            x={-tagW / 2}
                            y={-10}
                            width={tagW}
                            height={20}
                            rx={10}
                            fill="rgba(127, 29, 29, 0.88)"
                            stroke="rgba(255,255,255,0.28)"
                            strokeWidth={1}
                          />
                          <text
                            y={0.6}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill="#FFFFFF"
                            fontSize={11.5}
                            fontWeight={700}
                          >
                            {tok.labelZh}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Draggable Home Team Tokens (Crisp White & Gold GK) */}
              <g>
                {staticHomeTokens.map((tok) => {
                  const p = normToSvg(tok.pos);
                  const isSelected = selectedStaticTokenId === tok.id;
                  const isDragging = draggingId === tok.id;
                  const tagW = Math.max(56, tok.labelZh.length * 13 + 16);

                  return (
                    <g
                      key={tok.id}
                      transform={`translate(${p.x}, ${p.y})`}
                      onPointerDown={(e) => handleTokenPointerDown(e, tok.id, tok.pos)}
                      onPointerMove={handleTokenPointerMove}
                      onPointerUp={(e) =>
                        handleTokenPointerUp(e, tok.id, `我方 ${tok.code} ${tok.labelZh}`)
                      }
                      onLostPointerCapture={handleLostPointerCapture}
                      onKeyDown={(e) =>
                        handleTokenKeyDown(e, tok.id, tok.pos, `我方 ${tok.code} ${tok.labelZh}`)
                      }
                      role="button"
                      tabIndex={0}
                      aria-label={`我方 ${tok.code} ${tok.labelZh}，可拖动或使用方向键移动`}
                      className={`drag-token outline-none ${
                        staticTool === 'drag'
                          ? isDragging
                            ? 'cursor-grabbing'
                            : 'cursor-grab'
                          : 'pointer-events-none'
                      }`}
                    >
                      {isSelected && (
                        <circle
                          r={38}
                          fill="rgba(250, 204, 21, 0.28)"
                          stroke="#FDE047"
                          strokeWidth={3.5}
                        />
                      )}
                      <circle
                        r={29.5}
                        fill={tok.isGk ? '#F4C430' : '#F2F5F0'}
                        stroke="#15231C"
                        strokeWidth={3.6}
                        filter="url(#static-disc-shadow)"
                      />
                      <text
                        y={1}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#0F172A"
                        fontSize={tok.code.length >= 4 ? 16.5 : 20.5}
                        fontWeight={800}
                        className="font-display"
                      >
                        {tok.code}
                      </text>
                      <g transform="translate(0, 40)">
                        <rect
                          x={-tagW / 2}
                          y={-10.5}
                          width={tagW}
                          height={21}
                          rx={10.5}
                          fill="rgba(9, 25, 15, 0.86)"
                          stroke="rgba(255,255,255,0.3)"
                          strokeWidth={1.1}
                        />
                        <text
                          y={0.6}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#FFFFFF"
                          fontSize={12}
                          fontWeight={700}
                        >
                          {tok.labelZh}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </g>

              {/* Draggable Football */}
              {(() => {
                const bp = normToSvg(staticBall);
                return (
                  <g
                    transform={`translate(${bp.x}, ${bp.y})`}
                    onPointerDown={(e) => handleTokenPointerDown(e, 'ball', staticBall)}
                    onPointerMove={handleTokenPointerMove}
                    onPointerUp={(e) => handleTokenPointerUp(e, 'ball', '足球')}
                    onLostPointerCapture={handleLostPointerCapture}
                    onKeyDown={(e) => handleTokenKeyDown(e, 'ball', staticBall, '足球')}
                    role="button"
                    tabIndex={0}
                    aria-label="足球，可自由拖动或使用方向键移动"
                    className={`drag-token outline-none ${
                      staticTool === 'drag'
                        ? draggingId === 'ball'
                          ? 'cursor-grabbing'
                          : 'cursor-grab'
                        : 'pointer-events-none'
                    }`}
                  >
                    <circle
                      r={16}
                      fill="#FFFFFF"
                      stroke="#0F172A"
                      strokeWidth={2.2}
                      filter="url(#static-disc-shadow)"
                    />
                    <polygon points="0,-6.2 5.8,-1.9 3.6,5.1 -3.6,5.1 -5.8,-1.9" fill="#0F172A" />
                    <g stroke="#0F172A" strokeWidth={1.3}>
                      <line x1={0} y1={-6.2} x2={0} y2={-14.5} />
                      <line x1={5.8} y1={-1.9} x2={13.8} y2={-4.4} />
                      <line x1={3.6} y1={5.1} x2={8.6} y2={11.8} />
                      <line x1={-3.6} y1={5.1} x2={-8.6} y2={11.8} />
                      <line x1={-5.8} y1={-1.9} x2={-13.8} y2={-4.4} />
                    </g>
                  </g>
                );
              })()}
            </svg>
          </div>
        </div>

        {/* Clean Bottom Status Hint Bar */}
        <div className="glass-dock rounded-2xl px-4 py-1.5 mt-2 shrink-0 flex items-center gap-3 text-[11.5px] text-slate-600">
          <span className="font-bold text-emerald-700">
            {staticTool === 'drag' ? '自由拖拽模式' : '画线演示模式'}
          </span>
          <span className="text-slate-300">|</span>
          <span>
            {staticTool === 'drag'
              ? '按住任意球员或足球即可自由拖动 · 单击棋子可修改角色简称'
              : '在草坪上按住拖拽即可画出战术箭头 · 切回「自由拖动」可移动球员'}
          </span>
        </div>
      </section>
    </div>
  );
};
