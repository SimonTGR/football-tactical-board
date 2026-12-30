import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Lightbulb, ShieldAlert, Sparkles, Zap } from 'lucide-react';
import { MATCHUP_GUIDES, OPPONENT_FORMATIONS } from '../data/opponents';
import { PRESTON_TACTICS } from '../data/prestonTactics';
import { describeDynamicAttackShape } from '../engine/simulator';
import { auditTactic } from '../engine/tacticAudit';
import { useSimulatorStore } from '../store/useSimulatorStore';

type RightTab = 'plan' | 'diff';

const RISK_META: Record<'低' | '中' | '高', { bar: string; width: string; badge: string }> = {
  低: {
    bar: 'bg-[#10b981]',
    width: 'w-1/3',
    badge: 'bg-[#d1fae5] text-[#065f46]',
  },
  中: {
    bar: 'bg-[#f59e0b]',
    width: 'w-2/3',
    badge: 'bg-[#fef3c7] text-[#92400e]',
  },
  高: {
    bar: 'bg-[#ef4444]',
    width: 'w-11/12',
    badge: 'bg-[#ffe4e6] text-[#9f1239]',
  },
};

const TAG_PILL: Record<'进攻破局' | '防守要点' | '角色微调', string> = {
  进攻破局: 'bg-[#d1fae5] text-[#065f46] border border-[#86efac]',
  防守要点: 'bg-[#dbeafe] text-[#1e40af] border border-[#93c5fd]',
  角色微调: 'bg-[#fef3c7] text-[#92400e] border border-[#fcd34d]',
};

const CATEGORY_PILL: Record<string, string> = {
  心态: 'bg-[#1c252c] text-white',
  持球角色: 'bg-[#047857] text-white',
  持球指令: 'bg-[#0f766e] text-white',
  无球阵型: 'bg-[#1d4ed8] text-white',
  无球角色: 'bg-[#2563eb] text-white',
  无球指令: 'bg-[#4338ca] text-white',
};

