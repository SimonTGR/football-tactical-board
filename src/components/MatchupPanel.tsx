import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  getRoleDef,
  IP_TI_CARDS,
  MENTALITY_META,
  OOP_TI_CARDS,
} from '../data/fm26Roles';
import { MATCHUP_GUIDES, OPPONENT_FORMATIONS } from '../data/opponents';
import { PRESTON_TACTICS } from '../data/prestonTactics';
import { describeDynamicAttackShape } from '../engine/simulator';
import { auditTactic } from '../engine/tacticAudit';
import { useSimulatorStore } from '../store/useSimulatorStore';
import type { TacticConfig } from '../types/fm26';

type RightTab = 'plan' | 'diff';

interface ExactDiffRow {
  key: string;
  group: '心态与阵型' | '持球角色' | '无球角色' | '持球指令' | '无球指令';
  label: string;
  subLabel?: string;
  fromValue: string;
  toValue: string;
  fromSub?: string;
  toSub?: string;
}

const GROUP_ORDER: ExactDiffRow['group'][] = [
  '心态与阵型',
  '持球角色',
  '无球角色',
  '持球指令',
  '无球指令',
];

const RISK_STYLE: Record<'低' | '中' | '高', { bar: string; width: string; text: string }> = {
  低: { bar: 'bg-[#059669]', width: 'w-1/3', text: 'text-[#047857]' },
  中: { bar: 'bg-[#d97706]', width: 'w-2/3', text: 'text-[#b45309]' },
  高: { bar: 'bg-[#dc2626]', width: 'w-11/12', text: 'text-[#b91c1c]' },
};

/**
 * Strictly diffs the active tactic against Preston's 1st base formation
 * (`pne-possession` 美丽传控主战术). Only changed items are emitted.
 */
