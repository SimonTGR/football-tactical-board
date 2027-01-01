import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Hand,
  LayoutGrid,
  PanelLeft,
  PanelRight,
  Play,
  RotateCcw,
  Trash2,
  Zap,
} from 'lucide-react';
import { DefenseLineIcon, FootballIcon } from './TacticPhaseIcons';
import { COMMON_DUAL_PHASE_COMBOS } from '../data/modernPressing';
import { OPPONENT_FORMATIONS, OPPONENT_LIST } from '../data/opponents';
import { TACTIC_PRESET_LIST } from '../data/prestonTactics';
import { describeDynamicAttackShape } from '../engine/simulator';
import { useSimulatorStore } from '../store/useSimulatorStore';
import type { BoardMode, OpponentFormation, OpponentFormationId } from '../types/fm26';

interface TopHeaderProps {
  leftOpen: boolean;
  rightOpen: boolean;
  onToggleLeft: () => void;
  onToggleRight: () => void;
}

const MODES: { id: BoardMode; label: string; tip: string; icon: React.ReactNode }[] = [
  { id: 'ip', label: '持球 IP', tip: '持球阶段（In Possession）：我方阵地战变阵形态 vs 对手防守阵型', icon: <FootballIcon className="w-3.5 h-3.5" /> },
  { id: 'oop', label: '无球 OOP', tip: '无球阶段（Out of Possession）：对手攻入我方半场 vs 我方防守阵型', icon: <DefenseLineIcon className="w-3.5 h-3.5" /> },
  { id: 'simulate', label: '2D 演练', tip: '动态演示从后场出球、推进、破阵到丢球退防的全流程跑位', icon: <Play className="w-3.5 h-3.5" aria-hidden="true" /> },
];

