import React from 'react';
import { Lightbulb, ShieldAlert, Sparkles, Swords, Zap } from 'lucide-react';
import { MATCHUP_GUIDES, OPPONENT_FORMATIONS } from '../data/opponents';
import { PRESTON_TACTICS } from '../data/prestonTactics';
import { useSimulatorStore } from '../store/useSimulatorStore';

const RISK_STYLE: Record<'低' | '中' | '高', string> = {
  低: 'bg-emerald-100 text-emerald-800',
  中: 'bg-amber-100 text-amber-800',
  高: 'bg-rose-100 text-rose-800',
};

const TAG_STYLE: Record<'进攻破局' | '防守要点' | '角色微调', string> = {
  进攻破局: 'bg-emerald-100 text-emerald-800',
  防守要点: 'bg-[#0f2557] text-white',
  角色微调: 'bg-amber-100 text-amber-900',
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
    <aside className="studio-card rounded-2xl flex flex-col h-full min-h-0 overflow-hidden">
      {/* Matchup Banner */}
      <div className="p-3 bg-gradient-to-br from-[#0f2557] via-[#15316f] to-[#0f2557] text-white shrink-0">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
            <Swords className="w-3.5 h-3.5" aria-hidden="true" />
            FM26 实战对位拆解
          </span>
          <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-white/15 text-amber-200 font-semibold">
            {opp.styleTag}
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <div>
            <div className="font-display text-xl font-extrabold tracking-wide leading-none">
              3-2-4-1 <span className="text-rose-400 mx-1">VS</span> {opp.label}
            </div>
            <div className="text-[11px] text-slate-300 mt-1">
              我方无球：{tactic.oopFormationName}
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll p-3 space-y-3.5">
        {/* Matchup Headline */}
        <div className="p-2.5 rounded-xl bg-emerald-50/90 border border-emerald-200/80">
          <p className="text-xs font-bold text-emerald-950 leading-relaxed">{guide.headline}</p>
        </div>

        {/* 4 Key Matchup Metrics */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-[10.5px] text-slate-500">中场人数对决</div>
            <div className="font-bold text-slate-900 mt-0.5">{guide.midfieldBattle}</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-[10.5px] text-slate-500">后场破逼抢</div>
            <div className="font-bold text-slate-900 mt-0.5">{guide.buildupBattle}</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
            <span className="text-[10.5px] text-slate-500">边路风险</span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${RISK_STYLE[guide.flankRisk]}`}>
              {guide.flankRisk}
            </span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
            <span className="text-[10.5px] text-slate-500">身后反击</span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${RISK_STYLE[guide.counterThreat]}`}>
              {guide.counterThreat}
            </span>
          </div>
        </div>

        {/* One-Click Counter Config Button */}
        <button
          type="button"
          onClick={applyQuickMatchupCounter}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white text-xs font-bold shadow-[0_4px_14px_rgba(22,163,74,0.28)] cursor-pointer transition-all"
        >
          <Zap className="w-4 h-4 text-amber-300" aria-hidden="true" />
          <span>{guide.quickApplyLabel}</span>
        </button>

        {/* Recommended Plan Banner if different */}
        {tactic.id !== guide.recommendedPresetId && (
          <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px]">
            <span className="text-amber-900">
              对阵 {opp.label} 推荐主用：<strong>{recommendedPreset.shortName}</strong>
            </span>
            <button
              type="button"
              onClick={() => selectPreset(guide.recommendedPresetId)}
              className="px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold cursor-pointer shrink-0"
            >
              切换
            </button>
          </div>
        )}

        {/* Key Tactical Breakdowns */}
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-0.5">
            怎么打 {opp.label} · 关键细节
          </div>
          {guide.keyPoints.map((kp, i) => (
            <div
              key={i}
              className="p-2.5 rounded-xl bg-white border border-slate-200/90 space-y-1 shadow-2xs"
            >
              <div className="flex items-center gap-1.5">
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${TAG_STYLE[kp.tag]}`}>
                  {kp.tag}
                </span>
                <h3 className="text-xs font-bold text-slate-900">{kp.title}</h3>
              </div>
              <p className="text-[11.5px] text-slate-600 leading-relaxed">{kp.detail}</p>
            </div>
          ))}
        </div>

        {/* Preston Save Practical Tip */}
        <div className="p-3 rounded-xl bg-[#f3f6fc] border border-[#0f2557]/15 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0f2557]">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
            <span>普雷斯顿开档实操建议</span>
          </div>
          <p className="text-[11.5px] text-slate-700 leading-relaxed">{guide.prestonTip}</p>
        </div>

        {/* Active Plan Philosophy */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            <span>当前方案：{tactic.name}</span>
          </div>
          <p className="text-[11.5px] text-slate-600 leading-relaxed">{tactic.philosophy}</p>
          <div className="flex items-start gap-1.5 pt-1 text-[11px] text-slate-500">
            <ShieldAlert className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>适用场景：{tactic.whenToUse}</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
