import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Lightbulb,
  ShieldCheck,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import {
  getRoleDef,
  IP_TI_CARDS,
  MENTALITY_META,
  OOP_TI_CARDS,
} from '../data/fm26Roles';
import {
  BLOCK_HEIGHT_META,
  buildDynamicMatchupBrief,
  COMMON_DUAL_PHASE_COMBOS,
  computeOopSolidity,
} from '../data/modernPressing';
import { OPPONENT_FORMATIONS, OPPONENT_LIST } from '../data/opponents';
import { PRESTON_TACTICS } from '../data/prestonTactics';
import { describeDynamicAttackShape } from '../engine/simulator';
import { auditTactic } from '../engine/tacticAudit';
import { buildMatchupKey, useSimulatorStore } from '../store/useSimulatorStore';
import type { OpponentBlockHeight, OpponentFormationId, TacticConfig } from '../types/fm26';
import { DefenseLineIcon, FootballIcon } from './TacticPhaseIcons';

type RightTab = 'plan' | 'pi' | 'diff';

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

const BLOCK_HEIGHTS: OpponentBlockHeight[] = ['high', 'mid', 'low'];

const RISK_DOT: Record<'低' | '中' | '高', { dot: string; text: string }> = {
  低: { dot: 'bg-[#047857]', text: 'text-[#047857]' },
  中: { dot: 'bg-[#b45309]', text: 'text-[#854d0e]' },
  高: { dot: 'bg-[#1e293b]', text: 'text-[#1e293b]' },
};

