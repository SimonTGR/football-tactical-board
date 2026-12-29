import React from 'react';
import {
  GitCompareArrows,
  PanelLeft,
  PanelRight,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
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
  { id: 'ip', label: '有球 IP', icon: <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: 'oop', label: '无球 OOP', icon: <Shield className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: 'morph', label: '变形透视', icon: <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" /> },
];

export const TopHeader: React.FC<TopHeaderProps> = ({
  leftOpen,
  rightOpen,
  onToggleLeft,
  onToggleRight,
}) => {
  const activePresetId = useSimulatorStore((s) => s.activePresetId);
  const opponentId = useSimulatorStore((s) => s.opponentId);
  const boardMode = useSimulatorStore((s) => s.boardMode);
  const selectPreset = useSimulatorStore((s) => s.selectPreset);
  const setOpponentId = useSimulatorStore((s) => s.setOpponentId);
  const setBoardMode = useSimulatorStore((s) => s.setBoardMode);
  const resetCurrentPreset = useSimulatorStore((s) => s.resetCurrentPreset);

  return (
    <header className="shrink-0 h-12 w-full bg-[#11151d] border-b border-white/[0.08] px-3 flex items-center justify-between gap-2 z-30">
      {/* Left: Sidebar Toggle + Brand + Preston Tactic Presets */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onToggleLeft}
          aria-pressed={leftOpen}
          title={leftOpen ? '收起左侧战术指令栏' : '展开左侧战术指令栏'}
          aria-label={leftOpen ? '收起左侧战术指令栏' : '展开左侧战术指令栏'}
          className={`hidden lg:inline-flex p-1.5 rounded-lg cursor-pointer transition-colors ${
            leftOpen ? 'bg-white/10 text-zinc-100' : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'
          }`}
        >
          <PanelLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2 shrink-0 pr-2 border-r border-white/[0.08]">
          <span className="font-display text-xs font-extrabold px-1.5 py-0.5 rounded bg-emerald-500 text-zinc-950 tracking-wider">
            FM26
          </span>
          <h1 className="text-[13px] font-bold text-zinc-100 tracking-tight whitespace-nowrap hidden sm:block">
            普雷斯顿 3-2-4-1
          </h1>
        </div>

        <div
          role="group"
          aria-label="普雷斯顿实战方案切换"
          className="flex items-center gap-0.5 bg-black/30 p-0.5 rounded-lg border border-white/[0.06] overflow-x-auto no-scrollbar"
        >
          {TACTIC_PRESET_LIST.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => selectPreset(preset.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? 'bg-zinc-100 text-zinc-950 shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
                }`}
              >
                {preset.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Center: View Modes (Moved right into slim header to maximize pitch height!) */}
      <div
        role="group"
        aria-label="战术板视图模式"
        className="hidden md:flex items-center gap-0.5 bg-black/30 p-0.5 rounded-lg border border-white/[0.06] shrink-0"
      >
        {MODES.map((m) => {
          const active = boardMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={active}
              onClick={() => setBoardMode(m.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                active
                  ? m.id === 'oop'
                    ? 'bg-blue-500 text-white'
                    : 'bg-emerald-500 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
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
        <span className="hidden 2xl:inline text-[11px] font-semibold text-zinc-500 mr-0.5">
          对手
        </span>
        <div
          role="group"
          aria-label="选择对手阵型"
          className="flex items-center gap-0.5 bg-black/30 p-0.5 rounded-lg border border-white/[0.06] overflow-x-auto no-scrollbar"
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
                    ? 'bg-rose-500 text-white'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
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
          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/8 cursor-pointer transition-colors"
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
            rightOpen ? 'bg-white/10 text-zinc-100' : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'
          }`}
        >
          <PanelRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};
