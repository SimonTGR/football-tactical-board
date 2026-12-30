import React, { useMemo } from 'react';
import { CheckCircle2, Lightbulb, Sparkles, Zap } from 'lucide-react';
import { MATCHUP_GUIDES, OPPONENT_FORMATIONS } from '../data/opponents';
import { PRESTON_TACTICS } from '../data/prestonTactics';
import { describeDynamicAttackShape } from '../engine/simulator';
import { useSimulatorStore } from '../store/useSimulatorStore';

const RISK_STYLE: Record<'低' | '中' | '高', string> = {
  低: 'text-[#0b5c42] bg-[#cfe7dd]',
  中: 'text-[#8c4d06] bg-[#efe1c8]',
  高: 'text-[#9b1c31] bg-[#f2d6dc]',
};

const TAG_BORDER: Record<'进攻破局' | '防守要点' | '角色微调', string> = {
  进攻破局: 'border-l-[#0d7a58]',
  防守要点: 'border-l-[#1e56b6]',
  角色微调: 'border-l-[#c26d0a]',
};

const TAG_TEXT: Record<'进攻破局' | '防守要点' | '角色微调', string> = {
  进攻破局: 'text-[#0b5c42]',
  防守要点: 'text-[#184391]',
  角色微调: 'text-[#8c4d06]',
};