/** Mini 40x52 SVG pitch dot thumbnail showing exact shape of each of the 12 opponent formations */
const MiniOpponentThumb: React.FC<{ opp: OpponentFormation; active: boolean }> = ({
  opp,
  active,
}) => (
  <svg
    viewBox="0 0 40 52"
    className={`w-9 h-11 rounded-md shrink-0 border shadow-2xs ${
      active ? 'border-[#1e293b]' : 'border-[#b9c9bc]'
    }`}
    aria-hidden="true"
  >
    <rect x="0" y="0" width="40" height="52" fill={active ? '#1f8a48' : '#25964f'} />
    <rect
      x="2.5"
      y="2.5"
      width="35"
      height="47"
      fill="none"
      stroke="rgba(255,255,255,0.52)"
      strokeWidth="0.9"
    />
    <line
      x1="2.5"
      y1="26"
      x2="37.5"
      y2="26"
      stroke="rgba(255,255,255,0.42)"
      strokeWidth="0.8"
    />
    {opp.players.map((p) => {
      const cx = 4 + p.basePos.x * 32;
      const cy = 6 + (1 - p.basePos.y) * 68;
      return (
        <circle
          key={p.id}
          cx={cx}
          cy={Math.min(46, Math.max(6, cy))}
          r={p.slotIndex === 0 ? 2.1 : 2.35}
          fill={p.slotIndex === 0 ? '#facc15' : '#e11d48'}
          stroke="#ffffff"
          strokeWidth="0.75"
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
  const tactic = useSimulatorStore((s) => s.tactic);
  const opponentId = useSimulatorStore((s) => s.opponentId);
  const opponentOopId = useSimulatorStore((s) => s.opponentOopId);
  const autoAdaptOpponent = useSimulatorStore((s) => s.autoAdaptOpponent);
  const boardMode = useSimulatorStore((s) => s.boardMode);
  const selectPreset = useSimulatorStore((s) => s.selectPreset);
  const setOpponentId = useSimulatorStore((s) => s.setOpponentId);
  const setOpponentDual = useSimulatorStore((s) => s.setOpponentDual);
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

  /** Always show 3 compact quick opponent slots + 12-formation visual picker so all buttons stay unclipped */
  const visibleQuickOpponents: OpponentFormationId[] = useMemo(() => {
    const base: OpponentFormationId[] = ['4-2-3-1', '4-3-3', '5-2-3'];
    if (base.includes(opponentId)) return base;
    return [base[0], base[1], opponentId];
  }, [opponentId]);

  const activeOpp = OPPONENT_FORMATIONS[opponentId];
  const activeOppOop = OPPONENT_FORMATIONS[opponentOopId];
  const isSplitOpp = opponentOopId !== opponentId;
  const attackCode = useMemo(
    () => describeDynamicAttackShape(tactic).attackShape.split(' ')[0],
    [tactic]
  );
  const oopCode = tactic.oopFormationName.split(' ')[0];

  return (
    <header className="shrink-0 h-12 w-full bg-[#f3efe7] text-[#1c252c] border-b border-[#d2ccc0] px-2.5 flex items-center justify-between gap-1.5 z-40 shadow-[0_1px_8px_rgba(32,36,42,0.05)]">
      {/* Left: Sidebar Toggle + Warm Brand + App Mode + Presets */}
      <div className="flex items-center gap-1.5 min-w-0 shrink-0">
        <button
          type="button"
          onClick={onToggleLeft}
          aria-pressed={leftOpen}
          title={leftOpen ? '收起左侧面板' : '展开左侧面板'}
          aria-label={leftOpen ? '收起左侧面板' : '展开左侧面板'}
          className={`hidden lg:inline-flex p-1.5 rounded-lg cursor-pointer transition-colors ${
            leftOpen
              ? 'bg-[#e4dfd4] text-[#1c252c]'
              : 'text-[#626e7b] hover:text-[#1c252c] hover:bg-[#e8e3d9]'
          }`}
        >
          <PanelLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-1.5 shrink-0 pr-2 border-r border-[#d5cfc2]">
          <span className="font-display text-xs font-extrabold px-1.5 py-0.5 rounded-md bg-[#047857] text-white tracking-wider shadow-2xs">
            FM26
          </span>
          <h1 className="text-[12.5px] font-extrabold text-[#1c252c] tracking-tight whitespace-nowrap hidden min-[1760px]:block">
            普雷斯顿 3-4-2-1
          </h1>
        </div>

        {/* Mode Switcher */}
        <div
          role="group"
          aria-label="主功能模式切换"
          className="flex items-center gap-0.5 bg-[#e5e0d5] p-0.5 rounded-lg shrink-0 border border-[#d6d0c4]"
        >
          <button
            type="button"
            aria-pressed={appMode === 'fm26'}
            onClick={() => setAppMode('fm26')}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11.5px] font-extrabold whitespace-nowrap cursor-pointer transition-all ${
              appMode === 'fm26'
                ? 'bg-[#fbf9f5] text-[#1c252c] shadow-xs ring-1 ring-[#1c252c]/10'
                : 'text-[#5a6675] hover:text-[#1c252c]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
            <span>FM26 模拟器</span>
          </button>
          <button
            type="button"
            aria-pressed={appMode === 'static'}
            onClick={() => setAppMode('static')}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11.5px] font-extrabold whitespace-nowrap cursor-pointer transition-all ${
              appMode === 'static'
                ? 'bg-[#047857] text-white shadow-xs'
                : 'text-[#5a6675] hover:text-[#1c252c]'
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
            className="hidden sm:flex items-center gap-0.5 bg-[#e5e0d5] p-0.5 rounded-lg shrink-0 border border-[#d6d0c4]"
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
                      ? 'bg-[#fbf9f5] text-[#047857] shadow-xs ring-1 ring-[#047857]/20 font-extrabold'
                      : 'text-[#586472] hover:text-[#1c252c]'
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
            className="hidden md:flex items-center gap-0.5 bg-[#e5e0d5] p-0.5 rounded-lg shrink-0 border border-[#d6d0c4]"
          >
            {MODES.map((m) => {
              const active = boardMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  title={m.tip}
                  onClick={() => setBoardMode(m.id)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? m.id === 'oop'
                        ? 'bg-[#2b5b84] text-white shadow-xs'
                        : 'bg-[#047857] text-white shadow-xs'
                      : 'text-[#586472] hover:text-[#1c252c]'
                  }`}
                >
                  {m.icon}
                  <span>
                    {m.id === 'ip'
                      ? `持球 ${attackCode}`
                      : m.id === 'oop'
                        ? `无球 ${oopCode}`
                        : m.label}
                  </span>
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
              className={`hidden xl:inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer transition-all ${
                autoAdaptOpponent
                  ? 'bg-[#dff3ea] border-[#99d1b8] text-[#046c4e]'
                  : 'bg-[#e8e3d9] border-[#cfc9be] text-[#586472] hover:text-[#1c252c]'
              }`}
            >
              <Zap className="w-3 h-3" aria-hidden="true" />
              <span>{autoAdaptOpponent ? '自动适配' : '手动'}</span>
            </button>

            {/* Quick 3 Opponents + 12-Formation Warm Cream Visual Popover Picker */}
            <div
              ref={oppPickerRef}
              className="relative flex items-center gap-0.5 bg-[#e5e0d5] p-0.5 rounded-lg border border-[#d6d0c4]"
            >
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
                          ? 'bg-[#1e293b] text-[#faf8f4] shadow-xs'
                          : 'text-[#4e5b69] hover:text-[#1c252c] hover:bg-[#efebe2]'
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
                aria-label="展开全部 12 套对手阵型"
                onClick={() => setOppMenuOpen((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-extrabold whitespace-nowrap cursor-pointer transition-all ${
                  oppMenuOpen
                    ? 'bg-[#1c252c] text-white shadow-xs'
                    : 'bg-[#fbf9f5] text-[#1c252c] border border-[#cdc7ba] hover:border-[#9e9788]'
                }`}
              >
                <span>全部 12 阵</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${oppMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {/* 12-Opponent Warm Cream Visual Formation Grid Popover */}
              {oppMenuOpen && (
                <div
                  role="dialog"
                  aria-label="选择对手阵型（12 套主流实战阵型）"
                  className="animate-fade-slide absolute right-0 top-[calc(100%+8px)] w-[480px] max-w-[92vw] rounded-2xl bg-[#f6f3ec] border border-[#cbc5b8] shadow-[0_20px_50px_rgba(28,37,44,0.18),0_4px_12px_rgba(28,37,44,0.08)] p-3 z-50"
                >
                  <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-[#dfd9cc]">
                    <div>
                      <div className="text-xs font-extrabold text-[#1c252c]">
                        选择对手阵型（12 套 FM26 主流实战阵型）
                      </div>
                      <div className="text-[11px] text-[#586472] mt-0.5">
                        当前：
                        <strong className="text-[#1e293b]">
                          {isSplitOpp
                            ? `攻 ${activeOpp.label} / 防 ${activeOppOop.label}`
                            : activeOpp.label}
                        </strong>{' '}
                        · {activeOpp.styleTag}（{autoAdaptOpponent ? '点击即自动联动克制战术' : '手动保留当前角色'}）
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#e6e1d7] text-[#586472] font-bold">
                      ESC 关闭
                    </span>
                  </div>

                  {/* Common Dual-Phase FM26 Pairings */}
                  <div className="flex flex-wrap items-center gap-1 pb-2 mb-2 border-b border-[#dfd9cc]">
                    <span className="text-[10px] font-bold text-[#64707d] mr-0.5">常见双轨：</span>
                    {COMMON_DUAL_PHASE_COMBOS.map((combo) => {
                      const active = opponentId === combo.ip && opponentOopId === combo.oop;
                      return (
                        <button
                          key={combo.label}
                          type="button"
                          title={combo.desc}
                          onClick={() => {
                            setOpponentDual(combo.ip, combo.oop);
                            setOppMenuOpen(false);
                          }}
                          className={`font-display px-2 py-0.5 rounded-md text-[10.5px] font-bold border cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#1e293b] text-[#faf8f4] border-[#1e293b]'
                              : 'bg-[#fbf9f5] text-[#4e5b69] border-[#d3cdc0] hover:bg-[#e8e3d9]'
                          }`}
                        >
                          {combo.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 max-h-[66vh] overflow-y-auto panel-scroll pr-0.5">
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
                              ? 'bg-[#ece8df] border-[#1e293b] ring-1 ring-[#1e293b]/15 shadow-xs'
                              : 'bg-[#fbf9f5] border-[#d7d1c5] hover:bg-[#efece4] hover:border-[#b9b2a4]'
                          }`}
                        >
                          <MiniOpponentThumb opp={opp} active={active} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-display text-sm font-extrabold text-[#1c252c] tracking-wide">
                                {opp.label}
                              </span>
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                                  active
                                    ? 'bg-[#1e293b] text-[#faf8f4]'
                                    : 'bg-[#eae5db] text-[#4e5b69]'
                                }`}
                              >
                                {opp.styleTag}
                              </span>
                            </div>
                            <p className="text-[10.5px] text-[#586472] leading-snug line-clamp-2 mt-0.5">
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
              className="p-1.5 rounded-lg text-[#586472] hover:text-[#1c252c] hover:bg-[#e4dfd4] cursor-pointer transition-colors"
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
                  ? 'bg-[#e4dfd4] text-[#1c252c]'
                  : 'text-[#626e7b] hover:text-[#1c252c] hover:bg-[#e8e3d9]'
              }`}
            >
              <PanelRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </>
      ) : (
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg bg-[#e5e0d5] border border-[#d6d0c4] text-xs font-bold">
            <span className="text-[#047857]">我方 {staticHomeFormation}</span>
            <span className="text-[#74808e] font-display">VS</span>
            <span className="text-[#1e293b]">对手 {staticAwayFormation}</span>
            <span className="text-[11px] font-medium text-[#586472] pl-1.5 border-l border-[#cbc5b8]">
              直接拖动任意球员与足球
            </span>
          </div>

          <button
            type="button"
            onClick={clearStaticArrows}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#e5e0d5] hover:bg-[#dad4c7] text-[#1c252c] text-xs font-bold cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>清线条</span>
          </button>

          <button
            type="button"
            onClick={resetStaticBoard}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#047857] hover:bg-[#065f46] text-white text-xs font-bold cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>复位站位</span>
          </button>
        </div>
      )}
    </header>
  );
};
