import React from 'react';
import { Lightbulb, Sparkles, Zap } from 'lucide-react';
import { MATCHUP_GUIDES, OPPONENT_FORMATIONS } from '../data/opponents';
import { PRESTON_TACTICS } from '../data/prestonTactics';
import { useSimulatorStore } from '../store/useSimulatorStore';

const RISK_STYLE: Record<'低' | '中' | '高', string> = {
  低: 'text-emerald-700 bg-emerald-50',
  中: 'text-amber-700 bg-amber-50',
  高: 'text-rose-700 bg-rose-50',
};

const TAG_BORDER: Record<'进攻破局' | '防守要点' | '角色微调', string> = {
  进攻破局: 'border-l-emerald-500',
  防守要点: 'border-l-blue-600',
  角色微调: 'border-l-amber-500',
};

const TAG_TEXT: Record<'进攻破局' | '防守要点' | '角色微调', string> = {
  进攻破局: 'text-emerald-700',
  防守要点: 'text-blue-700',
  角色微调: 'text-amber-700',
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
      {/* Crisp Bright Editorial Matchup Header */}
      <div className="px-4 py-3 border-b border-slate-200/80 shrink-0">
        <div className="flex items-center justify-between text-[11px] mb-1">
          <span className="font-bold text-slate-400 uppercase tracking-wider">对位分析</span>
          <span className="text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md text-[10.5px] font-semibold">
            {opp.styleTag}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <div className="font-display text-xl font-extrabold tracking-wide text-slate-900 leading-none whitespace-nowrap">
            3-4-2-1 <span className="text-slate-300 text-base mx-0.5">VS</span>{' '}
            <span className="text-rose-600">{opp.label}</span>
          </div>
          <span className="text-[11px] text-blue-600 font-bold whitespace-nowrap shrink-0">
            无球 {tactic.oopFormationName.split(' ')[0]}
          </span>
        </div>
      </div>

      {/* Scrollable Breakdown */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-4 py-3.5 space-y-4">
        {/* Core Verdict */}
        <p className="text-[12.5px] font-bold text-slate-900 leading-relaxed">
          {guide.headline}
        </p>

        {/* Clean 2x2 Metrics Grid */}
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="text-[10.5px] text-slate-400 font-medium">中场人数对决</div>
            <div className="text-xs font-bold text-slate-900 mt-0.5">{guide.midfieldBattle}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="text-[10.5px] text-slate-400 font-medium">后场破逼抢</div>
            <div className="text-xs font-bold text-slate-900 mt-0.5">{guide.buildupBattle}</div>
          </div>
          <div className="px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
            <span className="text-[10.5px] text-slate-400 font-medium">边路风险</span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${RISK_STYLE[guide.flankRisk]}`}>
              {guide.flankRisk}
            </span>
          </div>
          <div className="px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
            <span className="text-[10.5px] text-slate-400 font-medium">身后反击</span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${RISK_STYLE[guide.counterThreat]}`}>
              {guide.counterThreat}
            </span>
          </div>
        </div>

        {/* Primary Sleek Emerald Action Button */}
        <button
          type="button"
          onClick={applyQuickMatchupCounter}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white text-xs font-bold shadow-[0_6px_18px_rgba(22,163,74,0.25)] cursor-pointer transition-all"
        >
          <Zap className="w-3.5 h-3.5 fill-current text-amber-200" aria-hidden="true" />
          <span>{guide.quickApplyLabel}</span>
        </button>

        {/* Suggested Preset Strip if not active */}
        {tactic.id !== guide.recommendedPresetId && (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px]">
            <span className="text-amber-900">
              推荐方案：<strong>{recommendedPreset.shortName}</strong>
            </span>
            <button
              type="button"
              onClick={() => selectPreset(guide.recommendedPresetId)}
              className="px-2.5 py-1 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-bold cursor-pointer shrink-0"
            >
              切换
            </button>
          </div>
        )}

        {/* Editorial Key Points (Crisp left rule, zero heavy card clutter) */}
        <div className="space-y-3.5 pt-1">
          <div className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
            怎么打 {opp.label}
          </div>
          {guide.keyPoints.map((kp, i) => (
            <div key={i} className={`pl-3 border-l-2 ${TAG_BORDER[kp.tag]} space-y-1`}>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold ${TAG_TEXT[kp.tag]}`}>{kp.tag}</span>
                <h3 className="text-xs font-bold text-slate-900">{kp.title}</h3>
              </div>
              <p className="text-[11.5px] text-slate-600 leading-relaxed">{kp.detail}</p>
            </div>
          ))}
        </div>

        {/* Preston Save Practical Tip */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
            <span>普雷斯顿开档贴士</span>
          </div>
          <p className="text-[11.5px] text-slate-600 leading-relaxed">{guide.prestonTip}</p>
        </div>

        {/* Active Plan Summary */}
        <div className="pt-2.5 border-t border-slate-200/80 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
            <Sparkles className="w-3 h-3 text-emerald-600" aria-hidden="true" />
            <span>{tactic.name}</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">{tactic.philosophy}</p>
        </div>
      </div>
    </aside>
  );
};