export const MatchupPanel: React.FC = () => {
  const tactic = useSimulatorStore((s) => s.tactic);
  const opponentId = useSimulatorStore((s) => s.opponentId);
  const autoAdaptOpponent = useSimulatorStore((s) => s.autoAdaptOpponent);
  const lastAutoAdaptedFor = useSimulatorStore((s) => s.lastAutoAdaptedFor);
  const applyQuickMatchupCounter = useSimulatorStore((s) => s.applyQuickMatchupCounter);
  const selectPreset = useSimulatorStore((s) => s.selectPreset);

  const opp = OPPONENT_FORMATIONS[opponentId];
  const guide = MATCHUP_GUIDES[opponentId];
  const recommendedPreset = PRESTON_TACTICS[guide.recommendedPresetId];
  const shapeInfo = useMemo(() => describeDynamicAttackShape(tactic), [tactic]);
  const isAdaptedNow = lastAutoAdaptedFor === opponentId;

  return (
    <aside className="panel-surface border-l flex flex-col h-full min-h-0 overflow-hidden">
      {/* Crisp Soft Sage Matchup Header */}
      <div className="px-4 py-3 border-b border-[#c2cfc7] bg-[#dfe8e2] shrink-0">
        <div className="flex items-center justify-between text-[11px] mb-1">
          <span className="font-bold text-[#5a6f64] uppercase tracking-wider">对位分析</span>
          <span className="text-[#35483e] bg-[#d2ddd6] px-2 py-0.5 rounded-md text-[10.5px] font-semibold">
            {opp.styleTag}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <div className="font-display text-xl font-extrabold tracking-wide text-[#18261f] leading-none whitespace-nowrap">
            3-4-2-1 <span className="text-[#8a9e92] text-base mx-0.5">VS</span>{' '}
            <span className="text-[#be2a3e]">{opp.label}</span>
          </div>
          <span className="text-[11px] text-[#184391] font-bold whitespace-nowrap shrink-0">
            无球 {tactic.oopFormationName.split(' ')[0]}
          </span>
        </div>
      </div>

      {/* Scrollable Breakdown */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-3.5 py-3.5 space-y-3.5">
        {/* Core Verdict */}
        <p className="text-[12.5px] font-bold text-[#18261f] leading-relaxed">
          {guide.headline}
        </p>

        {/* Live Dynamic Shape & Auto-Adapt Diff Box */}
        <div className="p-2.5 rounded-xl bg-[#dcebe4] border border-[#9fcab8] space-y-2">
          <div className="flex items-center justify-between gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#0b543c]">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {isAdaptedNow
                ? `已自动适配克制 ${opp.label}`
                : `当前实时进攻态：${shapeInfo.attackShape}`}
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#eef2ef] text-[#0b5c42]">
              {shapeInfo.attackShape.split(' ')[0]}
            </span>
          </div>

          <div className="space-y-1">
            {guide.autoChangesSummary.map((c, idx) => (
              <div
                key={idx}
                className="flex items-start gap-1.5 text-[10.5px] leading-snug bg-[#eef2ef]/85 px-2 py-1 rounded-lg border border-[#c3d9cf]"
              >
                <span className="text-[9.5px] font-bold px-1 py-0.5 rounded bg-[#d2e6dc] text-[#0b5c42] shrink-0">
                  {c.category}
                </span>
                <div className="min-w-0">
                  <span className="font-bold text-[#18261f]">{c.label}</span>
                  <span className="text-[#4c6055]"> · {c.detail}</span>
                </div>
              </div>
            ))}
          </div>

          {!isAdaptedNow && (
            <button
              type="button"
              onClick={applyQuickMatchupCounter}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#0d7a58] hover:bg-[#0a684a] text-[#eef5f1] text-xs font-bold cursor-pointer transition-all"
            >
              <Zap className="w-3.5 h-3.5 fill-current text-amber-200" aria-hidden="true" />
              <span>{guide.quickApplyLabel}</span>
            </button>
          )}
          {isAdaptedNow && !autoAdaptOpponent && (
            <p className="text-[10px] text-[#3c6352]">
              提示：当前处于手动模式，你可以自由微调左侧角色观察动态变阵。
            </p>
          )}
        </div>

        {/* Clean 2x2 Metrics Grid */}
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2.5 rounded-xl bg-[#eef2ef] border border-[#c8d5cd]">
            <div className="text-[10.5px] text-[#5c7065] font-medium">进攻动态对决</div>
            <div className="text-xs font-bold text-[#18261f] mt-0.5">{guide.midfieldBattle}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#eef2ef] border border-[#c8d5cd]">
            <div className="text-[10.5px] text-[#5c7065] font-medium">后场破逼抢</div>
            <div className="text-xs font-bold text-[#18261f] mt-0.5">{guide.buildupBattle}</div>
          </div>
          <div className="px-2.5 py-2 rounded-xl bg-[#eef2ef] border border-[#c8d5cd] flex items-center justify-between">
            <span className="text-[10.5px] text-[#5c7065] font-medium">边路风险</span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${RISK_STYLE[guide.flankRisk]}`}>
              {guide.flankRisk}
            </span>
          </div>
          <div className="px-2.5 py-2 rounded-xl bg-[#eef2ef] border border-[#c8d5cd] flex items-center justify-between">
            <span className="text-[10.5px] text-[#5c7065] font-medium">身后反击</span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${RISK_STYLE[guide.counterThreat]}`}>
              {guide.counterThreat}
            </span>
          </div>
        </div>

        {/* Suggested Preset Strip if manually switched away */}
        {tactic.id !== guide.recommendedPresetId && (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#efe5d2] border border-[#d6c29d] text-[11px]">
            <span className="text-[#663f06]">
              推荐底板：<strong>{recommendedPreset.shortName}</strong>
            </span>
            <button
              type="button"
              onClick={() => selectPreset(guide.recommendedPresetId)}
              className="px-2.5 py-1 rounded-md bg-[#c26d0a] hover:bg-[#a65c08] text-[#fdf7ec] font-bold cursor-pointer shrink-0"
            >
              切换
            </button>
          </div>
        )}

        {/* Editorial Key Points */}
        <div className="space-y-3 pt-0.5">
          <div className="text-[10.5px] font-bold text-[#5a6f64] uppercase tracking-wider">
            怎么打 {opp.label}
          </div>
          {guide.keyPoints.map((kp, i) => (
            <div key={i} className={`pl-3 border-l-2 ${TAG_BORDER[kp.tag]} space-y-1`}>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold ${TAG_TEXT[kp.tag]}`}>{kp.tag}</span>
                <h3 className="text-xs font-bold text-[#18261f]">{kp.title}</h3>
              </div>
              <p className="text-[11.5px] text-[#45594e] leading-relaxed">{kp.detail}</p>
            </div>
          ))}
        </div>

        {/* Preston Save Practical Tip */}
        <div className="p-3 rounded-xl bg-[#eef2ef] border border-[#c8d5cd] space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#18261f]">
            <Lightbulb className="w-3.5 h-3.5 text-[#c26d0a]" aria-hidden="true" />
            <span>普雷斯顿实操贴士</span>
          </div>
          <p className="text-[11.5px] text-[#45594e] leading-relaxed">{guide.prestonTip}</p>
        </div>

        {/* Active Plan & Dynamic Shape Footer */}
        <div className="pt-2.5 border-t border-[#c2cfc7] space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0b5c42]">
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>{tactic.name} · {shapeInfo.restDefence}</span>
          </div>
          <p className="text-[11px] text-[#51655a] leading-relaxed">{shapeInfo.keyMechanism}</p>
        </div>
      </div>
    </aside>
  );
};
