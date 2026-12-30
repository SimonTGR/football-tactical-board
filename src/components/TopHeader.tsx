import React from 'react';
import {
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
} from 'lucide-react';
import { OPPONENT_LIST } from '../data/opponents';
import { TACTIC_PRESET_LIST } from '../data/prestonTactics';
import { useSimulatorStore } from '../store/useSimulatorStore';
import type { BoardMode } from '../types/fm26';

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
  const boardMode = useSimulatorStore((s) => s.boardMode);
  const selectPreset = useSimulatorStore((s) => s.selectPreset);
  const setOpponentId = useSimulatorStore((s) => s.setOpponentId);
  const setBoardMode = useSimulatorStore((s) => s.setBoardMode);
  const resetCurrentPreset = useSimulatorStore((s) => s.resetCurrentPreset);

  const staticHomeFormation = useSimulatorStore((s) => s.staticHomeFormation);
  const staticAwayFormation = useSimulatorStore((s) => s.staticAwayFormation);
  const resetStaticBoard = useSimulatorStore((s) => s.resetStaticBoard);
  const clearStaticArrows = useSimulatorStore((s) => s.clearStaticArrows);

  return (
    <header className="shrink-0 h-12 w-full bg-white border-b border-slate-200/90 px-3 flex items-center justify-between gap-2 z-30">
      {/* Left: Sidebar Toggle + Brand + App Mode Switcher */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onToggleLeft}
          aria-pressed={leftOpen}
          title={leftOpen ? '收起左侧面板' : '展开左侧面板'}
          aria-label={leftOpen ? '收起左侧面板' : '展开左侧面板'}
          className={`hidden lg:inline-flex p-1.5 rounded-lg cursor-pointer transition-colors ${
            leftOpen
              ? 'bg-slate-100 text-slate-900'
              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100/70'
          }`}
        >
          <PanelLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-1.5 shrink-0 pr-2 border-r border-slate-200">
          <span className="font-display text-xs font-extrabold px-1.5 py-0.5 rounded-md bg-emerald-600 text-white tracking-wider shadow-xs">
            FM26
          </span>
          <h1 className="text-[13px] font-bold text-slate-900 tracking-tight whitespace-nowrap hidden 2xl:block">
            普雷斯顿 3-4-2-1
          </h1>
        </div>

        {/* Primary Mode Switcher: FM26 Simulator vs Pure Static Free Tactical Board */}
        <div
          role="group"
          aria-label="主功能模式切换"
          className="flex items-center gap-0.5 bg-slate-900/5 p-0.5 rounded-lg shrink-0"
        >
          <button
            type="button"
            aria-pressed={appMode === 'fm26'}
            onClick={() => setAppMode('fm26')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
              appMode === 'fm26'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
            <span>FM26 模拟器</span>
          </button>
          <button
            type="button"
            aria-pressed={appMode === 'static'}
            onClick={() => setAppMode('static')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
              appMode === 'static'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Hand className="w-3.5 h-3.5" aria-hidden="true" />
            <span>静态自由板</span>
          </button>
        </div>

        {/* FM26 Presets (only in FM26 mode) */}
        {appMode === 'fm26' && (
          <div
            role="group"
            aria-label="普雷斯顿实战方案切换"
            className="hidden sm:flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-lg overflow-x-auto no-scrollbar"
          >
            {TACTIC_PRESET_LIST.map((preset) => {
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectPreset(preset.id)}
                  className={`px-2 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-900/5'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {preset.shortName}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Center / Right Controls depending on AppMode */}
      {appMode === 'fm26' ? (
        <>
          {/* Center: View Modes */}
          <div
            role="group"
            aria-label="战术板视图模式"
            className="hidden md:flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-lg shrink-0"
          >
            {MODES.map((m) => {
              const active = boardMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setBoardMode(m.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? m.id === 'oop'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right: Opponent Switcher + Reset + Right Sidebar Toggle */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="hidden 2xl:inline text-[11px] font-semibold text-slate-400">
              对手
            </span>
            <div
              role="group"
              aria-label="选择对手阵型"
              className="flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-lg overflow-x-auto no-scrollbar"
            >
              {OPPONENT_LIST.map((opp) => {
                const active = opponentId === opp.id;
                return (
                  <button
                    key={opp.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setOpponentId(opp.id)}
                    className={`font-display px-2 py-1 rounded-md text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                      active
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {opp.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={resetCurrentPreset}
              title="重置当前方案默认配置"
              aria-label="重置当前方案默认配置"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 cursor-pointer transition-colors"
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
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100/70'
              }`}
            >
              <PanelRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </>
      ) : (
        /* Pure Static Free Board Header Bar */
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-100 text-xs font-bold">
            <span className="text-slate-900">我方 {staticHomeFormation}</span>
            <span className="text-slate-400 font-display">VS</span>
            <span className="text-rose-600">对手 {staticAwayFormation}</span>
            <span className="text-[11px] font-medium text-slate-500 pl-1.5 border-l border-slate-300">
              直接拖动任意球员与足球
            </span>
          </div>

          <button
            type="button"
            onClick={clearStaticArrows}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>清线条</span>
          </button>

          <button
            type="button"
            onClick={resetStaticBoard}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>复位站位</span>
          </button>
        </div>
      )}
    </header>
  );
};
