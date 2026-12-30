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
  Zap,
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

  return (
    <header className="shrink-0 h-12 w-full bg-[#e4ebe6] border-b border-[#c2cfc7] px-2.5 flex items-center justify-between gap-1.5 z-30">
      {/* Left: Sidebar Toggle + Brand + App Mode + Preston Presets */}
      <div className="flex items-center gap-1.5 min-w-0 shrink-0">
        <button
          type="button"
          onClick={onToggleLeft}
          aria-pressed={leftOpen}
          title={leftOpen ? '收起左侧面板' : '展开左侧面板'}
          aria-label={leftOpen ? '收起左侧面板' : '展开左侧面板'}
          className={`hidden lg:inline-flex p-1.5 rounded-lg cursor-pointer transition-colors ${
            leftOpen
              ? 'bg-[#d4dfd8] text-[#18261f]'
              : 'text-[#556a5f] hover:text-[#18261f] hover:bg-[#d8e2dc]'
          }`}
        >
          <PanelLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-1.5 shrink-0 pr-1.5 border-r border-[#c2cfc7]">
          <span className="font-display text-xs font-extrabold px-1.5 py-0.5 rounded-md bg-[#0d7a58] text-[#eef5f1] tracking-wider shadow-xs">
            FM26
          </span>
          <h1 className="text-[12.5px] font-bold text-[#18261f] tracking-tight whitespace-nowrap hidden 2xl:block">
            普雷斯顿 3-4-2-1
          </h1>
        </div>

        {/* Mode Switcher */}
        <div
          role="group"
          aria-label="主功能模式切换"
          className="flex items-center gap-0.5 bg-[#d4dfd8] p-0.5 rounded-lg shrink-0"
        >
          <button
            type="button"
            aria-pressed={appMode === 'fm26'}
            onClick={() => setAppMode('fm26')}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11.5px] font-bold whitespace-nowrap cursor-pointer transition-all ${
              appMode === 'fm26'
                ? 'bg-[#1e2f26] text-[#eef5f1] shadow-xs'
                : 'text-[#4c6055] hover:text-[#18261f]'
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
                ? 'bg-[#0d7a58] text-[#eef5f1] shadow-xs'
                : 'text-[#4c6055] hover:text-[#18261f]'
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
            className="hidden sm:flex items-center gap-0.5 bg-[#d4dfd8] p-0.5 rounded-lg shrink-0"
          >
            {TACTIC_PRESET_LIST.map((preset) => {
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectPreset(preset.id)}
                  className={`px-2 py-1 rounded-md text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? 'bg-[#eef2ef] text-[#18261f] shadow-xs ring-1 ring-[#18261f]/10'
                      : 'text-[#4c6055] hover:text-[#18261f]'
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
            className="hidden md:flex items-center gap-0.5 bg-[#d4dfd8] p-0.5 rounded-lg shrink-0"
          >
            {MODES.map((m) => {
              const active = boardMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setBoardMode(m.id)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? m.id === 'oop'
                        ? 'bg-[#1e56b6] text-[#eff5fc] shadow-xs'
                        : 'bg-[#0d7a58] text-[#eef5f1] shadow-xs'
                      : 'text-[#4c6055] hover:text-[#18261f]'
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
                  ? 'bg-[#cfe7dd] border-[#8cc5b0] text-[#0b5e44]'
                  : 'bg-[#d8e2dc] border-[#c2cfc7] text-[#556a5f] hover:text-[#18261f]'
              }`}
            >
              <Zap className="w-3 h-3" aria-hidden="true" />
              <span>{autoAdaptOpponent ? '自动适配开' : '手动模式'}</span>
            </button>

            <div
              role="group"
              aria-label="选择对手阵型"
              className="flex items-center gap-0.5 bg-[#d4dfd8] p-0.5 rounded-lg overflow-x-auto no-scrollbar"
            >
              {OPPONENT_LIST.map((opp) => {
                const active = opponentId === opp.id;
                return (
                  <button
                    key={opp.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setOpponentId(opp.id)}
                    className={`font-display px-1.5 py-1 rounded-md text-[11.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                      active
                        ? 'bg-[#be2a3e] text-[#fdf2f4] shadow-xs'
                        : 'text-[#4c6055] hover:text-[#18261f]'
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
              className="p-1.5 rounded-lg text-[#556a5f] hover:text-[#18261f] hover:bg-[#d4dfd8] cursor-pointer transition-colors"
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
                  ? 'bg-[#d4dfd8] text-[#18261f]'
                  : 'text-[#556a5f] hover:text-[#18261f] hover:bg-[#d8e2dc]'
              }`}
            >
              <PanelRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </>
      ) : (
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg bg-[#d4dfd8] text-xs font-bold">
            <span className="text-[#18261f]">我方 {staticHomeFormation}</span>
            <span className="text-[#64786d] font-display">VS</span>
            <span className="text-[#be2a3e]">对手 {staticAwayFormation}</span>
            <span className="text-[11px] font-medium text-[#4c6055] pl-1.5 border-l border-[#b8c6be]">
              直接拖动任意球员与足球
            </span>
          </div>

          <button
            type="button"
            onClick={clearStaticArrows}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#d4dfd8] hover:bg-[#c8d5cd] text-[#18261f] text-xs font-semibold cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>清线条</span>
          </button>

          <button
            type="button"
            onClick={resetStaticBoard}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1e2f26] hover:bg-[#294034] text-[#eef5f1] text-xs font-semibold cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>复位站位</span>
          </button>
        </div>
      )}
    </header>
  );
};
