import React from 'react';
import { RotateCcw, Swords } from 'lucide-react';
import { OPPONENT_LIST } from '../data/opponents';
import { TACTIC_PRESET_LIST } from '../data/prestonTactics';
import { useSimulatorStore } from '../store/useSimulatorStore';

export const TopHeader: React.FC = () => {
  const activePresetId = useSimulatorStore((s) => s.activePresetId);
  const opponentId = useSimulatorStore((s) => s.opponentId);
  const selectPreset = useSimulatorStore((s) => s.selectPreset);
  const setOpponentId = useSimulatorStore((s) => s.setOpponentId);
  const resetCurrentPreset = useSimulatorStore((s) => s.resetCurrentPreset);

  return (
    <header className="shrink-0 w-full px-2.5 sm:px-4 pt-2 pb-1.5 z-30">
      <div className="studio-card rounded-2xl px-3 py-2 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5">
        {/* Brand: Preston North End FM26 Lab */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0f2557] to-[#1e3a8a] flex items-center justify-center shadow-sm ring-1 ring-white/20 shrink-0">
            <span className="font-display text-white font-extrabold text-sm tracking-wide">
              PNE
            </span>
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-bold text-slate-900 tracking-tight whitespace-nowrap">
                普雷斯顿 3-2-4-1 战术模拟器
              </h1>
              <span className="font-display text-[11px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-600 text-white leading-none">
                FM26
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              有球/无球双阶段角色 · 2D 动态演练
            </p>
          </div>
        </div>

        {/* Center: 1-Click Preston Tactic Preset Switcher */}
        <div
          role="group"
          aria-label="普雷斯顿 3-2-4-1 实战方案一键切换"
          className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/80 overflow-x-auto no-scrollbar max-w-full"
        >
          {TACTIC_PRESET_LIST.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => selectPreset(preset.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? 'bg-[#0f2557] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                <span>{preset.shortName}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold leading-none ${
                    active
                      ? 'bg-emerald-500/25 text-emerald-200'
                      : 'bg-slate-200/80 text-slate-500'
                  }`}
                >
                  {preset.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: 1-Click Opponent Formation Selector + Reset */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden xl:flex items-center gap-1 text-[11px] font-semibold text-rose-700 mr-0.5">
            <Swords className="w-3.5 h-3.5" aria-hidden="true" />
            <span>对手</span>
          </div>
          <div
            role="group"
            aria-label="一键选择对手阵型"
            className="flex items-center gap-1 bg-rose-50/90 p-1 rounded-xl border border-rose-200/70 overflow-x-auto no-scrollbar"
          >
            {OPPONENT_LIST.map((opp) => {
              const active = opponentId === opp.id;
              return (
                <button
                  key={opp.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setOpponentId(opp.id)}
                  className={`font-display px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-rose-800/80 hover:bg-white hover:text-rose-700'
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
            title="重置当前方案默认角色与指令"
            aria-label="重置当前方案默认配置"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};
