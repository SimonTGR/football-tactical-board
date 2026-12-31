import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Crosshair,
  Eye,
  EyeOff,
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
  computeOopSolidity,
  getSchemesForOpponent,
  isBackFiveOpponent,
  OI_MECHANICS_GUIDE,
} from '../data/modernPressing';
import { OPPONENT_FORMATIONS } from '../data/opponents';
import { PRESTON_TACTICS } from '../data/prestonTactics';
import { describeDynamicAttackShape } from '../engine/simulator';
import { auditTactic } from '../engine/tacticAudit';
import { buildMatchupKey, useSimulatorStore } from '../store/useSimulatorStore';
import type { OpponentBlockHeight, TacticConfig } from '../types/fm26';
import { DefenseLineIcon, FootballIcon } from './TacticPhaseIcons';

type RightTab = 'plan' | 'oi' | 'diff';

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
  const opponentBlock = useSimulatorStore((s) => s.opponentBlock);
  const highPressScheme = useSimulatorStore((s) => s.highPressScheme);
  const autoAdaptOpponent = useSimulatorStore((s) => s.autoAdaptOpponent);
  const lastAutoAdaptedKey = useSimulatorStore((s) => s.lastAutoAdaptedKey);
  const showOiOverlay = useSimulatorStore((s) => s.showOiOverlay);
  const setOpponentBlock = useSimulatorStore((s) => s.setOpponentBlock);
  const setHighPressScheme = useSimulatorStore((s) => s.setHighPressScheme);
  const toggleOiOverlay = useSimulatorStore((s) => s.toggleOiOverlay);
  const jumpToPhase = useSimulatorStore((s) => s.jumpToPhase);
  const applyQuickMatchupCounter = useSimulatorStore((s) => s.applyQuickMatchupCounter);

  const [rightTab, setRightTab] = useState<RightTab>('plan');

  const opp = OPPONENT_FORMATIONS[opponentId];
  const schemes = useMemo(() => getSchemesForOpponent(opponentId), [opponentId]);
  const brief = useMemo(
    () => buildDynamicMatchupBrief(opponentId, opponentBlock, highPressScheme),
    [opponentId, opponentBlock, highPressScheme]
  );
  const oopSolidity = useMemo(
    () => computeOopSolidity(tactic, opponentId),
    [tactic, opponentId]
  );
  const shapeInfo = useMemo(() => describeDynamicAttackShape(tactic), [tactic]);
  const auditIssues = useMemo(() => auditTactic(tactic, opponentId), [tactic, opponentId]);
  const currentKey = buildMatchupKey(opponentId, opponentBlock, highPressScheme);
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
              <span>对手 · {opp.styleTag}</span>
              <span className="w-2 h-2 rounded-full bg-[#1e293b]" />
            </span>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-baseline gap-2">
            <div className="font-display text-[28px] font-extrabold text-[#047857] leading-none tracking-tight">
              3-4-2-1
            </div>
            <span className="font-display text-xs font-extrabold text-[#8a949e] tracking-widest pb-0.5">
              VS
            </span>
            <div className="font-display text-[28px] font-extrabold text-[#1e293b] leading-none tracking-tight text-right">
              {opp.label}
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

            {/* Modern High-Press Scheme Selector (Contextual: 4-back P1-P3 vs 5-back P4-P6) */}
            {opponentBlock === 'high' && (
              <div className="space-y-1 animate-fade-slide">
                <div className="flex items-center justify-between text-[10px] font-bold text-[#5a6672] px-0.5">
                  <span>{isBackFiveOpponent(opponentId) ? '五后卫高压流派' : '四后卫高压流派'}</span>
                  <span className="text-[#047857]">2D 实景演练联动</span>
                </div>
                <div
                  role="group"
                  aria-label="现代高位逼抢流派选择"
                  className={`grid gap-1 ${schemes.length === 4 ? 'grid-cols-2' : 'grid-cols-3'}`}
                >
                  {schemes.map((sc) => {
                    const active = highPressScheme === sc.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        aria-pressed={active}
                        title={sc.name}
                        onClick={() => setHighPressScheme(sc.id)}
                        className={`px-1.5 py-1 rounded-md text-[10.5px] font-bold truncate cursor-pointer border transition-all ${
                          active
                            ? 'bg-[#047857] text-white border-[#047857] shadow-2xs'
                            : 'bg-[#fcfbf8] text-[#475569] border-[#cfc9bc] hover:border-[#9ca5af] hover:text-[#142029]'
                        }`}
                      >
                        {sc.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Flush 3-Column Underline Tabs (Symmetric with Left Sidebar's 3 Tabs!) */}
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
            aria-selected={rightTab === 'oi'}
            onClick={() => setRightTab('oi')}
            className={`inline-flex items-center justify-center gap-1 py-2 text-[11.5px] font-extrabold border-b-[2.5px] cursor-pointer transition-colors ${
              rightTab === 'oi'
                ? 'border-[#2b5b84] text-[#2b5b84]'
                : 'border-transparent text-[#586573] hover:text-[#142029]'
            }`}
          >
            <span>针对性OI</span>
            <span
              className={`font-display text-[10.5px] font-extrabold px-1.5 rounded-full leading-4 ${
                rightTab === 'oi'
                  ? 'bg-[#2b5b84] text-white'
                  : 'bg-[#cdc7ba] text-[#454f59]'
              }`}
            >
              {brief.oppositionInstructions.length}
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
          <button
            type="button"
            onClick={applyQuickMatchupCounter}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#047857] hover:bg-[#065f46] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
          >
            <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              一键套用克制 {opp.label}（{BLOCK_HEIGHT_META[opponentBlock].short}）方案
            </span>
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

              {/* Honest Positional-Defense Solidity Audit + One-Click Our 5-2-3 High-Press Drill */}
              <div className="rounded-xl bg-[#f3f6fa] border border-[#c3d3e3] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#1e3a5f]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#1d4ed8]" aria-hidden="true" />
                    <span>阵地防守稳固度 · OOP {oopSolidity.formationCode}</span>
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
              </div>
            </section>

            {/* 3 Elevated Breakdown Cards */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[11px] font-extrabold text-[#4b5865] tracking-wide">
                  对阵 {opp.label}（{BLOCK_HEIGHT_META[opponentBlock].short}）· 三步拆解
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
                          colonIdx > 0 && colonIdx <= 6 && (para.startsWith('对手机制') || para.startsWith('破局核心'));
                        return (
                          <p
                            key={pIdx}
                            className="text-[13.5px] font-medium text-[#1f2c36] leading-[1.68]"
                          >
                            {hasLead ? (
                              <>
                                <strong className="font-extrabold text-[#047857]">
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

            {/* FM26 Client Replication & Quick Jump to OI */}
            <section className="pt-2.5 border-t border-[#c8c2b4] space-y-2">
              <div className="space-y-1">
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
              </div>

              <button
                type="button"
                onClick={() => setRightTab('oi')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#ede8de] hover:bg-[#e3ddd1] border border-[#cfc9bc] text-xs font-bold text-[#142029] cursor-pointer transition-colors"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5 text-[#2b5b84]" aria-hidden="true" />
                  <span>查看 FM26 针对性指令（{brief.oppositionInstructions.length} 项）</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#5a6672]" aria-hidden="true" />
              </button>
            </section>
          </div>
        ) : rightTab === 'oi' ? (
          /* TAB 2: DETAILED FM26 OPPOSITION INSTRUCTIONS (针对性指令 — 贴身/紧逼/铲抢/弱势脚) */
          <div className="space-y-3 animate-fade-slide">
            <div className="pl-3 border-l-[3px] border-[#2b5b84] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold text-[#2b5b84] tracking-wide">
                  FM26 赛前针对性指令（OI）· 按位置设置
                </span>
                <button
                  type="button"
                  aria-pressed={showOiOverlay}
                  onClick={toggleOiOverlay}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-bold border cursor-pointer transition-colors ${
                    showOiOverlay
                      ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                      : 'bg-[#f6f3ec] text-[#4b5865] border-[#cfc9bc] hover:text-[#142029]'
                  }`}
                >
                  {showOiOverlay ? (
                    <Eye className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <EyeOff className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>球场标记</span>
                </button>
              </div>
              <p className="text-[11.5px] text-[#4b5865] leading-snug">
                在游戏「阵容选择 → 针对性指令 → 位置」页直接对照勾选以下四项；切到「⑤ 高压」或「无球 OOP」即可在球场对手脚下看到实时生效标签。
              </p>
            </div>

            {/* Compact 2x2 Engine Mechanism Guide Explaining What Each OI Actually Does */}
            <div className="grid grid-cols-2 gap-1.5">
              {OI_MECHANICS_GUIDE.map((entry) => (
                <div
                  key={entry.key}
                  className="p-2 rounded-lg bg-[#f3f6fa] border border-[#cad7e5] space-y-0.5"
                >
                  <div className="text-[11px] font-extrabold text-[#1e3a5f]">{entry.label}</div>
                  <p className="text-[10.5px] text-[#334155] leading-snug">{entry.effect}</p>
                  <p className="text-[10px] text-[#92400e] leading-snug">注意：{entry.caution}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              {brief.oppositionInstructions.map((item, idx) => (
                <article
                  key={`${item.targetPos}-${idx}`}
                  className="rounded-xl bg-[#fcfbf8] border border-[#cdc7ba] shadow-[0_1px_3px_rgba(24,32,40,0.05)] overflow-hidden"
                >
                  <div className="px-3 py-2 bg-[#f3efe7] border-b border-[#e5e0d6] flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-extrabold text-[#142029]">
                      {item.targetPos}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#e2ddd2] text-[#4b5865]">
                      按位置生效
                    </span>
                  </div>

                  {/* Exact FM26 4-Column OI Grid */}
                  <div className="px-3 py-2.5 grid grid-cols-2 gap-1.5 text-[11px]">
                    <div className="flex items-center justify-between px-2 py-1 rounded-md bg-[#f6f3ec] border border-[#e5e0d6]">
                      <span className="text-[#64707d] font-semibold">贴身防守</span>
                      <span
                        className={`font-extrabold ${
                          item.tightMarking === '始终'
                            ? 'text-[#047857]'
                            : item.tightMarking === '从不'
                              ? 'text-[#92400e]'
                              : 'text-[#8a949e]'
                        }`}
                      >
                        {item.tightMarking ?? '—'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-2 py-1 rounded-md bg-[#f6f3ec] border border-[#e5e0d6]">
                      <span className="text-[#64707d] font-semibold">触发紧逼</span>
                      <span
                        className={`font-extrabold ${
                          item.triggerPress === '始终'
                            ? 'text-[#047857]'
                            : item.triggerPress === '从不'
                              ? 'text-[#92400e]'
                              : 'text-[#8a949e]'
                        }`}
                      >
                        {item.triggerPress ?? '—'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-2 py-1 rounded-md bg-[#f6f3ec] border border-[#e5e0d6]">
                      <span className="text-[#64707d] font-semibold">铲抢强度</span>
                      <span
                        className={`font-extrabold ${
                          item.tackling === '凶狠'
                            ? 'text-[#1e293b]'
                            : 'text-[#8a949e]'
                        }`}
                      >
                        {item.tackling ?? '—'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-2 py-1 rounded-md bg-[#f6f3ec] border border-[#e5e0d6]">
                      <span className="text-[#64707d] font-semibold">迫使使用</span>
                      <span
                        className={`font-extrabold ${
                          item.showOntoFoot ? 'text-[#2b5b84]' : 'text-[#8a949e]'
                        }`}
                      >
                        {item.showOntoFoot ?? '—'}
                      </span>
                    </div>
                  </div>

                  <div className="px-3 pb-2.5 text-[13px] font-medium text-[#1f2c36] leading-[1.6]">
                    {item.reason}
                  </div>
                </article>
              ))}
            </div>

            {/* Concise FM26 Replication Reminder */}
            <div className="p-3 rounded-xl bg-[#ede8de] border border-[#d1cabd] space-y-1">
              <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#142029]">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                <span>实机临场同步微调</span>
              </div>
              <p className="text-[13px] font-medium text-[#1f2c36] leading-[1.6]">
                {brief.fm26ReplicateNote}
              </p>
            </div>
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
                  这里只列出相对基准「美丽传控（DLP+DM）」实际发生改动的位置与指令。试着切换上方「中位封锁」「低位收缩」或其他逼抢流派，即可实时看到对应调整。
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