function computeDiffFromMain(base: TacticConfig, current: TacticConfig): ExactDiffRow[] {
  const rows: ExactDiffRow[] = [];

  if (base.mentality !== current.mentality) {
    rows.push({
      key: 'mentality',
      group: '心态与阵型',
      label: '球队心态',
      fromValue: MENTALITY_META[base.mentality].label,
      toValue: MENTALITY_META[current.mentality].label,
    });
  }
  if (base.oopFormationName !== current.oopFormationName) {
    rows.push({
      key: 'oop-formation',
      group: '心态与阵型',
      label: '无球阵型',
      fromValue: base.oopFormationName.split(' ')[0],
      toValue: current.oopFormationName.split(' ')[0],
    });
  }

  for (let i = 0; i < current.slots.length; i++) {
    const bs = base.slots[i];
    const cs = current.slots[i];
    if (!bs || !cs) continue;

    if (bs.ipRole !== cs.ipRole) {
      rows.push({
        key: `ip-slot-${i}`,
        group: '持球角色',
        label: cs.slotLabel,
        subLabel: cs.ipPosLabel,
        fromValue: bs.ipRole,
        fromSub: getRoleDef(bs.ipRole, 'ip')?.nameZh,
        toValue: cs.ipRole,
        toSub: getRoleDef(cs.ipRole, 'ip')?.nameZh,
      });
    }
    if (bs.oopRole !== cs.oopRole || bs.oopPosLabel !== cs.oopPosLabel) {
      rows.push({
        key: `oop-slot-${i}`,
        group: '无球角色',
        label: cs.slotLabel,
        subLabel:
          bs.oopPosLabel !== cs.oopPosLabel
            ? `${bs.oopPosLabel}→${cs.oopPosLabel}`
            : cs.oopPosLabel,
        fromValue: bs.oopRole,
        fromSub: getRoleDef(bs.oopRole, 'oop')?.nameZh,
        toValue: cs.oopRole,
        toSub: getRoleDef(cs.oopRole, 'oop')?.nameZh,
      });
    }
  }

  for (const card of IP_TI_CARDS) {
    const bv = base.instructions.inPossession[card.key];
    const cv = current.instructions.inPossession[card.key];
    if (bv !== cv) {
      rows.push({
        key: `ip-ti-${card.key}`,
        group: '持球指令',
        label: card.title,
        fromValue: card.options.find((o) => o.value === bv)?.label ?? String(bv),
        toValue: card.options.find((o) => o.value === cv)?.label ?? String(cv),
      });
    }
  }

  for (const card of OOP_TI_CARDS) {
    const bv = base.instructions.outOfPossession[card.key];
    const cv = current.instructions.outOfPossession[card.key];
    if (bv !== cv) {
      rows.push({
        key: `oop-ti-${card.key}`,
        group: '无球指令',
        label: card.title,
        fromValue: card.options.find((o) => o.value === bv)?.label ?? String(bv),
        toValue: card.options.find((o) => o.value === cv)?.label ?? String(cv),
      });
    }
  }

  return rows;
}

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

  const diffRows = useMemo(
    () => computeDiffFromMain(PRESTON_TACTICS['pne-possession'], tactic),
    [tactic]
  );

  const groupedRows = useMemo(
    () =>
      GROUP_ORDER.map((group) => ({
        group,
        items: diffRows.filter((row) => row.group === group),
      })).filter((g) => g.items.length > 0),
    [diffRows]
  );

  const flankRisk = RISK_STYLE[guide.flankRisk];
  const counterRisk = RISK_STYLE[guide.counterThreat];

  return (
    <aside className="panel-surface border-l flex flex-col h-full min-h-0 overflow-hidden">
      {/* Top Matchup Header: Clear Left(Us · Emerald) vs Right(Opponent · Crimson) Split Card */}
      <div className="px-3.5 pt-3 pb-2.5 border-b border-[#c9c3b6] bg-[#ded9ce] shrink-0 space-y-2.5">
        <div className="rounded-xl bg-[#fcfbf8] border border-[#c9c3b6] shadow-[0_2px_6px_rgba(20,30,40,0.06)] overflow-hidden">
          {/* Split Us vs Opponent Scoreboard */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-stretch">
            {/* Home / Preston Side */}
            <div className="p-2.5 border-t-[3px] border-t-[#047857] bg-[#f4faf7]">
              <div className="flex items-center justify-between text-[10.5px] font-bold text-[#047857]">
                <span>我方 · 普雷斯顿</span>
              </div>
              <div className="font-display text-[24px] font-extrabold text-[#111c24] leading-tight mt-0.5">
                3-4-2-1
              </div>
              <div className="text-[10.5px] font-semibold text-[#475569] mt-0.5 truncate">
                攻 {shapeInfo.attackShape.split(' ')[0]} · 防 {tactic.oopFormationName.split(' ')[0]}
              </div>
            </div>

            {/* Center VS Divider */}
            <div className="flex flex-col items-center justify-center px-1.5 bg-[#f2efe8] border-x border-[#e4dfd5]">
              <span className="font-display text-[11px] font-extrabold text-[#64748b] tracking-wider">
                VS
              </span>
            </div>

            {/* Opponent Side */}
            <div className="p-2.5 border-t-[3px] border-t-[#c81e3a] bg-[#fdf5f6] text-right">
              <div className="text-[10.5px] font-bold text-[#b91c3c]">
                对手 · {opp.styleTag}
              </div>
              <div className="font-display text-[24px] font-extrabold text-[#b91c3c] leading-tight mt-0.5">
                {opp.label}
              </div>
              <div className="text-[10.5px] font-semibold text-[#64748b] mt-0.5 truncate">
                红棋客队阵型
              </div>
            </div>
          </div>

          {/* Crisp Health & Auto-Adapt Footer Bar */}
          <div className="px-2.5 py-1.5 bg-[#f6f4ee] border-t border-[#e4dfd5] flex items-center justify-between gap-2 text-[11px]">
            <span
              className={`inline-flex items-center gap-1 font-bold truncate ${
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
                  ? `检出 ${auditIssues.length} 项结构风险`
                  : isAdaptedNow
                    ? `0 冲突 · 已自动适配克制`
                    : '0 冲突 · 阵容结构健康'}
              </span>
            </span>
            <span className="text-[10.5px] font-bold text-[#525e6a] shrink-0">
              {autoAdaptOpponent ? '自动联动' : '手动'}
            </span>
          </div>
        </div>

        {/* Distinct Segmented Tab Switcher */}
        <div
          role="tablist"
          aria-label="对位分析视图"
          className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#d1cbc0] border border-[#c3bdb0]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'plan'}
            onClick={() => setRightTab('plan')}
            className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              rightTab === 'plan'
                ? 'bg-[#fcfbf8] text-[#111c24] shadow-xs'
                : 'text-[#4e5964] hover:text-[#111c24]'
            }`}
          >
            破局思路
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'diff'}
            onClick={() => setRightTab('diff')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              rightTab === 'diff'
                ? 'bg-[#fcfbf8] text-[#111c24] shadow-xs'
                : 'text-[#4e5964] hover:text-[#111c24]'
            }`}
          >
            <span>角色与指令变动</span>
            <span
              className={`font-display text-[11px] font-extrabold px-1.5 rounded-full leading-4 ${
                diffRows.length > 0
                  ? 'bg-[#047857] text-white'
                  : 'bg-[#bdb6a8] text-[#3a434c]'
              }`}
            >
              {diffRows.length}
            </span>
          </button>
        </div>
      </div>

      {/* Scrollable Workspace: Crisp Elevated White-Ivory Cards over Warm-Stone Surface */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-3.5 py-3 space-y-3">
        {!isAdaptedNow && (
          <button
            type="button"
            onClick={applyQuickMatchupCounter}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#047857] hover:bg-[#065f46] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
          >
            <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{guide.quickApplyLabel}</span>
          </button>
        )}

        {/* Live Conflict Warnings */}
        {auditIssues.length > 0 && (
          <div className="space-y-2 animate-fade-slide">
            {auditIssues.map((issue) => (
              <div
                key={issue.id}
                className="p-3 rounded-xl bg-[#fff8ed] border border-[#e3c28d] border-l-4 border-l-[#d97706] shadow-2xs space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#92400e]">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{issue.title}</span>
                </div>
                <p className="text-[11.5px] text-[#5e462c] leading-relaxed">{issue.detail}</p>
              </div>
            ))}
          </div>
        )}

        {rightTab === 'plan' ? (
          <div className="space-y-3 animate-fade-slide">
            {/* Module 1: Core Tactical Verdict Card */}
            <section className="p-3 rounded-xl bg-[#fcfbf8] border border-[#c9c3b6] border-l-4 border-l-[#047857] shadow-[0_1px_3px_rgba(20,30,40,0.06)] space-y-1">
              <div className="text-[10.5px] font-extrabold text-[#047857] tracking-wider">
                核心胜负手
              </div>
              <p className="text-[13px] font-bold text-[#111c24] leading-snug">
                {guide.headline}
              </p>
            </section>

            {/* Module 2: Matchup Metrics Grid (2 Distinct Elevated Bricks) */}
            <section className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-[#fcfbf8] border border-[#c9c3b6] shadow-[0_1px_3px_rgba(20,30,40,0.05)] space-y-2">
                <div>
                  <div className="text-[10.5px] font-semibold text-[#64748b]">中前场对决</div>
                  <div className="text-xs font-extrabold text-[#111c24] mt-0.5 leading-snug">
                    {guide.midfieldBattle}
                  </div>
                </div>
                <div className="pt-1.5 border-t border-[#ebe7de]">
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="text-[#64748b] font-semibold">边路压力</span>
                    <span className={`font-extrabold ${flankRisk.text}`}>{guide.flankRisk}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#e6e1d7] mt-1 overflow-hidden">
                    <div className={`h-full rounded-full ${flankRisk.bar} ${flankRisk.width}`} />
                  </div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[#fcfbf8] border border-[#c9c3b6] shadow-[0_1px_3px_rgba(20,30,40,0.05)] space-y-2">
                <div>
                  <div className="text-[10.5px] font-semibold text-[#64748b]">后场破逼抢</div>
                  <div className="text-xs font-extrabold text-[#111c24] mt-0.5 leading-snug">
                    {guide.buildupBattle}
                  </div>
                </div>
                <div className="pt-1.5 border-t border-[#ebe7de]">
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="text-[#64748b] font-semibold">反击威胁</span>
                    <span className={`font-extrabold ${counterRisk.text}`}>
                      {guide.counterThreat}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#e6e1d7] mt-1 overflow-hidden">
                    <div className={`h-full rounded-full ${counterRisk.bar} ${counterRisk.width}`} />
                  </div>
                </div>
              </div>
            </section>

            {/* Module 3: 3 Independent Numbered Strategy Cards (Clear Separation!) */}
            <section className="space-y-2">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[11px] font-extrabold text-[#475569] tracking-wide">
                  对阵 {opp.label} · 三步实操拆解
                </span>
              </div>

              {guide.keyPoints.map((kp, idx) => {
                const isDef = kp.tag === '防守要点';
                return (
                  <article
                    key={idx}
                    className="p-3 rounded-xl bg-[#fcfbf8] border border-[#c9c3b6] shadow-[0_1px_3px_rgba(20,30,40,0.06)] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-bold text-white whitespace-nowrap ${
                          isDef ? 'bg-[#1e40af]' : 'bg-[#047857]'
                        }`}
                      >
                        {isDef ? (
                          <Shield className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>
                          0{idx + 1} · {kp.tag}
                        </span>
                      </span>
                    </div>
                    <h3 className="text-[13px] font-extrabold text-[#111c24] leading-snug">
                      {kp.title}
                    </h3>
                    <p className="text-[12px] text-[#475569] leading-relaxed">{kp.detail}</p>
                  </article>
                );
              })}
            </section>

            {/* Module 4: Coach Tip Card */}
            <section className="p-3 rounded-xl bg-[#f3efe6] border border-[#c9c3b6] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#111c24]">
                <Lightbulb className="w-3.5 h-3.5 text-[#047857] shrink-0" aria-hidden="true" />
                <span>普雷斯顿实操贴士</span>
              </div>
              <p className="text-[12px] text-[#475569] leading-relaxed">{guide.prestonTip}</p>
            </section>
          </div>
        ) : (
          /* TAB 2: STRICT DIFF ONLY vs 1st Base Formation (美丽传控) */
          <div className="space-y-3 animate-fade-slide">
            <div className="px-3 py-2 rounded-lg bg-[#d9d4c9] text-[11.5px] font-bold text-[#1f2937] flex items-center justify-between">
              <span>对比基准：第一套主战术「美丽传控」</span>
              <span className="text-[#047857]">{diffRows.length} 项改动</span>
            </div>

            {groupedRows.length > 0 ? (
              <div className="space-y-2.5">
                {groupedRows.map((grp) => {
                  const isOop = grp.group === '无球角色' || grp.group === '无球指令';
                  return (
                    <section
                      key={grp.group}
                      className="rounded-xl bg-[#fcfbf8] border border-[#c9c3b6] shadow-[0_1px_3px_rgba(20,30,40,0.06)] overflow-hidden"
                    >
                      <div
                        className={`px-3 py-1.5 border-b border-[#ded9ce] flex items-center justify-between ${
                          isOop ? 'bg-[#edf3fc]' : 'bg-[#ebf6f0]'
                        }`}
                      >
                        <span
                          className={`text-[11.5px] font-extrabold ${
                            isOop ? 'text-[#1e40af]' : 'text-[#047857]'
                          }`}
                        >
                          {grp.group}
                        </span>
                        <span className="text-[11px] font-bold text-[#475569]">
                          {grp.items.length} 项
                        </span>
                      </div>

                      <div className="divide-y divide-[#e8e3d9]">
                        {grp.items.map((row) => (
                          <div
                            key={row.key}
                            className="px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="font-bold text-[#111c24]">{row.label}</span>
                              {row.subLabel && (
                                <span className="font-display text-[11px] font-bold text-[#64748b] ml-1.5">
                                  {row.subLabel}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                title={row.fromSub}
                                className="px-1.5 py-0.5 rounded bg-[#ebe7de] text-[#64748b] text-[11px] font-semibold line-through decoration-[#94a3b8] whitespace-nowrap"
                              >
                                {row.fromValue}
                              </span>
                              <ArrowRight
                                className="w-3.5 h-3.5 text-[#64748b] shrink-0"
                                aria-hidden="true"
                              />
                              <span
                                title={row.toSub}
                                className={`px-2 py-0.5 rounded text-white text-[11.5px] font-bold whitespace-nowrap ${
                                  isOop ? 'bg-[#1e40af]' : 'bg-[#047857]'
                                }`}
                              >
                                {row.toValue}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="p-5 rounded-xl bg-[#fcfbf8] border border-[#c9c3b6] shadow-[0_1px_3px_rgba(20,30,40,0.06)] text-center space-y-2">
                <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#e3f3eb] text-[#047857] mx-auto">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="text-[13px] font-extrabold text-[#111c24]">
                  当前与第一套主战术完全一致
                </div>
                <p className="text-[12px] text-[#64748b] leading-relaxed">
                  这里只展示相对「美丽传控」有改动的位置与指令。切换到 4-3-3、5-2-3、5-3-2 等对手，或手动修改任意角色后将在此逐行对比显示。
                </p>
              </div>
            )}

            {/* Opponent Brief Card */}
            <section className="p-3 rounded-xl bg-[#fcfbf8] border border-[#c9c3b6] border-l-4 border-l-[#c81e3a] shadow-[0_1px_3px_rgba(20,30,40,0.05)] space-y-1">
              <div className="text-xs font-extrabold text-[#b91c3c]">
                对手 {opp.label} 特点
              </div>
              <p className="text-[12px] text-[#475569] leading-relaxed">{opp.summary}</p>
            </section>

            {recommendedPreset.id !== tactic.id && (
              <button
                type="button"
                onClick={() => selectPreset(recommendedPreset.id)}
                className="w-full py-2 px-3 rounded-xl bg-[#111c24] hover:bg-[#1f2f3b] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                切回推荐基底：{recommendedPreset.name}
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
