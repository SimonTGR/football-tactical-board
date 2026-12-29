import React from 'react';
import { Lightbulb, Sparkles, Zap } from 'lucide-react';
import { MATCHUP_GUIDES, OPPONENT_FORMATIONS } from '../data/opponents';
import { PRESTON_TACTICS } from '../data/prestonTactics';
import { useSimulatorStore } from '../store/useSimulatorStore';

const RISK_STYLE: Record<'低' | '中' | '高', string> = {
  低: 'text-emerald-400',
  中: 'text-amber-400',
  高: 'text-rose-400',
};

const TAG_BORDER: Record<'进攻破局' | '防守要点' | '角色微调', string> = {
  进攻破局: 'border-l-emerald-500',
  防守要点: 'border-l-blue-500',
  角色微调: 'border-l-amber-400',
};

const TAG_TEXT: Record<'进攻破局' | '防守要点' | '角色微调', string> = {
  进攻破局: 'text-emerald-400',
  防守要点: 'text-blue-400',
  角色微调: 'text-amber-400',
};

export const MatchupPanel: React.FC = () => {
  const tactic = useSimulatorStore((s) => s.tactic);
  const opponentId = useSimulatorStore((s) => s.opponentId);
  const applyQuickMatchupCounter = useSimulatorStore((s) => s.applyQuickMatchupCounter);
  const selectPreset = useSimulatorStore((s) => s.selectPreset);

  const opp = OPPONENT_FORMATIONS[opponentId];
  const guide = MATCHUP_GUIDES[opponentId];
  const recommendedPreset = PRESTON_TACTICS[guide.recommendedPresetId];

  return (
    <aside className="panel-surface border-l flex flex-col h-full min-h-0 overflow-hidden">
      {/* Crisp Editorial Matchup Header */}
      <div className="px-4 py-3 border-b border-white/[0.07] shrink-0">
        <div className="flex items-center justify-between text-[11px] mb-1">
          <span className="font-semibold text-zinc-400 uppercase tracking-wider">对位分析</span>
          <span className="text-zinc-400 bg-white/[0.06] px-2 py-0.5 rounded text-[10.5px] font-medium">
            {opp.styleTag}
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <div className="font-display text-2xl font-extrabold tracking-wide text-white leading-none">
            3-2-4-1 <span className="text-zinc-600 text-lg mx-1">VS</span>{' '}
            <span className="text-rose-400">{opp.label}</span>
          </div>
          <span className="text-[11px] text-blue-400 font-semibold">
            无球 {tactic.oopFormationName.split(' ')[0]}
          </span>
        </div>
      </div>

      {/* Scrollable Breakdown */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-4 py-3.5 space-y-4">
        {/* Core Verdict */}
        <p className="text-[12.5px] font-semibold text-zinc-100 leading-relaxed">
          {guide.headline}
        </p>

        {/* Clean 2x2 Metrics Grid */}
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div className="text-[10.5px] text-zinc-500">中场人数对决</div>
            <div className="text-xs font-bold text-zinc-100 mt-0.5">{guide.midfieldBattle}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div className="text-[10.5px] text-zinc-500">后场破逼抢</div>
            <div className="text-xs font-bold text-zinc-100 mt-0.5">{guide.buildupBattle}</div>
          </div>
          <div className="px-2.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
            <span className="text-[10.5px] text-zinc-500">边路风险</span>
            <span className={`text-xs font-bold ${RISK_STYLE[guide.flankRisk]}`}>
              {guide.flankRisk}
            </span>
          </div>
          <div className="px-2.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
            <span className="text-[10.5px] text-zinc-500">身后反击</span>
            <span className={`text-xs font-bold ${RISK_STYLE[guide.counterThreat]}`}>
              {guide.counterThreat}
            </span>
          </div>
        </div>

        {/* Primary Sleek Emerald Action Button */}
        <button
          type="button"
          onClick={applyQuickMatchupCounter}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-zinc-950 text-xs font-bold shadow-[0_6px_20px_rgba(34,197,94,0.22)] cursor-pointer transition-all"
        >
          <Zap className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          <span>{guide.quickApplyLabel}</span>
        </button>

        {/* Suggested Preset Strip if not active */}
        {tactic.id !== guide.recommendedPresetId && (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px]">
            <span className="text-amber-200">
              推荐方案：<strong>{recommendedPreset.shortName}</strong>
            </span>
            <button
              type="button"
              onClick={() => selectPreset(guide.recommendedPresetId)}
              className="px-2.5 py-1 rounded-md bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold cursor-pointer shrink-0"
            >
              切换
            </button>
          </div>
        )}

        {/* Editorial Key Points (Left accent rule instead of heavy white boxes) */}
        <div className="space-y-3 pt-1">
          <div className="text-[10.5px] font-bold text-zinc-500 uppercase tracking-wider">
            怎么打 {opp.label}
          </div>
          {guide.keyPoints.map((kp, i) => (
            <div
              key={i}
              className={`pl-3 border-l-2 ${TAG_BORDER[kp.tag]} space-y-1`}
            >
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold ${TAG_TEXT[kp.tag]}`}>{kp.tag}</span>
                <h3 className="text-xs font-bold text-zinc-100">{kp.title}</h3>
              </div>
              <p className="text-[11.5px] text-zinc-400 leading-relaxed">{kp.detail}</p>
            </div>
          ))}
        </div>

        {/* Preston Save Practical Tip */}
        <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07] space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-200">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
            <span>普雷斯顿开档贴士</span>
          </div>
          <p className="text-[11.5px] text-zinc-400 leading-relaxed">{guide.prestonTip}</p>
        </div>

        {/* Active Plan Summary */}
        <div className="pt-2 border-t border-white/[0.07] space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400">
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>{tactic.name}</span>
          </div>
          <p className="text-[11px] text-zinc-500 leading-relaxed">{tactic.philosophy}</p>
        </div>
      </div>
    </aside>
  );
};