/**
 * Strictly diffs the active tactic against Preston's 1st base formation
 * (`pne-possession` 美丽传控正统 3-2-4-1 主战术). Only changed items are emitted.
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
  const opponentOopId = useSimulatorStore((s) => s.opponentOopId);
  const opponentBlock = useSimulatorStore((s) => s.opponentBlock);
  const autoAdaptOpponent = useSimulatorStore((s) => s.autoAdaptOpponent);
  const lastAutoAdaptedKey = useSimulatorStore((s) => s.lastAutoAdaptedKey);
  const setOpponentOopId = useSimulatorStore((s) => s.setOpponentOopId);
  const setOpponentDual = useSimulatorStore((s) => s.setOpponentDual);
  const setOpponentBlock = useSimulatorStore((s) => s.setOpponentBlock);
  const setEditingSlotIndex = useSimulatorStore((s) => s.setEditingSlotIndex);
  const jumpToPhase = useSimulatorStore((s) => s.jumpToPhase);
  const applyQuickMatchupCounter = useSimulatorStore((s) => s.applyQuickMatchupCounter);

  const [rightTab, setRightTab] = useState<RightTab>('plan');

  const opp = OPPONENT_FORMATIONS[opponentId];
  const oppOop = OPPONENT_FORMATIONS[opponentOopId];
  const isSplitOpp = opponentOopId !== opponentId;
  const oppDisplayLabel = isSplitOpp ? `攻${opp.label} / 防${oppOop.label}` : opp.label;
  const brief = useMemo(
    () => buildDynamicMatchupBrief(opponentId, opponentBlock, opponentOopId),
    [opponentId, opponentBlock, opponentOopId]
  );
  const oopSolidity = useMemo(
    () => computeOopSolidity(tactic, opponentId),
    [tactic, opponentId]
  );
  const shapeInfo = useMemo(() => describeDynamicAttackShape(tactic), [tactic]);
  const auditIssues = useMemo(() => auditTactic(tactic, opponentOopId), [tactic, opponentOopId]);
  const currentKey = buildMatchupKey(opponentId, opponentBlock, opponentOopId);
  const isAdaptedNow = lastAutoAdaptedKey === currentKey;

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

  const flankRisk = RISK_DOT[brief.flankRisk];
  const counterRisk = RISK_DOT[brief.counterThreat];

  return (
    <aside className="panel-surface border-l flex flex-col h-full min-h-0 overflow-hidden">
      {/* Full-Bleed Architectural Matchday Banner */}
      <header className="relative bg-[#f4f1e8] border-b border-[#ccc6b8] shrink-0 overflow-hidden">
        {/* Subtle Tactical Pitch Center-Circle Watermark */}
        <svg
          viewBox="0 0 320 112"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.06]"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <line x1="160" y1="0" x2="160" y2="112" stroke="#047857" strokeWidth="1.5" />
          <circle cx="160" cy="48" r="32" fill="none" stroke="#047857" strokeWidth="1.5" />
          <circle cx="160" cy="48" r="2.8" fill="#047857" />
        </svg>

        {/* Matchup Scoreboard Typography */}
        <div className="relative px-3.5 pt-3 pb-2.5 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#047857]">
              <span className="w-2 h-2 rounded-full bg-[#047857]" />
              <span>普雷斯顿 · 我方</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#475569]">
              <span>对手 · {isSplitOpp ? '双轨 IP/OOP' : opp.styleTag}</span>
              <span className="w-2 h-2 rounded-full bg-[#1e293b]" />
            </span>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div className="font-display text-[28px] font-extrabold text-[#047857] leading-none tracking-tight">
              3-4-2-1
            </div>
            <span className="font-display text-xs font-extrabold text-[#8a949e] tracking-widest">
              VS
            </span>
            <div className="text-right leading-none">
              <div
                className={`font-display font-extrabold text-[#1e293b] tracking-tight ${
                  isSplitOpp ? 'text-[22px]' : 'text-[28px]'
                }`}
              >
                {isSplitOpp ? `攻 ${opp.label}` : opp.label}
              </div>
              {isSplitOpp && (
                <div className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded bg-[#1e293b]/10 text-[#1e293b] font-display text-[10.5px] font-extrabold">
                  <span>防 {oppOop.label}</span>
                </div>
              )}
            </div>
          </div>

          {/* Opponent OOP Dual-Phase Selector (defaults to mirroring IP) */}
          <div className="pt-1 space-y-1">
            <div className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-[#ebe7dc] border border-[#d4cec1]">
              <label
                htmlFor="opp-oop-select"
                className="text-[10.5px] font-extrabold text-[#3f4d5b] whitespace-nowrap shrink-0"
              >
                对手无球 OOP
              </label>
              <select
                id="opp-oop-select"
                value={opponentOopId}
                onChange={(e) => setOpponentOopId(e.target.value as OpponentFormationId)}
                className={`font-display text-[11px] font-extrabold bg-[#fcfbf8] border rounded-md px-1.5 py-0.5 cursor-pointer outline-none focus:ring-1 focus:ring-[#047857] min-w-0 max-w-[148px] ${
                  isSplitOpp
                    ? 'border-[#1e293b] text-[#1e293b]'
                    : 'border-[#cbc5b8] text-[#3f4d5b]'
                }`}
              >
                {OPPONENT_LIST.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.id === opponentId ? `同有球 (${item.label})` : `${item.label} · ${item.styleTag}`}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {COMMON_DUAL_PHASE_COMBOS.map((combo) => {
                const active = opponentId === combo.ip && opponentOopId === combo.oop;
                return (
                  <button
                    key={combo.label}
                    type="button"
                    title={combo.desc}
                    aria-pressed={active}
                    onClick={() => setOpponentDual(combo.ip, combo.oop)}
                    className={`font-display px-1.5 py-0.5 rounded text-[10px] font-bold border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#1e293b] text-[#faf8f4] border-[#1e293b]'
                        : 'bg-[#f8f6f0] text-[#4e5b69] border-[#d3cdc0] hover:bg-[#e8e3d9] hover:text-[#142029]'
                    }`}
                  >
                    {combo.label}
                  </button>
                );
              })}
              {isSplitOpp && (
                <button
                  type="button"
                  onClick={() => setOpponentOopId(opponentId)}
                  className="px-1.5 py-0.5 rounded text-[10px] font-bold text-[#047857] hover:bg-[#047857]/10 cursor-pointer transition-colors"
                >
                  恢复同阵
                </button>
              )}
            </div>
          </div>

          {/* Telemetry Strip */}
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

          {/* Opponent Defensive Block Height Switcher (High / Mid / Low) */}
          <div className="pt-1 space-y-1.5">
            <div
              role="group"
              aria-label="对手防守逼抢高度"
              className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-[#e2ddd2] border border-[#d1cabd]"
            >
              {BLOCK_HEIGHTS.map((bh) => {
                const active = opponentBlock === bh;
                return (
                  <button
                    key={bh}
                    type="button"
                    aria-pressed={active}
                    title={BLOCK_HEIGHT_META[bh].desc}
                    onClick={() => setOpponentBlock(bh)}
                    className={`py-1 rounded-md text-[11px] font-bold cursor-pointer transition-all ${
                      active
                        ? 'bg-[#1e293b] text-[#faf8f4] shadow-2xs'
                        : 'text-[#4e5b69] hover:text-[#142029]'
                    }`}
                  >
                    {BLOCK_HEIGHT_META[bh].label}
                  </button>
                );
              })}
            </div>

            {/* Canonical FM26 3-Axis Adaptation Summary (Block × Back-Line × Structural Weakness) */}
            <div className="flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg bg-[#f0ece3] border border-[#d6d0c3] text-[10.5px]">
              <div className="flex items-center gap-1 min-w-0 font-bold text-[#3f4d5b]">
                <span className="text-[#047857] shrink-0">{brief.adaptFactors.backLineLabel}</span>
                <span className="text-[#b5afa2]">×</span>
                <span className="truncate">{brief.adaptFactors.weaknessLabel}</span>
              </div>
              {brief.adaptFactors.highPressLabel && (
                <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#1e293b]/8 text-[#1e293b] font-extrabold text-[10px]">
                  {brief.adaptFactors.highPressLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Flush 3-Column Underline Tabs (Symmetric with Left Sidebar's 3 Tabs) */}
        <div
          role="tablist"
          aria-label="对位分析视图"
          className="relative grid grid-cols-3 px-2 bg-[#ebe7dd]/80 border-t border-[#dad4c7]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'plan'}
            onClick={() => setRightTab('plan')}
            className={`py-2 text-[11.5px] font-extrabold border-b-[2.5px] cursor-pointer transition-colors ${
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
            aria-selected={rightTab === 'pi'}
            onClick={() => setRightTab('pi')}
            className={`inline-flex items-center justify-center gap-1 py-2 text-[11.5px] font-extrabold border-b-[2.5px] cursor-pointer transition-colors ${
              rightTab === 'pi'
                ? 'border-[#2b5b84] text-[#2b5b84]'
                : 'border-transparent text-[#586573] hover:text-[#142029]'
            }`}
          >
            <span>PI建议</span>
            <span
              className={`font-display text-[10.5px] font-extrabold px-1.5 rounded-full leading-4 ${
                rightTab === 'pi'
                  ? 'bg-[#2b5b84] text-white'
                  : 'bg-[#cdc7ba] text-[#454f59]'
              }`}
            >
              {brief.suggestedPIs.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'diff'}
            onClick={() => setRightTab('diff')}
            className={`inline-flex items-center justify-center gap-1 py-2 text-[11.5px] font-extrabold border-b-[2.5px] cursor-pointer transition-colors ${
              rightTab === 'diff'
                ? 'border-[#1e293b] text-[#142029]'
                : 'border-transparent text-[#586573] hover:text-[#142029]'
            }`}
          >
            <span>变动</span>
            <span
              className={`font-display text-[10.5px] font-extrabold px-1.5 rounded-full leading-4 ${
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
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-3.5 py-3.5 space-y-3.5">
        {!isAdaptedNow && (
          !autoAdaptOpponent &&
          (tactic.id === 'pne-possession' ||
            tactic.id === 'pne-pragmatic' ||
            tactic.id === 'pne-counter') ? (
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#ede8de] border border-[#cfc9bc]">
              <div className="min-w-0">
                <div className="text-[11.5px] font-extrabold text-[#1e293b] truncate">
                  保持「{tactic.shortName}」· {tactic.oopFormationName}
                </div>
                <div className="text-[10.5px] text-[#5a6672] leading-snug">
                  手动方案不自动覆盖；以下对手弱点供参考
                </div>
              </div>
              <button
                type="button"
                onClick={applyQuickMatchupCounter}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#fcfbf8] hover:bg-[#e5dfd3] border border-[#c5bfb1] text-[11px] font-bold text-[#047857] cursor-pointer transition-colors"
              >
                <Zap className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>切回自动推荐</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={applyQuickMatchupCounter}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#047857] hover:bg-[#065f46] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                按对手自动适配 {oppDisplayLabel}（{BLOCK_HEIGHT_META[opponentBlock].short}）
              </span>
            </button>
          )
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
          <div className="space-y-3.5 animate-fade-slide">
            {/* Open Editorial Tactical Brief */}
            <section className="space-y-2.5">
              <div className="pl-3 border-l-[3px] border-[#047857] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold text-[#047857] tracking-wider">
                    核心胜负手 · {BLOCK_HEIGHT_META[opponentBlock].label}
                  </span>
                  <div className="flex items-center gap-2 text-[10.5px] font-bold">
                    <span className={`inline-flex items-center gap-1 ${flankRisk.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${flankRisk.dot}`} />
                      边路{brief.flankRisk}
                    </span>
                    <span className={`inline-flex items-center gap-1 ${counterRisk.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${counterRisk.dot}`} />
                      反击{brief.counterThreat}
                    </span>
                  </div>
                </div>
                <p className="text-[14px] font-extrabold text-[#142029] leading-snug">
                  {brief.headline}
                </p>
              </div>

              {/* Recessed 2-Column Tactical Key-Factors Strip */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-[#ede8de] border border-[#d1cabd] px-2.5 py-2 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-[#047857]/12 text-[#047857] shrink-0">
                      <Compass className="w-3 h-3" aria-hidden="true" />
                    </span>
                    <span className="text-[10.5px] font-bold text-[#4b5865]">中前场格局</span>
                  </div>
                  <div className="text-[11.5px] font-extrabold text-[#142029] leading-snug">
                    {brief.midfieldBattle}
                  </div>
                </div>

                <div className="rounded-lg bg-[#ede8de] border border-[#d1cabd] px-2.5 py-2 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-[#2b5b84]/14 text-[#2b5b84] shrink-0">
                      <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    </span>
                    <span className="text-[10.5px] font-bold text-[#4b5865]">后场破逼抢</span>
                  </div>
                  <div className="text-[11.5px] font-extrabold text-[#142029] leading-snug">
                    {brief.buildupBattle}
                  </div>
                </div>
              </div>
            </section>

            {/* 3 Elevated Breakdown Cards */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[11px] font-extrabold text-[#4b5865] tracking-wide">
                  对阵 {oppDisplayLabel}（{BLOCK_HEIGHT_META[opponentBlock].short}）· 三步拆解
                </span>
              </div>

              {brief.keyPoints.map((kp, idx) => {
                const isDef = kp.tag === '防守要点';
                const isPressBreak = kp.tag === '破逼抢';
                return (
                  <article
                    key={idx}
                    className="p-3.5 rounded-xl bg-[#fcfbf8] border border-[#cdc7ba] shadow-[0_1px_3px_rgba(24,32,40,0.06)] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold text-white whitespace-nowrap ${
                          isDef
                            ? 'bg-[#2b5b84]'
                            : isPressBreak
                              ? 'bg-[#1e293b]'
                              : 'bg-[#047857]'
                        }`}
                      >
                        {isDef ? (
                          <DefenseLineIcon className="w-3.5 h-3.5" />
                        ) : (
                          <FootballIcon className="w-3.5 h-3.5" />
                        )}
                        <span>
                          0{idx + 1} · {kp.tag}
                          {isSplitOpp && (
                            <span className="ml-1 opacity-85 font-display text-[10px]">
                              {isDef ? `(攻${opp.label})` : `(防${oppOop.label})`}
                            </span>
                          )}
                        </span>
                      </span>
                    </div>
                    <h3 className="text-[14px] font-extrabold text-[#111c24] leading-snug">
                      {kp.title}
                    </h3>
                    <div className="space-y-1.5">
                      {kp.detail.split('\n').map((para, pIdx) => {
                        const colonIdx = para.indexOf('：');
                        const hasLead =
                          colonIdx > 0 &&
                          colonIdx <= 6 &&
                          (para.startsWith('对手机制') ||
                            para.startsWith('脱困要点') ||
                            para.startsWith('破局核心') ||
                            para.startsWith('对手弱点') ||
                            para.startsWith('我方改法') ||
                            para.startsWith('实机提醒') ||
                            para.startsWith('对手威胁') ||
                            para.startsWith('防守改法') ||
                            para.startsWith('指令联动'));
                        return (
                          <p
                            key={pIdx}
                            className="text-[13.5px] font-medium text-[#1f2c36] leading-[1.68]"
                          >
                            {hasLead ? (
                              <>
                                <strong
                                  className={`font-extrabold ${
                                    isDef ? 'text-[#2b5b84]' : 'text-[#047857]'
                                  }`}
                                >
                                  {para.slice(0, colonIdx + 1)}
                                </strong>
                                {para.slice(colonIdx + 1)}
                              </>
                            ) : (
                              para
                            )}
                          </p>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </section>

            {/* Positional-Defense Solidity Audit — Directly Under 03 · 防守要点 */}
            <section className="rounded-xl bg-[#f3f6fa] border border-[#c3d3e3] p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#1e3a5f]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1d4ed8]" aria-hidden="true" />
                  <span>
                    阵地防守稳固度 · OOP {oopSolidity.formationCode}
                    {isSplitOpp ? ` (vs 攻${opp.label})` : ''}
                  </span>
                </span>
                <span
                  className={`font-display px-1.5 py-0.5 rounded text-[11px] font-extrabold text-white whitespace-nowrap ${
                    oopSolidity.level === '极稳'
                      ? 'bg-[#047857]'
                      : oopSolidity.level === '稳固'
                        ? 'bg-[#1d4ed8]'
                        : 'bg-[#b45309]'
                  }`}
                >
                  {oopSolidity.score10.toFixed(1)} · {oopSolidity.level}
                </span>
              </div>
              <p className="text-[12.5px] font-medium text-[#1f2c36] leading-[1.6]">
                <strong className="font-extrabold text-[#1e3a5f]">短板提醒：</strong>
                {oopSolidity.weakSpot}
              </p>
              <p className="text-[12px] text-[#4b5865] leading-[1.55]">{oopSolidity.upgradeTip}</p>
              <button
                type="button"
                onClick={() => jumpToPhase('our-high-press')}
                className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-[11.5px] font-bold cursor-pointer transition-colors"
              >
                <span>观看我方 {oopSolidity.formationCode} 高压逼抢 {opp.label} 演练</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </section>

            {/* FM26 Client Replication Notes */}
            <section className="pt-2.5 border-t border-[#c8c2b4] space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#142029]">
                <Lightbulb className="w-3.5 h-3.5 text-[#047857] shrink-0" aria-hidden="true" />
                <span>FM26 实机复刻要点</span>
              </div>
              <p className="text-[13px] font-medium text-[#1f2c36] leading-[1.65]">
                {brief.fm26ReplicateNote}
              </p>
              <p className="text-[13px] font-medium text-[#2d3b47] leading-[1.65]">
                {brief.prestonTip}
              </p>
            </section>
          </div>
        ) : rightTab === 'pi' ? (
          /* TAB 2: OPTIONAL HIGH-LEVERAGE PERSONAL INSTRUCTION (PI) SUGGESTIONS */
          <div className="space-y-3 animate-fade-slide">
            <div className="pl-3 border-l-[3px] border-[#2b5b84] space-y-1">
              <div className="text-[11px] font-extrabold text-[#2b5b84] tracking-wide">
                可选个人指令 PI 建议 · 对阵 {oppDisplayLabel}（{BLOCK_HEIGHT_META[opponentBlock].short}）
              </div>
              <p className="text-[12px] text-[#4b5865] leading-relaxed">
                系统不强制自动改写球员 PI；以下仅列出 2–3 条高价值体系级微调，请结合存档球员属性、习惯与临场黄牌按需勾选。点击任意条目直达对应球员弹窗。
              </p>
            </div>

            {brief.suggestedPIs.length > 0 && (
              <section className="rounded-xl bg-[#fcfbf8] border border-[#cdc7ba] shadow-[0_1px_3px_rgba(24,32,40,0.05)] overflow-hidden">
                <div className="px-3 py-2 bg-[#f3efe7] border-b border-[#e5e0d6] flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#142029]">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                    <span>推荐检查位置</span>
                  </span>
                  <span className="text-[10px] font-bold text-[#64707d]">共 {brief.suggestedPIs.length} 项</span>
                </div>
                <div className="divide-y divide-[#ebe7de]">
                  {brief.suggestedPIs.map((tip, idx) => (
                    <button
                      key={`${tip.slotIndex}-${tip.instruction}-${idx}`}
                      type="button"
                      onClick={() => setEditingSlotIndex(tip.slotIndex, tip.phase)}
                      className="w-full px-3 py-3 text-left hover:bg-[#f6f3ec] cursor-pointer transition-colors space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#142029] min-w-0">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10.5px] font-bold text-white shrink-0 ${
                              tip.phase === 'oop' ? 'bg-[#1d4ed8]' : 'bg-[#047857]'
                            }`}
                          >
                            {tip.targetLabel}
                          </span>
                          <span className="truncate">{tip.instruction}</span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#8a949e] shrink-0" aria-hidden="true" />
                      </div>
                      <p className="text-[12px] text-[#4b5865] leading-relaxed">{tip.reason}</p>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          /* TAB 3: STRICT DIFF ONLY vs 1st Base Formation (正统 3-2-4-1 美丽传控) */
          <div className="space-y-3 animate-fade-slide">
            <div className="flex items-center justify-between pb-2 border-b border-[#c8c2b4] text-[11.5px] font-bold text-[#1e293b]">
              <span>对比基准：3-2-4-1「美丽传控」</span>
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
                  当前正使用正统 3-2-4-1 主战术基底
                </div>
                <p className="text-[12px] text-[#5a6672] leading-relaxed">
                  这里只列出相对基准「美丽传控（DLP+DM）」实际发生改动的位置与指令。试着切换上方对手阵型或「高位逼抢 / 中位封锁 / 低位收缩」，即可实时看到综合调整。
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
          </div>
        )}
      </div>
    </aside>
  );
};