export const MatchupPanel: React.FC = () => {
  const tactic = useSimulatorStore((s) => s.tactic);
  const opponentId = useSimulatorStore((s) => s.opponentId);
  const autoAdaptOpponent = useSimulatorStore((s) => s.autoAdaptOpponent);
  const lastAutoAdaptedFor = useSimulatorStore((s) => s.lastAutoAdaptedFor);
  const applyQuickMatchupCounter = useSimulatorStore((s) => s.applyQuickMatchupCounter);
  const selectPreset = useSimulatorStore((s) => s.selectPreset);

  const [rightTab, setRightTab] = useState<RightTab>('plan');

  const opp = OPPONENT_FORMATIONS[opponentId];
  const guide = MATCHUP_GUIDES[opponentId];
  const recommendedPreset = PRESTON_TACTICS[guide.recommendedPresetId];
  const shapeInfo = useMemo(() => describeDynamicAttackShape(tactic), [tactic]);
  const auditIssues = useMemo(() => auditTactic(tactic, opponentId), [tactic, opponentId]);
  const isAdaptedNow = lastAutoAdaptedFor === opponentId;

  const flankRisk = RISK_META[guide.flankRisk];
  const counterRisk = RISK_META[guide.counterThreat];

  return (
    <aside className="panel-surface border-l flex flex-col h-full min-h-0 overflow-hidden">
      {/* Seamless Warm Cream-Ivory Editorial Matchup Header (100% Unified with Left Panel!) */}
      <div className="px-3.5 pt-3 pb-0 border-b border-[#ccc7bc] bg-[#e5e1d8] shrink-0 space-y-2.5">
        <div className="p-2.5 rounded-xl bg-[#f7f5f0] border border-[#ccc7bc] shadow-xs space-y-2">
          {/* Top Tag Row */}
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-extrabold text-[#5a6675] tracking-wide">对位战术分析</span>
            <span className="px-2 py-0.5 rounded-md bg-[#fce8eb] text-[#b91c3c] border border-[#f3c6ce] font-extrabold">
              {opp.styleTag}
            </span>
          </div>

          {/* Matchup Scoreline */}
          <div className="flex items-baseline justify-between gap-2">
            <div className="font-display text-2xl font-extrabold tracking-wide text-[#1c252c] leading-none whitespace-nowrap">
              3-4-2-1 <span className="text-[#949eab] text-base mx-1">VS</span>{' '}
              <span className="text-[#dc2626]">{opp.label}</span>
            </div>
            <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-[#e5eefc] text-[#1d4ed8] border border-[#bdd2f6] whitespace-nowrap shrink-0">
              无球 {tactic.oopFormationName.split(' ')[0]}
            </span>
          </div>

          {/* Crisp Adaptation Status Bar */}
          <div className="pt-2 border-t border-[#e6e1d7] flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-[11.5px] font-extrabold truncate ${
                auditIssues.length > 0 ? 'text-[#b45309]' : 'text-[#047857]'
              }`}
            >
              {auditIssues.length > 0 ? (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">
                {auditIssues.length > 0
                  ? `引擎检出 ${auditIssues.length} 项结构风险`
                  : isAdaptedNow
                    ? `0 冲突 · 已适配克制 ${opp.label}`
                    : `0 冲突 · 阵容结构健康`}
              </span>
            </span>
            <span className="font-display text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#047857] text-white shrink-0">
              {shapeInfo.attackShape.split(' ')[0]}
            </span>
          </div>
        </div>

        {/* Symmetrical Underline Tabs Matching Left Panel */}
        <div role="tablist" aria-label="对位分析视图" className="grid grid-cols-2 gap-1">
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'plan'}
            onClick={() => setRightTab('plan')}
            className={`inline-flex items-center justify-center gap-1.5 pb-2 pt-1 text-xs font-extrabold border-b-[2.5px] cursor-pointer transition-colors ${
              rightTab === 'plan'
                ? 'border-[#1c252c] text-[#1c252c]'
                : 'border-transparent text-[#586472] hover:text-[#1c252c]'
            }`}
          >
            <span>实战破局思路</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'diff'}
            onClick={() => setRightTab('diff')}
            className={`inline-flex items-center justify-center gap-1.5 pb-2 pt-1 text-xs font-extrabold border-b-[2.5px] cursor-pointer transition-colors ${
              rightTab === 'diff'
                ? 'border-[#047857] text-[#047857]'
                : 'border-transparent text-[#586472] hover:text-[#1c252c]'
            }`}
          >
            <span>自动适配明细</span>
            <span
              className={`font-display text-[10.5px] px-1.5 rounded-full ${
                rightTab === 'diff' ? 'bg-[#047857] text-white' : 'bg-[#d6d1c6] text-[#3a4a61]'
              }`}
            >
              {guide.autoChangesSummary.length}
            </span>
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-3.5 py-3 space-y-3">
        {/* Manual Apply CTA when not currently auto-adapted */}
        {!isAdaptedNow && (
          <button
            type="button"
            onClick={applyQuickMatchupCounter}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#047857] hover:bg-[#065f46] text-white text-xs font-extrabold shadow-xs cursor-pointer transition-all"
          >
            <Zap className="w-3.5 h-3.5 fill-current text-amber-200" aria-hidden="true" />
            <span>{guide.quickApplyLabel}</span>
          </button>
        )}

        {/* Live FM26 Tactical Health Diagnostics (only expands when user introduces real conflicts!) */}
        {auditIssues.length > 0 && (
          <div className="space-y-1.5 animate-fade-slide">
            {auditIssues.map((issue) => (
              <div
                key={issue.id}
                className={`p-2.5 rounded-xl border text-xs space-y-1 ${
                  issue.severity === 'error'
                    ? 'bg-[#fdf2f4] border-[#f2b8c3] border-l-4 border-l-[#dc2626]'
                    : 'bg-[#fef7e6] border-[#edd096] border-l-4 border-l-[#d97706]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[10.5px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                      issue.severity === 'error'
                        ? 'bg-[#dc2626] text-white'
                        : 'bg-[#d97706] text-white'
                    }`}
                  >
                    {issue.category}
                  </span>
                  <span className="font-bold text-[#1c252c] leading-snug">{issue.title}</span>
                </div>
                <p className="text-[11.5px] text-[#4b5867] leading-relaxed">{issue.detail}</p>
              </div>
            ))}
          </div>
        )}

        {rightTab === 'plan' ? (
          <div className="space-y-3 animate-fade-slide">
            {/* Core Headline Card */}
            <div className="p-3 rounded-xl bg-[#f7f5f0] border border-[#cfc9be] border-l-4 border-l-[#047857]">
              <div className="text-[10.5px] font-extrabold text-[#047857] uppercase tracking-wider mb-1">
                核心胜负手
              </div>
              <p className="text-[12.5px] font-extrabold text-[#1c252c] leading-relaxed">
                {guide.headline}
              </p>
            </div>

            {/* Clean Visual Matchup Meters & Key Battles */}
            <div className="p-3 rounded-xl bg-[#f7f5f0] border border-[#cfc9be] space-y-3">
              <div className="grid grid-cols-2 gap-2.5 pb-2.5 border-b border-[#e2ded5]">
                <div>
                  <div className="text-[10.5px] font-bold text-[#5a6980]">中前场动态对决</div>
                  <div className="text-xs font-extrabold text-[#1c252c] mt-0.5 leading-snug">
                    {guide.midfieldBattle}
                  </div>
                </div>
                <div>
                  <div className="text-[10.5px] font-bold text-[#5a6980]">后场破逼抢关键</div>
                  <div className="text-xs font-extrabold text-[#1c252c] mt-0.5 leading-snug">
                    {guide.buildupBattle}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-[#4e5d73]">边路反击压力</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${flankRisk.badge}`}>
                      {guide.flankRisk}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#e3dfd6] mt-1.5 overflow-hidden">
                    <div className={`h-full rounded-full ${flankRisk.bar} ${flankRisk.width}`} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-[#4e5d73]">身后反击威胁</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${counterRisk.badge}`}>
                      {guide.counterThreat}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#e3dfd6] mt-1.5 overflow-hidden">
                    <div className={`h-full rounded-full ${counterRisk.bar} ${counterRisk.width}`} />
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Crystal-Clear Non-Wrapping Tactical Insight Cards */}
            <div className="space-y-2">
              <div className="text-[11px] font-extrabold text-[#526074] uppercase tracking-wider px-0.5">
                怎么打 {opp.label} · 三大实操要点
              </div>
              {guide.keyPoints.map((kp, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#f7f5f0] border border-[#cfc9be] space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-extrabold whitespace-nowrap shrink-0 ${TAG_PILL[kp.tag]}`}
                    >
                      {kp.tag}
                    </span>
                    <h3 className="text-[12.5px] font-extrabold text-[#1c252c] leading-snug">
                      {kp.title}
                    </h3>
                  </div>
                  <p className="text-[11.5px] text-[#3f5069] leading-relaxed">{kp.detail}</p>
                </div>
              ))}
            </div>

            {/* Preston Tip Card */}
            <div className="p-3 rounded-xl bg-[#f6efe0] border border-[#dfd0ae] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#8a4b08]">
                <Lightbulb className="w-3.5 h-3.5 text-[#c26d0a] shrink-0" aria-hidden="true" />
                <span>普雷斯顿开档贴士</span>
              </div>
              <p className="text-[11.5px] text-[#5c3c12] leading-relaxed">{guide.prestonTip}</p>
            </div>
          </div>
        ) : (
          /* TAB 2: Structured Auto-Adaptation Change Diff List */
          <div className="space-y-3 animate-fade-slide">
            <div className="p-3 rounded-xl bg-[#f7f5f0] border border-[#cfc9be] space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1c252c]">
                  <Sparkles className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                  <span>对阵 {opp.label} 联动调整清单</span>
                </div>
                <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-md bg-[#e4dfd4] text-[#1c252c]">
                  {autoAdaptOpponent ? '自动生效中' : '手动模式'}
                </span>
              </div>

              <div className="space-y-2">
                {guide.autoChangesSummary.map((c, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-[#ece9e2] border border-[#d6d1c6] space-y-1"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md whitespace-nowrap shrink-0 ${
                          CATEGORY_PILL[c.category] ?? 'bg-[#1c252c] text-white'
                        }`}
                      >
                        {c.category}
                      </span>
                      <span className="text-xs font-extrabold text-[#1c252c] leading-snug">
                        {c.label}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#43546d] leading-relaxed pl-0.5">
                      {c.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Opponent Scouting Brief */}
            <div className="p-3 rounded-xl bg-[#f7f5f0] border border-[#cfc9be] space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1c252c]">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" aria-hidden="true" />
                <span>对手 {opp.label} 阵型特点</span>
              </div>
              <p className="text-[11.5px] text-[#43546d] leading-relaxed">{opp.summary}</p>
            </div>

            {/* Live Dynamic Shape Summary */}
            <div className="p-3 rounded-xl bg-[#eef7f2] border border-[#a9d9c2] space-y-1.5">
              <div className="text-xs font-extrabold text-[#065f46]">
                当前演化机制：{shapeInfo.attackShape} · {shapeInfo.restDefence}
              </div>
              <p className="text-[11.5px] text-[#285242] leading-relaxed">
                {shapeInfo.keyMechanism}
              </p>
              {recommendedPreset.id !== tactic.id && (
                <button
                  type="button"
                  onClick={() => selectPreset(recommendedPreset.id)}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-extrabold text-[#047857] hover:underline cursor-pointer"
                >
                  切换到推荐基底方案：{recommendedPreset.name} →
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
