import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Lightbulb,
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

const RISK_BAR: Record<'低' | '中' | '高', { bar: string; width: string }> = {
  低: { bar: 'bg-[#7d8b96]', width: 'w-1/3' },
  中: { bar: 'bg-[#94724a]', width: 'w-2/3' },
  高: { bar: 'bg-[#9e4747]', width: 'w-11/12' },
};

/**
 * Strictly diffs the active tactic against Preston's 1st base formation
 * (`pne-possession` 美丽传控主战术). Only changed items are emitted — zero unchanged noise.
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

  const flankRisk = RISK_BAR[guide.flankRisk];
  const counterRisk = RISK_BAR[guide.counterThreat];

  return (
    <aside className="panel-surface border-l flex flex-col h-full min-h-0 overflow-hidden">
      {/* Calm Monochrome Warm-Cream Matchup Header */}
      <div className="px-4 pt-3.5 pb-0 border-b border-[#d5cfc2] bg-[#ece8df] shrink-0 space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-semibold text-[#6a7480]">对位战术分析</span>
            <span className="text-[#525e6a] font-medium">{opp.styleTag}</span>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <div className="font-display text-[26px] font-extrabold tracking-wide text-[#1c252c] leading-none whitespace-nowrap">
              3-4-2-1 <span className="text-[#949ba3] text-base mx-0.5 font-bold">VS</span>{' '}
              <span className="text-[#1c252c]">{opp.label}</span>
            </div>
            <span className="text-[11px] font-semibold text-[#525e6a] whitespace-nowrap shrink-0">
              无球 {tactic.oopFormationName.split(' ')[0]}
            </span>
          </div>

          {/* Single Quiet Status Line (No Multi-Color Pill Clutter) */}
          <div className="pt-1 flex items-center justify-between gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 font-semibold truncate ${
                auditIssues.length > 0 ? 'text-[#9a5410]' : 'text-[#047857]'
              }`}
            >
              {auditIssues.length > 0 ? (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">
                {auditIssues.length > 0
                  ? `检出 ${auditIssues.length} 项结构风险`
                  : isAdaptedNow
                    ? `0 冲突 · 已适配 ${opp.label}`
                    : '0 冲突 · 阵容健康'}
              </span>
            </span>
            <span className="font-display text-xs font-bold text-[#1c252c] bg-[#e2ddd2] px-2 py-0.5 rounded shrink-0">
              进攻态 {shapeInfo.attackShape.split(' ')[0]}
            </span>
          </div>
        </div>

        {/* Minimal Underline Tabs */}
        <div role="tablist" aria-label="对位分析视图" className="grid grid-cols-2 gap-1">
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'plan'}
            onClick={() => setRightTab('plan')}
            className={`pb-2 pt-0.5 text-xs font-semibold border-b-2 cursor-pointer transition-colors ${
              rightTab === 'plan'
                ? 'border-[#1c252c] text-[#1c252c]'
                : 'border-transparent text-[#6a7480] hover:text-[#1c252c]'
            }`}
          >
            破局思路
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'diff'}
            onClick={() => setRightTab('diff')}
            className={`inline-flex items-center justify-center gap-1.5 pb-2 pt-0.5 text-xs font-semibold border-b-2 cursor-pointer transition-colors ${
              rightTab === 'diff'
                ? 'border-[#1c252c] text-[#1c252c]'
                : 'border-transparent text-[#6a7480] hover:text-[#1c252c]'
            }`}
          >
            <span>角色与指令变动</span>
            <span
              className={`font-display text-[11px] font-bold px-1.5 rounded-full leading-4 ${
                diffRows.length > 0
                  ? rightTab === 'diff'
                    ? 'bg-[#047857] text-white'
                    : 'bg-[#d9e8e0] text-[#046c4e]'
                  : 'bg-[#dfdad0] text-[#6a7480]'
              }`}
            >
              {diffRows.length}
            </span>
          </button>
        </div>
      </div>

      {/* Scrollable Calm Editorial Content */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-4 py-3.5 space-y-4">
        {!isAdaptedNow && (
          <button
            type="button"
            onClick={applyQuickMatchupCounter}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#1c252c] hover:bg-[#2b3640] text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{guide.quickApplyLabel}</span>
          </button>
        )}

        {/* Live Conflict Warnings (Only Rendered When Real Conflicts Exist) */}
        {auditIssues.length > 0 && (
          <div className="rounded-xl bg-[#fbf5ec] border border-[#e3cca6] divide-y divide-[#ebd9bc]">
            {auditIssues.map((issue) => (
              <div key={issue.id} className="p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#7c3e08]">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#b45309]" aria-hidden="true" />
                  <span>{issue.title}</span>
                </div>
                <p className="text-[11.5px] text-[#5e462c] leading-relaxed pl-5">
                  {issue.detail}
                </p>
              </div>
            ))}
          </div>
        )}

        {rightTab === 'plan' ? (
          <div className="space-y-4 animate-fade-slide">
            {/* Core Verdict — Quiet Left Rule */}
            <div className="pl-3 border-l-2 border-[#047857] space-y-1">
              <div className="text-[11px] font-semibold text-[#6a7480]">核心胜负手</div>
              <p className="text-[13px] font-bold text-[#1c252c] leading-relaxed">
                {guide.headline}
              </p>
            </div>

            {/* Clean Hairline Summary Metrics (No Clashing Color Pills) */}
            <div className="rounded-xl bg-[#f7f5f0] border border-[#d6d0c4] p-3 space-y-3">
              <div className="grid grid-cols-2 gap-3 pb-2.5 border-b border-[#e5e0d6]">
                <div>
                  <div className="text-[11px] text-[#6a7480]">中前场对决</div>
                  <div className="text-xs font-bold text-[#1c252c] mt-0.5 leading-snug">
                    {guide.midfieldBattle}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#6a7480]">后场破逼抢</div>
                  <div className="text-xs font-bold text-[#1c252c] mt-0.5 leading-snug">
                    {guide.buildupBattle}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#6a7480]">边路压力</span>
                    <span className="font-bold text-[#1c252c]">{guide.flankRisk}</span>
                  </div>
                  <div className="h-1 rounded-full bg-[#e3dfd6] mt-1.5 overflow-hidden">
                    <div className={`h-full rounded-full ${flankRisk.bar} ${flankRisk.width}`} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#6a7480]">反击威胁</span>
                    <span className="font-bold text-[#1c252c]">{guide.counterThreat}</span>
                  </div>
                  <div className="h-1 rounded-full bg-[#e3dfd6] mt-1.5 overflow-hidden">
                    <div className={`h-full rounded-full ${counterRisk.bar} ${counterRisk.width}`} />
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Editorial Key Points List (Single Quiet Hairline Card) */}
            <section className="space-y-1.5">
              <div className="text-[11px] font-semibold text-[#6a7480] px-0.5">
                怎么打 {opp.label}
              </div>
              <div className="rounded-xl bg-[#f7f5f0] border border-[#d6d0c4] divide-y divide-[#e5e0d6]">
                {guide.keyPoints.map((kp, idx) => (
                  <div key={idx} className="p-3 space-y-1">
                    <div className="flex items-baseline gap-2">
                      <span
                        className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                          kp.tag === '进攻破局' ? 'text-[#047857]' : 'text-[#525e6a]'
                        }`}
                      >
                        {kp.tag}
                      </span>
                      <span className="text-[#c5bfb3] shrink-0">·</span>
                      <h3 className="text-[12.5px] font-bold text-[#1c252c] leading-snug">
                        {kp.title}
                      </h3>
                    </div>
                    <p className="text-[12px] text-[#4e5964] leading-relaxed">{kp.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Restrained Warm-Stone Preston Tip */}
            <div className="p-3 rounded-xl bg-[#e9e5dc] border border-[#d7d1c5] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#1c252c]">
                <Lightbulb className="w-3.5 h-3.5 text-[#5f6b77] shrink-0" aria-hidden="true" />
                <span>实操贴士</span>
              </div>
              <p className="text-[11.5px] text-[#4e5964] leading-relaxed">{guide.prestonTip}</p>
            </div>
          </div>
        ) : (
          /* TAB 2: STRICT DIFF ONLY vs 1st Base Formation (美丽传控) */
          <div className="space-y-3.5 animate-fade-slide">
            <div className="flex items-center justify-between text-[11px] px-0.5">
              <span className="font-semibold text-[#525e6a]">
                对比基准：主战术「美丽传控」
              </span>
              <span className="text-[#6a7480] whitespace-nowrap">
                {autoAdaptOpponent ? '自动联动' : '手动模式'}
              </span>
            </div>

            {groupedRows.length > 0 ? (
              <div className="space-y-3">
                {groupedRows.map((grp) => (
                  <section
                    key={grp.group}
                    className="rounded-xl bg-[#f7f5f0] border border-[#d6d0c4] overflow-hidden"
                  >
                    <div className="px-3 py-1.5 bg-[#ebe7de] border-b border-[#dad4c7] flex items-center justify-between">
                      <span className="text-[11.5px] font-bold text-[#1c252c]">{grp.group}</span>
                      <span className="text-[11px] font-semibold text-[#6a7480]">
                        {grp.items.length} 项变动
                      </span>
                    </div>

                    <div className="divide-y divide-[#e6e1d7]">
                      {grp.items.map((row) => (
                        <div
                          key={row.key}
                          className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-semibold text-[#1c252c]">{row.label}</span>
                            {row.subLabel && (
                              <span className="font-display text-[11px] text-[#6a7480] ml-1.5">
                                {row.subLabel}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              title={row.fromSub}
                              className="text-[11.5px] text-[#74808c] font-medium whitespace-nowrap"
                            >
                              {row.fromValue}
                            </span>
                            <ArrowRight
                              className="w-3 h-3 text-[#9aa3ad] shrink-0"
                              aria-hidden="true"
                            />
                            <span
                              title={row.toSub}
                              className="px-1.5 py-0.5 rounded bg-[#047857] text-white text-[11.5px] font-semibold whitespace-nowrap"
                            >
                              {row.toValue}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              /* Clean Honest Empty State When Matches Base Tactic 1 */
              <div className="p-4 rounded-xl bg-[#f7f5f0] border border-[#d6d0c4] text-center space-y-1.5">
                <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#e3eee8] text-[#047857] mx-auto">
                  <Check className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="text-xs font-bold text-[#1c252c]">
                  当前与第一套主战术完全一致
                </div>
                <p className="text-[11.5px] text-[#6a7480] leading-relaxed">
                  这里仅展示相对「美丽传控」有改动的位置角色与指令。切换至 4-3-3、5-2-3、5-3-2 等对手，或手动修改任意角色后将自动逐行显示。
                </p>
              </div>
            )}

            {/* Quiet Opponent Note */}
            <div className="p-3 rounded-xl bg-[#f7f5f0] border border-[#d6d0c4] space-y-1">
              <div className="text-xs font-bold text-[#1c252c]">
                对手 {opp.label} 特点
              </div>
              <p className="text-[11.5px] text-[#4e5964] leading-relaxed">{opp.summary}</p>
            </div>

            {recommendedPreset.id !== tactic.id && (
              <button
                type="button"
                onClick={() => selectPreset(recommendedPreset.id)}
                className="w-full py-2 px-3 rounded-lg bg-[#e9e5dc] hover:bg-[#ded9ce] text-[#1c252c] text-xs font-semibold cursor-pointer transition-colors"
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
