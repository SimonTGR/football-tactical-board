import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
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
import { DefenseLineIcon, FootballIcon } from './TacticPhaseIcons';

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

const RISK_DOT: Record<'低' | '中' | '高', { dot: string; text: string }> = {
  低: { dot: 'bg-[#047857]', text: 'text-[#047857]' },
  中: { dot: 'bg-[#b45309]', text: 'text-[#854d0e]' },
  高: { dot: 'bg-[#1e293b]', text: 'text-[#1e293b]' },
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

  const flankRisk = RISK_DOT[guide.flankRisk];
  const counterRisk = RISK_DOT[guide.counterThreat];

  return (
    <aside className="panel-surface border-l flex flex-col h-full min-h-0 overflow-hidden">
      {/* Full-Bleed Architectural Matchday Banner (NO nested white card box!) */}
      <header className="relative bg-[#f4f1e8] border-b border-[#ccc6b8] shrink-0 overflow-hidden">
        {/* Subtle Tactical Pitch Center-Circle Watermark */}
        <svg
          viewBox="0 0 320 112"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.07]"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <line x1="160" y1="0" x2="160" y2="112" stroke="#047857" strokeWidth="1.5" />
          <circle cx="160" cy="52" r="34" fill="none" stroke="#047857" strokeWidth="1.5" />
          <circle cx="160" cy="52" r="3" fill="#047857" />
        </svg>

        {/* Matchup Scoreboard Typography */}
        <div className="relative px-4 pt-3.5 pb-2.5 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#047857]">
              <span className="w-2 h-2 rounded-full bg-[#047857]" />
              <span>普雷斯顿 · 我方</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#475569]">
              <span>对手 · {opp.styleTag}</span>
              <span className="w-2 h-2 rounded-full bg-[#1e293b]" />
            </span>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-baseline gap-2">
            <div className="font-display text-[30px] font-extrabold text-[#047857] leading-none tracking-tight">
              3-4-2-1
            </div>
            <span className="font-display text-xs font-extrabold text-[#8a949e] tracking-widest pb-1">
              VS
            </span>
            <div className="font-display text-[30px] font-extrabold text-[#1e293b] leading-none tracking-tight text-right">
              {opp.label}
            </div>
          </div>

          {/* Crisp Telemetry Strip */}
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#ded9cd] text-[11px]">
            <span className="font-semibold text-[#4b5865] truncate">
              攻 <strong className="font-display text-[#142029]">{shapeInfo.attackShape.split(' ')[0]}</strong>
              <span className="mx-1.5 text-[#b5afa2]">·</span>
              防 <strong className="font-display text-[#2b5b84]">{tactic.oopFormationName.split(' ')[0]}</strong>
            </span>

            <span
              className={`inline-flex items-center gap-1 font-bold shrink-0 ${
                auditIssues.length > 0 ? 'text-[#92400e]' : 'text-[#047857]'
              }`}
            >
              {auditIssues.length > 0 ? (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>
                {auditIssues.length > 0
                  ? `${auditIssues.length} 项提醒`
                  : isAdaptedNow
                    ? '0 冲突 · 自动适配'
                    : autoAdaptOpponent
                      ? '0 冲突 · 联动开'
                      : '0 冲突 · 手动'}
              </span>
            </span>
          </div>
        </div>

        {/* Flush Underline Navigation Tabs (Symmetric with Left Sidebar!) */}
        <div
          role="tablist"
          aria-label="对位分析视图"
          className="relative grid grid-cols-2 px-3 bg-[#ebe7dd]/80 border-t border-[#dad4c7]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'plan'}
            onClick={() => setRightTab('plan')}
            className={`py-2 text-xs font-extrabold border-b-[2.5px] cursor-pointer transition-colors ${
              rightTab === 'plan'
                ? 'border-[#047857] text-[#047857]'
                : 'border-transparent text-[#586573] hover:text-[#142029]'
            }`}
          >
            破局思路
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'diff'}
            onClick={() => setRightTab('diff')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-extrabold border-b-[2.5px] cursor-pointer transition-colors ${
              rightTab === 'diff'
                ? 'border-[#1e293b] text-[#142029]'
                : 'border-transparent text-[#586573] hover:text-[#142029]'
            }`}
          >
            <span>角色与指令变动</span>
            <span
              className={`font-display text-[11px] font-extrabold px-1.5 rounded-full leading-4 ${
                diffRows.length > 0
                  ? 'bg-[#047857] text-white'
                  : 'bg-[#cdc7ba] text-[#454f59]'
              }`}
            >
              {diffRows.length}
            </span>
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-3.5 py-3.5 space-y-4">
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
                className="p-3 rounded-xl bg-[#fbf6ec] border border-[#dfc89e] border-l-4 border-l-[#b45309] space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#92400e]">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{issue.title}</span>
                </div>
                <p className="text-[11.5px] text-[#5e4a31] leading-relaxed">{issue.detail}</p>
              </div>
            ))}
          </div>
        )}

        {rightTab === 'plan' ? (
          <div className="space-y-4 animate-fade-slide">
            {/* Open Editorial Tactical Brief (Directly on warm stone — NO card box, strong contrast with cards below!) */}
            <section className="space-y-3">
              <div className="pl-3 border-l-[3px] border-[#047857] space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold text-[#047857] tracking-wider">
                    核心胜负手
                  </span>
                  <div className="flex items-center gap-2.5 text-[11px] font-bold">
                    <span className={`inline-flex items-center gap-1 ${flankRisk.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${flankRisk.dot}`} />
                      边路 {guide.flankRisk}
                    </span>
                    <span className={`inline-flex items-center gap-1 ${counterRisk.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${counterRisk.dot}`} />
                      反击 {guide.counterThreat}
                    </span>
                  </div>
                </div>
                <p className="text-[14px] font-extrabold text-[#142029] leading-snug">
                  {guide.headline}
                </p>
              </div>

              {/* Sleek Recessed 2-Column Tactical Key-Factors Strip (Distinct from white cards below) */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-[#ede8de] border border-[#d1cabd] px-2.5 py-2 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-[#047857]/12 text-[#047857] shrink-0">
                      <Compass className="w-3 h-3" aria-hidden="true" />
                    </span>
                    <span className="text-[10.5px] font-bold text-[#4b5865]">中前场格局</span>
                  </div>
                  <div className="text-[12px] font-extrabold text-[#142029] leading-snug">
                    {guide.midfieldBattle}
                  </div>
                </div>

                <div className="rounded-lg bg-[#ede8de] border border-[#d1cabd] px-2.5 py-2 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-[#2b5b84]/14 text-[#2b5b84] shrink-0">
                      <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    </span>
                    <span className="text-[10.5px] font-bold text-[#4b5865]">后场破逼抢</span>
                  </div>
                  <div className="text-[12px] font-extrabold text-[#142029] leading-snug">
                    {guide.buildupBattle}
                  </div>
                </div>
              </div>
            </section>

            {/* 3 Elevated Breakdown Cards (Now pop sharply below the open editorial top!) */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[11px] font-extrabold text-[#4b5865] tracking-wide">
                  对阵 {opp.label} · 三步实操拆解
                </span>
              </div>

              {guide.keyPoints.map((kp, idx) => {
                const isDef = kp.tag === '防守要点';
                return (
                  <article
                    key={idx}
                    className="p-3 rounded-xl bg-[#fcfbf8] border border-[#cdc7ba] shadow-[0_1px_3px_rgba(24,32,40,0.06)] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10.5px] font-bold text-white whitespace-nowrap ${
                          isDef ? 'bg-[#2b5b84]' : 'bg-[#047857]'
                        }`}
                      >
                        {isDef ? (
                          <DefenseLineIcon className="w-3.5 h-3.5" />
                        ) : (
                          <FootballIcon className="w-3.5 h-3.5" />
                        )}
                        <span>
                          0{idx + 1} · {kp.tag}
                        </span>
                      </span>
                    </div>
                    <h3 className="text-[13px] font-extrabold text-[#142029] leading-snug">
                      {kp.title}
                    </h3>
                    <p className="text-[12px] text-[#4b5865] leading-relaxed">{kp.detail}</p>
                  </article>
                );
              })}
            </section>

            {/* Subtle Coach Tip Footer (Flat tinted note, not competing with action cards) */}
            <section className="pt-2.5 border-t border-[#c8c2b4] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#142029]">
                <Lightbulb className="w-3.5 h-3.5 text-[#047857] shrink-0" aria-hidden="true" />
                <span>普雷斯顿实操贴士</span>
              </div>
              <p className="text-[12px] text-[#4b5865] leading-relaxed">{guide.prestonTip}</p>
            </section>
          </div>
        ) : (
          /* TAB 2: STRICT DIFF ONLY vs 1st Base Formation (美丽传控) */
          <div className="space-y-3 animate-fade-slide">
            <div className="flex items-center justify-between pb-2 border-b border-[#c8c2b4] text-[11.5px] font-bold text-[#1e293b]">
              <span>对比第一套主战术「美丽传控」</span>
              <span className="text-[#047857]">{diffRows.length} 项改动</span>
            </div>

            {groupedRows.length > 0 ? (
              <div className="space-y-2.5">
                {groupedRows.map((grp) => {
                  const isOop = grp.group === '无球角色' || grp.group === '无球指令';
                  return (
                    <section
                      key={grp.group}
                      className="rounded-xl bg-[#fcfbf8] border border-[#cdc7ba] shadow-[0_1px_3px_rgba(24,32,40,0.05)] overflow-hidden"
                    >
                      <div
                        className={`px-3 py-1.5 border-b border-[#e5e0d6] flex items-center justify-between ${
                          isOop ? 'bg-[#eef4f9]' : 'bg-[#eef6f2]'
                        }`}
                      >
                        <span
                          className={`text-[11.5px] font-extrabold ${
                            isOop ? 'text-[#2b5b84]' : 'text-[#047857]'
                          }`}
                        >
                          {grp.group}
                        </span>
                        <span className="text-[11px] font-bold text-[#5a6672]">
                          {grp.items.length} 项
                        </span>
                      </div>

                      <div className="divide-y divide-[#ebe7de]">
                        {grp.items.map((row) => (
                          <div
                            key={row.key}
                            className="px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="font-bold text-[#142029]">{row.label}</span>
                              {row.subLabel && (
                                <span className="font-display text-[11px] font-bold text-[#64707d] ml-1.5">
                                  {row.subLabel}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                title={row.fromSub}
                                className="px-1.5 py-0.5 rounded bg-[#ebe7de] text-[#64707d] text-[11px] font-semibold line-through decoration-[#94a3b8] whitespace-nowrap"
                              >
                                {row.fromValue}
                              </span>
                              <ArrowRight
                                className="w-3.5 h-3.5 text-[#64707d] shrink-0"
                                aria-hidden="true"
                              />
                              <span
                                title={row.toSub}
                                className={`px-2 py-0.5 rounded text-white text-[11.5px] font-bold whitespace-nowrap ${
                                  isOop ? 'bg-[#2b5b84]' : 'bg-[#047857]'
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
              <div className="py-6 px-3 text-center space-y-2 border-b border-[#c8c2b4]">
                <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#dceee4] text-[#047857] mx-auto">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="text-[13px] font-extrabold text-[#142029]">
                  当前与第一套主战术完全一致
                </div>
                <p className="text-[12px] text-[#5a6672] leading-relaxed">
                  这里只展示相对「美丽传控」有改动的位置与指令。切换至 4-3-3、5-2-3、5-3-2 等对手，或手动修改任意角色后将在此逐行显示。
                </p>
              </div>
            )}

            {/* Open Opponent Summary Footnote */}
            <section className="pl-3 border-l-[3px] border-[#1e293b] space-y-1">
              <div className="text-xs font-extrabold text-[#1e293b]">
                对手 {opp.label} 特点
              </div>
              <p className="text-[12px] text-[#4b5865] leading-relaxed">{opp.summary}</p>
            </section>

            {recommendedPreset.id !== tactic.id && (
              <button
                type="button"
                onClick={() => selectPreset(recommendedPreset.id)}
                className="w-full py-2 px-3 rounded-xl bg-[#1e293b] hover:bg-[#2b3a4f] text-[#faf8f4] text-xs font-bold cursor-pointer transition-colors"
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
