import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  GitCompareArrows,
  Hand,
  LayoutGrid,
  PanelLeft,
  PanelRight,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { OPPONENT_FORMATIONS, OPPONENT_LIST } from '../data/opponents';
import { TACTIC_PRESET_LIST } from '../data/prestonTactics';
import { useSimulatorStore } from '../store/useSimulatorStore';
import type { BoardMode, OpponentFormation, OpponentFormationId } from '../types/fm26';

interface TopHeaderProps {
  leftOpen: boolean;
  rightOpen: boolean;
  onToggleLeft: () => void;
  onToggleRight: () => void;
}

const MODES: { id: BoardMode; label: string; icon: React.ReactNode }[] = [
  { id: 'simulate', label: '2D 演练', icon: <Play className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: 'ip', label: '持球 IP', icon: <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: 'oop', label: '无球 OOP', icon: <Shield className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: 'morph', label: '变形透视', icon: <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" /> },
];

/** Mini 40x52 SVG pitch dot thumbnail showing exact shape of each of the 10 opponent formations */
const MiniOpponentThumb: React.FC<{ opp: OpponentFormation; active: boolean }> = ({
  opp,
  active,
}) => (
  <svg
    viewBox="0 0 40 52"
    className={`w-9 h-11 rounded-md shrink-0 border ${
      active ? 'border-rose-400/80' : 'border-[#334f7a]'
    }`}
    aria-hidden="true"
  >
    <rect x="0" y="0" width="40" height="52" fill={active ? '#1d6f3d' : '#1b5a34'} />
    <rect x="2.5" y="2.5" width="35" height="47" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.9" />
    <line x1="2.5" y1="26" x2="37.5" y2="26" stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
    {opp.players.map((p) => {
      // Map opponent top-down basePos (y=0.94 GK -> top, y=0.46 ST -> lower) nicely into 4..48
      const cx = 4 + p.basePos.x * 32;
      const cy = 6 + (1 - p.basePos.y) * 68;
      return (
        <circle
          key={p.id}
          cx={cx}
          cy={Math.min(46, Math.max(6, cy))}
          r={p.slotIndex === 0 ? 2.1 : 2.3}
          fill={p.slotIndex === 0 ? '#facc15' : active ? '#fb7185' : '#f43f5e'}
          stroke="#ffffff"
          strokeWidth="0.7"
        />
      );
    })}
  </svg>
);

export const TopHeader: React.FC<TopHeaderProps> = ({
  leftOpen,
  rightOpen,
  onToggleLeft,
  onToggleRight,
}) => {
  const appMode = useSimulatorStore((s) => s.appMode);
  const setAppMode = useSimulatorStore((s) => s.setAppMode);

  const activePresetId = useSimulatorStore((s) => s.activePresetId);
  const opponentId = useSimulatorStore((s) => s.opponentId);
  const autoAdaptOpponent = useSimulatorStore((s) => s.autoAdaptOpponent);
  const boardMode = useSimulatorStore((s) => s.boardMode);
  const selectPreset = useSimulatorStore((s) => s.selectPreset);
  const setOpponentId = useSimulatorStore((s) => s.setOpponentId);
  const toggleAutoAdaptOpponent = useSimulatorStore((s) => s.toggleAutoAdaptOpponent);
  const setBoardMode = useSimulatorStore((s) => s.setBoardMode);
  const resetCurrentPreset = useSimulatorStore((s) => s.resetCurrentPreset);

  const staticHomeFormation = useSimulatorStore((s) => s.staticHomeFormation);
  const staticAwayFormation = useSimulatorStore((s) => s.staticAwayFormation);
  const resetStaticBoard = useSimulatorStore((s) => s.resetStaticBoard);
  const clearStaticArrows = useSimulatorStore((s) => s.clearStaticArrows);

  const [oppMenuOpen, setOppMenuOpen] = useState(false);
  const oppPickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!oppMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOppMenuOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (oppPickerRef.current && !oppPickerRef.current.contains(e.target as Node)) {
        setOppMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [oppMenuOpen]);

  /** Always show 3 compact quick opponent slots + 10-formation visual picker so Reset & Sidebar toggles never clip even at 1440px */
  const visibleQuickOpponents: OpponentFormationId[] = useMemo(() => {
    const base: OpponentFormationId[] = ['4-2-3-1', '4-3-3', '5-3-2'];
    if (base.includes(opponentId)) return base;
    return [base[0], base[1], opponentId];
  }, [opponentId]);

  const activeOpp = OPPONENT_FORMATIONS[opponentId];

  return (
    <header className="shrink-0 h-12 w-full bg-[#14243e] text-[#f1f5f9] border-b border-[#0b1526] px-2.5 flex items-center justify-between gap-1.5 z-40 shadow-md">
      {/* Left: Sidebar Toggle + Preston Navy Brand + App Mode + Presets */}
      <div className="flex items-center gap-1.5 min-w-0 shrink-0">
        <button
          type="button"
          onClick={onToggleLeft}
          aria-pressed={leftOpen}
          title={leftOpen ? '收起左侧面板' : '展开左侧面板'}
          aria-label={leftOpen ? '收起左侧面板' : '展开左侧面板'}
          className={`hidden lg:inline-flex p-1.5 rounded-lg cursor-pointer transition-colors ${
            leftOpen
              ? 'bg-[#22395e] text-white'
              : 'text-[#9bb0cc] hover:text-white hover:bg-[#1d3254]'
          }`}
        >
          <PanelLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-1.5 shrink-0 pr-2 border-r border-white/12">
          <span className="font-display text-xs font-extrabold px-1.5 py-0.5 rounded-md bg-emerald-500 text-[#091812] tracking-wider shadow-xs">
            FM26
          </span>
          <h1 className="text-[12.5px] font-extrabold text-white tracking-tight whitespace-nowrap hidden min-[1760px]:block">
            普雷斯顿 3-4-2-1
          </h1>
        </div>

        {/* Mode Switcher */}
        <div
          role="group"
          aria-label="主功能模式切换"
          className="flex items-center gap-0.5 bg-[#0c1729] p-0.5 rounded-lg shrink-0 border border-white/8"
        >
          <button
            type="button"
            aria-pressed={appMode === 'fm26'}
            onClick={() => setAppMode('fm26')}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11.5px] font-bold whitespace-nowrap cursor-pointer transition-all ${
              appMode === 'fm26'
                ? 'bg-[#233d66] text-white shadow-xs'
                : 'text-[#9bb0cc] hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
            <span>FM26 模拟器</span>
          </button>
          <button
            type="button"
            aria-pressed={appMode === 'static'}
            onClick={() => setAppMode('static')}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11.5px] font-bold whitespace-nowrap cursor-pointer transition-all ${
              appMode === 'static'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-[#9bb0cc] hover:text-white'
            }`}
          >
            <Hand className="w-3.5 h-3.5" aria-hidden="true" />
            <span>静态自由板</span>
          </button>
        </div>

        {appMode === 'fm26' && (
          <div
            role="group"
            aria-label="普雷斯顿实战方案切换"
            className="hidden sm:flex items-center gap-0.5 bg-[#0c1729] p-0.5 rounded-lg shrink-0 border border-white/8"
          >
            {TACTIC_PRESET_LIST.map((preset) => {
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectPreset(preset.id)}
                  className={`px-2 py-1 rounded-md text-[11.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? 'bg-[#f7f5f0] text-[#14243e] shadow-xs'
                      : 'text-[#a5b9d4] hover:text-white'
                  }`}
                >
                  {preset.shortName}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Center & Right */}
      {appMode === 'fm26' ? (
        <>
          <div
            role="group"
            aria-label="战术板视图模式"
            className="hidden md:flex items-center gap-0.5 bg-[#0c1729] p-0.5 rounded-lg shrink-0 border border-white/8"
          >
            {MODES.map((m) => {
              const active = boardMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setBoardMode(m.id)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? m.id === 'oop'
                        ? 'bg-[#2563eb] text-white shadow-xs'
                        : 'bg-[#059669] text-white shadow-xs'
                      : 'text-[#a5b9d4] hover:text-white'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Smart Auto-Adapt Toggle */}
            <button
              type="button"
              aria-pressed={autoAdaptOpponent}
              onClick={toggleAutoAdaptOpponent}
              title="开启后，切换对手阵型会自动调整克制角色、无球阵型与 FM26 指令"
              className={`hidden xl:inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-all ${
                autoAdaptOpponent
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                  : 'bg-[#0c1729] border-white/15 text-[#9bb0cc] hover:text-white'
              }`}
            >
              <Zap className="w-3 h-3" aria-hidden="true" />
              <span>{autoAdaptOpponent ? '自动适配' : '手动'}</span>
            </button>

            {/* Quick 4 Opponents + 10-Formation Visual Popover Picker */}
            <div ref={oppPickerRef} className="relative flex items-center gap-0.5 bg-[#0c1729] p-0.5 rounded-lg border border-white/8">
              <div role="group" aria-label="快捷切换对手阵型" className="flex items-center gap-0.5">
                {visibleQuickOpponents.map((id) => {
                  const opp = OPPONENT_FORMATIONS[id];
                  const active = opponentId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setOpponentId(id);
                        setOppMenuOpen(false);
                      }}
                      className={`font-display px-2 py-1 rounded-md text-[11.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                        active
                          ? 'bg-[#dc2626] text-white shadow-xs'
                          : 'text-[#a5b9d4] hover:text-white'
                      }`}
                    >
                      {opp.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                aria-expanded={oppMenuOpen}
                aria-label="展开全部 10 套对手阵型"
                onClick={() => setOppMenuOpen((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-extrabold whitespace-nowrap cursor-pointer transition-all ${
                  oppMenuOpen
                    ? 'bg-[#2a4a7a] text-white'
                    : 'bg-[#1b3155] text-[#bfdbfe] hover:bg-[#25416e] hover:text-white'
                }`}
              >
                <span>全部 10 阵</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${oppMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {/* 10-Opponent Visual Formation Grid Popover */}
              {oppMenuOpen && (
                <div
                  role="dialog"
                  aria-label="选择对手阵型（10 套主流实战阵型）"
                  className="animate-fade-slide absolute right-0 top-[calc(100%+8px)] w-[460px] max-w-[92vw] rounded-2xl bg-[#14243e] border border-[#2d4873] shadow-2xl p-3 z-50"
                >
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
                    <div>
                      <div className="text-xs font-extrabold text-white">
                        选择对手阵型（10 套主流实战阵型）
                      </div>
                      <div className="text-[11px] text-[#9bb0cc] mt-0.5">
                        当前：{activeOpp.label} · {activeOpp.styleTag}（{autoAdaptOpponent ? '点击即自动适配克制战术' : '手动保留当前角色'}）
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold">
                      ESC 关闭
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 max-h-[65vh] overflow-y-auto panel-scroll pr-0.5">
                    {OPPONENT_LIST.map((opp) => {
                      const active = opponentId === opp.id;
                      return (
                        <button
                          key={opp.id}
                          type="button"
                          onClick={() => {
                            setOpponentId(opp.id);
                            setOppMenuOpen(false);
                          }}
                          className={`flex items-center gap-2.5 p-2 rounded-xl border text-left cursor-pointer transition-all ${
                            active
                              ? 'bg-[#21385e] border-rose-400/80 ring-1 ring-rose-400/40'
                              : 'bg-[#0e1b30] border-white/8 hover:bg-[#1a2f52] hover:border-white/20'
                          }`}
                        >
                          <MiniOpponentThumb opp={opp} active={active} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-display text-sm font-extrabold text-white tracking-wide">
                                {opp.label}
                              </span>
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                                  active
                                    ? 'bg-rose-500 text-white'
                                    : 'bg-white/10 text-[#bfd2ea]'
                                }`}
                              >
                                {opp.styleTag}
                              </span>
                            </div>
                            <p className="text-[10.5px] text-[#9bb0cc] leading-snug line-clamp-2 mt-0.5">
                              {opp.summary}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={resetCurrentPreset}
              title="重置当前方案默认配置"
              aria-label="重置当前方案默认配置"
              className="p-1.5 rounded-lg text-[#9bb0cc] hover:text-white hover:bg-[#22395e] cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleRight}
              aria-pressed={rightOpen}
              title={rightOpen ? '收起右侧对位分析栏' : '展开右侧对位分析栏'}
              aria-label={rightOpen ? '收起右侧对位分析栏' : '展开右侧对位分析栏'}
              className={`hidden lg:inline-flex p-1.5 rounded-lg cursor-pointer transition-colors ${
                rightOpen
                  ? 'bg-[#22395e] text-white'
                  : 'text-[#9bb0cc] hover:text-white hover:bg-[#1d3254]'
              }`}
            >
              <PanelRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </>
      ) : (
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg bg-[#0c1729] border border-white/10 text-xs font-bold">
            <span className="text-white">我方 {staticHomeFormation}</span>
            <span className="text-[#8ba1bf] font-display">VS</span>
            <span className="text-rose-400">对手 {staticAwayFormation}</span>
            <span className="text-[11px] font-medium text-[#9bb0cc] pl-1.5 border-l border-white/15">
              直接拖动任意球员与足球
            </span>
          </div>

          <button
            type="button"
            onClick={clearStaticArrows}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#22395e] hover:bg-[#2b4775] text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>清线条</span>
          </button>

          <button
            type="button"
            onClick={resetStaticBoard}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>复位站位</span>
          </button>
        </div>
      )}
    </header>
  );
};
