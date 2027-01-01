import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Lock,
  Users,
} from 'lucide-react';
import { DefenseLineIcon, FootballIcon } from './TacticPhaseIcons';
import {
  getActiveIpSummaries,
  getActiveOopSummaries,
  getRoleDef,
  IP_TI_CARDS,
  MENTALITY_META,
  OOP_TI_CARDS,
} from '../data/fm26Roles';
import { describeDynamicAttackShape } from '../engine/simulator';
import { useSimulatorStore } from '../store/useSimulatorStore';
import type {
  InPossessionInstructions,
  MentalityLevel,
  OutOfPossessionInstructions,
} from '../types/fm26';
import { Fm26TiVisualIcon } from './Fm26TiVisualIcon';

type LeftTab = 'ip-ti' | 'oop-ti' | 'roles';
type RoleViewMode = 'ip' | 'oop' | 'dual';

const MENTALITY_LEVELS: MentalityLevel[] = [1, 2, 3, 4, 5, 6, 7];

const STRATA_GROUPS_IP: { id: 'GK' | 'DEF' | 'MID' | 'ATT'; title: string }[] = [
  { id: 'GK', title: '门将线 (1)' },
  { id: 'DEF', title: '后卫线 · 三中卫 (3)' },
  { id: 'MID', title: '后腰 / 边翼卫线 (4)' },
  { id: 'ATT', title: '前腰线 + 前锋线 (2+1)' },
];

function getMentalityAccent(lvl: MentalityLevel): {
  dot: string;
  bar: string;
  badgeText: string;
  badgeBg: string;
} {
  if (lvl <= 2) {
    return {
      dot: 'bg-[#1d4ed8]',
      bar: 'bg-[#2563eb]',
      badgeText: 'text-[#1e40af]',
      badgeBg: 'bg-[#dbeafe]',
    };
  }
  if (lvl === 3) {
    return {
      dot: 'bg-[#0e7490]',
      bar: 'bg-[#0891b2]',
      badgeText: 'text-[#155e75]',
      badgeBg: 'bg-[#cffafe]',
    };
  }
  if (lvl <= 5) {
    return {
      dot: 'bg-[#059669]',
      bar: 'bg-[#059669]',
      badgeText: 'text-[#065f46]',
      badgeBg: 'bg-[#d1fae5]',
    };
  }
  return {
    dot: 'bg-[#d97706]',
    bar: 'bg-[#d97706]',
    badgeText: 'text-[#92400e]',
    badgeBg: 'bg-[#fef3c7]',
  };
}

function formatPiLabel(p: { label: string; value: string }, prefix = ''): string {
  if (p.value === '是') return `${prefix}${p.label}`;
  if (p.value === '否') return `${prefix}不${p.label}`;
  if (p.value === '增加频率' || p.value === '减少频率') {
    return `${prefix}${p.label}·${p.value}`;
  }
  return `${prefix}${p.value}`;
}

function getSlotGroups(
  slots: ReturnType<typeof useSimulatorStore.getState>['tactic']['slots'],
  roleView: RoleViewMode
) {
  if (roleView === 'oop') {
    const gk = slots.filter((s) => s.oopPosGroup === 'GK');
    const def = slots.filter(
      (s) => s.oopPosGroup === 'DC' || s.oopPosGroup === 'FB' || s.oopPosGroup === 'WB'
    );
    const mid = slots.filter(
      (s) => s.oopPosGroup === 'DM' || s.oopPosGroup === 'MC' || s.oopPosGroup === 'MLR'
    );
    const att = slots.filter(
      (s) => s.oopPosGroup === 'AMC' || s.oopPosGroup === 'AMLR' || s.oopPosGroup === 'ST'
    );
    return [
      { id: 'oop-gk', title: `门将线 (${gk.length})`, items: gk },
      { id: 'oop-def', title: `无球后卫线 (${def.length})`, items: def },
      { id: 'oop-mid', title: `无球中后场拦截线 (${mid.length})`, items: mid },
      { id: 'oop-att', title: `无球前场压迫/支点 (${att.length})`, items: att },
    ].filter((g) => g.items.length > 0);
  }
  return STRATA_GROUPS_IP.map((grp) => ({
    id: grp.id,
    title: grp.title,
    items: slots.filter((s) => s.lineGroup === grp.id),
  })).filter((g) => g.items.length > 0);
}

export const TacticsControlPanel: React.FC = () => {
  const tactic = useSimulatorStore((s) => s.tactic);
  const selectedSlotIndex = useSimulatorStore((s) => s.selectedSlotIndex);
  const setMentality = useSimulatorStore((s) => s.setMentality);
  const patchInPossession = useSimulatorStore((s) => s.patchInPossession);
  const patchOutOfPossession = useSimulatorStore((s) => s.patchOutOfPossession);
  const setSelectedSlotIndex = useSimulatorStore((s) => s.setSelectedSlotIndex);
  const setEditingSlotIndex = useSimulatorStore((s) => s.setEditingSlotIndex);

  const [tab, setTab] = useState<LeftTab>('ip-ti');
  const [roleView, setRoleView] = useState<RoleViewMode>('ip');
  const [mentalityMenuOpen, setMentalityMenuOpen] = useState(false);
  const mentalityBoxRef = useRef<HTMLDivElement | null>(null);
  const [onlyModifiedIp, setOnlyModifiedIp] = useState(false);
  const [onlyModifiedOop, setOnlyModifiedOop] = useState(false);
  const [expandedIpKey, setExpandedIpKey] = useState<string | null>(null);
  const [expandedOopKey, setExpandedOopKey] = useState<string | null>(null);

  useEffect(() => {
    if (!mentalityMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMentalityMenuOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (mentalityBoxRef.current && !mentalityBoxRef.current.contains(e.target as Node)) {
        setMentalityMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mentalityMenuOpen]);

  const mentalMeta = MENTALITY_META[tactic.mentality];
  const mentalAccent = getMentalityAccent(tactic.mentality);
  const ip = tactic.instructions.inPossession;
  const oop = tactic.instructions.outOfPossession;

  const activeIpCount = getActiveIpSummaries(ip).length;
  const activeOopCount = getActiveOopSummaries(oop).length;
  const dynamicShape = useMemo(() => describeDynamicAttackShape(tactic), [tactic]);

  const activeIpCards = useMemo(
    () => IP_TI_CARDS.filter((c) => ip[c.key] !== c.defaultValue),
    [ip]
  );
  const defaultIpCards = useMemo(
    () => IP_TI_CARDS.filter((c) => ip[c.key] === c.defaultValue),
    [ip]
  );

  const activeOopCards = useMemo(
    () => OOP_TI_CARDS.filter((c) => oop[c.key] !== c.defaultValue),
    [oop]
  );
  const defaultOopCards = useMemo(
    () => OOP_TI_CARDS.filter((c) => oop[c.key] === c.defaultValue),
    [oop]
  );

  const stepMentality = (delta: -1 | 1) => {
    const next = Math.max(1, Math.min(7, tactic.mentality + delta)) as MentalityLevel;
    setMentality(next);
  };

  return (
    <aside className="panel-surface border-r flex flex-col h-full min-h-0 overflow-hidden">
      {/* Compact Editorial Warm-Stone Header + Named FM26 Mentality Control */}
      <div className="px-3.5 pt-3 pb-0 border-b border-[#ccc7bc] bg-[#e5e1d8] shrink-0 space-y-2.5">
        <div className="p-2.5 rounded-xl bg-[#f7f5f0] border border-[#ccc7bc] shadow-xs space-y-2">
          {/* Dual Formation + Live Morph Tag (Enlarged, High-Legibility Typography) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="inline-flex items-baseline gap-1.5 px-2.5 py-1 rounded-lg bg-[#e2f4eb] text-[#046c4e] border border-[#aad9c2] shrink-0">
                  <span className="text-[11.5px] font-bold opacity-90">持球</span>
                  <span className="font-display text-[17px] font-extrabold leading-none tracking-tight">
                    {tactic.ipFormationName.split(' ')[0]}
                  </span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#7a8696] shrink-0" aria-hidden="true" />
                <span className="inline-flex items-baseline gap-1.5 px-2.5 py-1 rounded-lg bg-[#e6eefb] text-[#1e4b85] border border-[#bfd3f0] shrink-0">
                  <span className="text-[11.5px] font-bold opacity-90">无球</span>
                  <span className="font-display text-[17px] font-extrabold leading-none tracking-tight">
                    {tactic.oopFormationName.split(' ')[0]}
                  </span>
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between text-[11.5px] px-0.5">
              <span className="font-semibold text-[#5a6672]">实时推进演变</span>
              <span
                title={dynamicShape.keyMechanism}
                className="font-display text-[13px] font-extrabold text-[#142029] tracking-wide"
              >
                {dynamicShape.attackShape.split(' ')[0]}
              </span>
            </div>
          </div>

          {/* Named FM26 Mentality Selector (Zero 1..7 Digits!) */}
          <div ref={mentalityBoxRef} className="space-y-1.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={tactic.mentality <= 1}
                onClick={() => stepMentality(-1)}
                aria-label="降低球队心态一档"
                className="w-7 h-7 rounded-lg bg-[#e5e1d8] hover:bg-[#d7d2c6] disabled:opacity-35 text-[#14243e] flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-expanded={mentalityMenuOpen}
                onClick={() => setMentalityMenuOpen((v) => !v)}
                className="flex-1 h-7 px-2.5 rounded-lg bg-[#edeae3] hover:bg-[#e3dfd6] border border-[#c7c2b6] flex items-center justify-between gap-1.5 cursor-pointer transition-colors min-w-0"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${mentalAccent.dot}`} />
                  <span className="text-xs font-extrabold text-[#14243e] truncate">
                    {mentalMeta.label}
                  </span>
                  <span className="text-[10.5px] font-semibold text-[#5a6980] truncate">
                    {mentalMeta.en}
                  </span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#4e5d73] shrink-0 transition-transform ${
                    mentalityMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                disabled={tactic.mentality >= 7}
                onClick={() => stepMentality(1)}
                aria-label="提高球队心态一档"
                className="w-7 h-7 rounded-lg bg-[#e5e1d8] hover:bg-[#d7d2c6] disabled:opacity-35 text-[#14243e] flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* 7-Segment Color Spectrum Bar */}
            <div className="grid grid-cols-7 gap-1 px-0.5" aria-hidden="true">
              {MENTALITY_LEVELS.map((lvl) => {
                const filled = lvl <= tactic.mentality;
                const isCurrent = lvl === tactic.mentality;
                const segCol = getMentalityAccent(lvl).bar;
                return (
                  <button
                    key={lvl}
                    type="button"
                    tabIndex={-1}
                    title={MENTALITY_META[lvl].label}
                    onClick={() => setMentality(lvl)}
                    className={`h-1.5 rounded-full cursor-pointer transition-all ${
                      isCurrent
                        ? `${segCol} scale-y-125`
                        : filled
                          ? `${segCol} opacity-50 hover:opacity-80`
                          : 'bg-[#d4cfc4] hover:bg-[#c2bcb0]'
                    }`}
                  />
                );
              })}
            </div>

            {/* Named 7-Tier Mentality Dropdown */}
            {mentalityMenuOpen && (
              <div className="animate-fade-slide pt-1 grid grid-cols-1 gap-1 border-t border-[#dbd6cb]">
                {MENTALITY_LEVELS.map((lvl) => {
                  const m = MENTALITY_META[lvl];
                  const active = tactic.mentality === lvl;
                  const acc = getMentalityAccent(lvl);
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        setMentality(lvl);
                        setMentalityMenuOpen(false);
                      }}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#14243e] text-white font-extrabold'
                          : 'bg-[#ece9e2] text-[#14243e] hover:bg-[#e1ddd4] font-bold'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 text-xs">
                        <span className={`w-2 h-2 rounded-full ${acc.dot}`} />
                        <span>{m.label}</span>
                      </span>
                      <span
                        className={`text-[10.5px] font-medium ${
                          active ? 'text-[#9bb0cc]' : 'text-[#5a6980]'
                        }`}
                      >
                        {m.en}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* High-Contrast Underline Navigation Tabs */}
        <div role="tablist" aria-label="FM26 战术配置分区" className="grid grid-cols-3 gap-1">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'ip-ti'}
            onClick={() => setTab('ip-ti')}
            className={`inline-flex items-center justify-center gap-1 pb-2 pt-1 text-xs font-extrabold border-b-[2.5px] cursor-pointer transition-colors ${
              tab === 'ip-ti'
                ? 'border-[#047857] text-[#047857]'
                : 'border-transparent text-[#526074] hover:text-[#14243e]'
            }`}
          >
            <FootballIcon className="w-4 h-4 shrink-0" />
            <span>持球</span>
            <span
              className={`font-display text-[11px] px-1.5 rounded-full ${
                tab === 'ip-ti' ? 'bg-[#047857] text-white' : 'bg-[#d6d1c6] text-[#3a4a61]'
              }`}
            >
              {activeIpCount}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'oop-ti'}
            onClick={() => setTab('oop-ti')}
            className={`inline-flex items-center justify-center gap-1 pb-2 pt-1 text-xs font-extrabold border-b-[2.5px] cursor-pointer transition-colors ${
              tab === 'oop-ti'
                ? 'border-[#2b5b84] text-[#2b5b84]'
                : 'border-transparent text-[#526074] hover:text-[#14243e]'
            }`}
          >
            <DefenseLineIcon className="w-4 h-4 shrink-0" />
            <span>无球</span>
            <span
              className={`font-display text-[10.5px] px-1.5 rounded-full ${
                tab === 'oop-ti' ? 'bg-[#1d4ed8] text-white' : 'bg-[#d6d1c6] text-[#3a4a61]'
              }`}
            >
              {activeOopCount}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'roles'}
            onClick={() => setTab('roles')}
            className={`inline-flex items-center justify-center gap-1 pb-2 pt-1 text-xs font-extrabold border-b-[2.5px] cursor-pointer transition-colors ${
              tab === 'roles'
                ? 'border-[#14243e] text-[#14243e]'
                : 'border-transparent text-[#526074] hover:text-[#14243e]'
            }`}
          >
            <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>11人角色</span>
          </button>
        </div>
      </div>

      {/* Scrollable Workspace */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-3 py-3 space-y-3">
        {/* ==================== TAB 1: SINGLE-COLUMN HIGH-CONTRAST IP INSTRUCTIONS ==================== */}
        {tab === 'ip-ti' && (
          <div className="space-y-3 animate-fade-slide">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="text-[11.5px] font-extrabold text-[#14243e]">
                持球指令 · 已启 <span className="text-[#047857]">{activeIpCount}</span> / 18 项
              </div>
              <button
                type="button"
                aria-pressed={onlyModifiedIp}
                onClick={() => setOnlyModifiedIp((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                  onlyModifiedIp
                    ? 'bg-[#047857] border-[#047857] text-white'
                    : 'bg-[#f7f5f0] border-[#c7c2b6] text-[#35455c] hover:border-[#14243e]'
                }`}
              >
                <Filter className="w-3 h-3" aria-hidden="true" />
                <span>{onlyModifiedIp ? '显示全部 18 项' : '只看已开启'}</span>
              </button>
            </div>

            {/* Group A: Active (Modified) IP Instructions — Pinned Top, Crystal-Clear Contrast! */}
            {activeIpCards.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold text-[#047857] uppercase tracking-wider px-0.5">
                  <span className="w-2 h-2 rounded-full bg-[#059669]" />
                  <span>已开启核心指令（点击展开修改）</span>
                </div>
                {activeIpCards.map((card) => {
                  const currentVal = ip[card.key];
                  const activeOpt =
                    card.options.find((o) => o.value === currentVal) ?? card.options[0];
                  const isExpanded = expandedIpKey === card.key;
                  return (
                    <div
                      key={card.key}
                      className={`ti-visual-card rounded-xl border border-l-4 border-l-[#059669] overflow-hidden ${
                        isExpanded
                          ? 'bg-[#eff9f4] border-[#66bd97] shadow-sm'
                          : 'bg-[#f4fbf7] border-[#a9d9c2]'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedIpKey(isExpanded ? null : card.key)}
                        className="w-full px-2.5 py-2 flex items-center justify-between gap-2.5 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-[66px] h-[44px] rounded-lg bg-[#e0f2e9] border border-[#b4e0cb] flex items-center justify-center shrink-0">
                            <Fm26TiVisualIcon
                              instructionKey={card.key}
                              value={currentVal}
                              phase="ip"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[13px] font-extrabold text-[#14243e] leading-tight">
                              {card.title}
                            </div>
                            <div className="text-[11px] font-semibold text-[#047857] mt-0.5">
                              已开启 · 点击调整
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="px-2.5 py-1 rounded-lg bg-[#047857] text-white text-[11.5px] font-extrabold shadow-xs whitespace-nowrap">
                            {activeOpt.label}
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-[#047857] transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-2.5 pb-2.5 pt-2 border-t border-[#bfe5d3] bg-[#f7f5f0] flex flex-wrap gap-1.5 animate-fade-slide">
                          {card.options.map((opt) => {
                            const selected = opt.value === currentVal;
                            return (
                              <button
                                key={String(opt.value)}
                                type="button"
                                aria-pressed={selected}
                                onClick={() =>
                                  patchInPossession({
                                    [card.key]: opt.value,
                                  } as Partial<InPossessionInstructions>)
                                }
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                                  selected
                                    ? 'bg-[#047857] text-white shadow-xs'
                                    : 'bg-[#eae6dd] text-[#1f314d] hover:bg-[#ded9ce]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Group B: Default IP Instructions (Clean, High-Contrast Warm Ivory) */}
            {!onlyModifiedIp && defaultIpCards.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="text-[10.5px] font-extrabold text-[#526074] uppercase tracking-wider px-0.5">
                  其余标准默认指令（{defaultIpCards.length}）
                </div>
                {defaultIpCards.map((card) => {
                  const currentVal = ip[card.key];
                  const activeOpt =
                    card.options.find((o) => o.value === currentVal) ?? card.options[0];
                  const isExpanded = expandedIpKey === card.key;
                  return (
                    <div
                      key={card.key}
                      className={`ti-visual-card rounded-xl border overflow-hidden ${
                        isExpanded
                          ? 'bg-[#f7f5f0] border-[#14243e] shadow-sm'
                          : 'bg-[#f7f5f0] border-[#cfc9be]'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedIpKey(isExpanded ? null : card.key)}
                        className="w-full px-2.5 py-2 flex items-center justify-between gap-2.5 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-[66px] h-[44px] rounded-lg bg-[#ece8df] border border-[#dad5ca] flex items-center justify-center shrink-0">
                            <Fm26TiVisualIcon
                              instructionKey={card.key}
                              value={currentVal}
                              phase="ip"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[12.5px] font-extrabold text-[#1c2e4a] leading-tight">
                              {card.title}
                            </div>
                            <div className="text-[10.5px] font-medium text-[#5e6e85] mt-0.5">
                              标准默认 · 点击定制
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="px-2.5 py-1 rounded-lg bg-[#e4e0d7] text-[#283a56] text-[11.5px] font-bold whitespace-nowrap">
                            {activeOpt.label}
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-[#5e6e85] transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-2.5 pb-2.5 pt-2 border-t border-[#ded9ce] bg-[#f2efe8] flex flex-wrap gap-1.5 animate-fade-slide">
                          {card.options.map((opt) => {
                            const selected = opt.value === currentVal;
                            return (
                              <button
                                key={String(opt.value)}
                                type="button"
                                aria-pressed={selected}
                                onClick={() =>
                                  patchInPossession({
                                    [card.key]: opt.value,
                                  } as Partial<InPossessionInstructions>)
                                }
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                                  selected
                                    ? 'bg-[#047857] text-white shadow-xs'
                                    : 'bg-[#f7f5f0] border border-[#cfc9be] text-[#1f314d] hover:border-[#047857]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 2: SINGLE-COLUMN HIGH-CONTRAST OOP INSTRUCTIONS ==================== */}
        {tab === 'oop-ti' && (
          <div className="space-y-3 animate-fade-slide">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="text-[11.5px] font-extrabold text-[#14243e]">
                无球指令 · 已启 <span className="text-[#1d4ed8]">{activeOopCount}</span> / 9 项
              </div>
              <button
                type="button"
                aria-pressed={onlyModifiedOop}
                onClick={() => setOnlyModifiedOop((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                  onlyModifiedOop
                    ? 'bg-[#1d4ed8] border-[#1d4ed8] text-white'
                    : 'bg-[#f7f5f0] border-[#c7c2b6] text-[#35455c] hover:border-[#14243e]'
                }`}
              >
                <Filter className="w-3 h-3" aria-hidden="true" />
                <span>{onlyModifiedOop ? '显示全部 9 项' : '只看已开启'}</span>
              </button>
            </div>

            {activeOopCards.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold text-[#1d4ed8] uppercase tracking-wider px-0.5">
                  <span className="w-2 h-2 rounded-full bg-[#2563eb]" />
                  <span>已开启无球指令（点击展开修改）</span>
                </div>
                {activeOopCards.map((card) => {
                  const currentVal = oop[card.key];
                  const activeOpt =
                    card.options.find((o) => o.value === currentVal) ?? card.options[0];
                  const isExpanded = expandedOopKey === card.key;
                  return (
                    <div
                      key={card.key}
                      className={`ti-visual-card rounded-xl border border-l-4 border-l-[#1d4ed8] overflow-hidden ${
                        isExpanded
                          ? 'bg-[#eef5fd] border-[#6a9ce8] shadow-sm'
                          : 'bg-[#f3f8fe] border-[#acc9f2]'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedOopKey(isExpanded ? null : card.key)}
                        className="w-full px-2.5 py-2 flex items-center justify-between gap-2.5 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-[66px] h-[44px] rounded-lg bg-[#dfebfc] border border-[#b5cff5] flex items-center justify-center shrink-0">
                            <Fm26TiVisualIcon
                              instructionKey={card.key}
                              value={currentVal}
                              phase="oop"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[13px] font-extrabold text-[#14243e] leading-tight">
                              {card.title}
                            </div>
                            <div className="text-[11px] font-semibold text-[#1d4ed8] mt-0.5">
                              已开启 · 点击调整
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="px-2.5 py-1 rounded-lg bg-[#1d4ed8] text-white text-[11.5px] font-extrabold shadow-xs whitespace-nowrap">
                            {activeOpt.label}
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-[#1d4ed8] transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-2.5 pb-2.5 pt-2 border-t border-[#bdd5f5] bg-[#f7f5f0] flex flex-wrap gap-1.5 animate-fade-slide">
                          {card.options.map((opt) => {
                            const selected = opt.value === currentVal;
                            return (
                              <button
                                key={String(opt.value)}
                                type="button"
                                aria-pressed={selected}
                                onClick={() =>
                                  patchOutOfPossession({
                                    [card.key]: opt.value,
                                  } as Partial<OutOfPossessionInstructions>)
                                }
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                                  selected
                                    ? 'bg-[#1d4ed8] text-white shadow-xs'
                                    : 'bg-[#eae6dd] text-[#1f314d] hover:bg-[#ded9ce]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {!onlyModifiedOop && defaultOopCards.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="text-[10.5px] font-extrabold text-[#526074] uppercase tracking-wider px-0.5">
                  其余标准默认指令（{defaultOopCards.length}）
                </div>
                {defaultOopCards.map((card) => {
                  const currentVal = oop[card.key];
                  const activeOpt =
                    card.options.find((o) => o.value === currentVal) ?? card.options[0];
                  const isExpanded = expandedOopKey === card.key;
                  return (
                    <div
                      key={card.key}
                      className={`ti-visual-card rounded-xl border overflow-hidden ${
                        isExpanded
                          ? 'bg-[#f7f5f0] border-[#14243e] shadow-sm'
                          : 'bg-[#f7f5f0] border-[#cfc9be]'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedOopKey(isExpanded ? null : card.key)}
                        className="w-full px-2.5 py-2 flex items-center justify-between gap-2.5 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-[66px] h-[44px] rounded-lg bg-[#ece8df] border border-[#dad5ca] flex items-center justify-center shrink-0">
                            <Fm26TiVisualIcon
                              instructionKey={card.key}
                              value={currentVal}
                              phase="oop"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[12.5px] font-extrabold text-[#1c2e4a] leading-tight">
                              {card.title}
                            </div>
                            <div className="text-[10.5px] font-medium text-[#5e6e85] mt-0.5">
                              标准默认 · 点击定制
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="px-2.5 py-1 rounded-lg bg-[#e4e0d7] text-[#283a56] text-[11.5px] font-bold whitespace-nowrap">
                            {activeOpt.label}
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-[#5e6e85] transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-2.5 pb-2.5 pt-2 border-t border-[#ded9ce] bg-[#f2efe8] flex flex-wrap gap-1.5 animate-fade-slide">
                          {card.options.map((opt) => {
                            const selected = opt.value === currentVal;
                            return (
                              <button
                                key={String(opt.value)}
                                type="button"
                                aria-pressed={selected}
                                onClick={() =>
                                  patchOutOfPossession({
                                    [card.key]: opt.value,
                                  } as Partial<OutOfPossessionInstructions>)
                                }
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                                  selected
                                    ? 'bg-[#1d4ed8] text-white shadow-xs'
                                    : 'bg-[#f7f5f0] border border-[#cfc9be] text-[#1f314d] hover:border-[#1d4ed8]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 3: 11 PLAYERS DUAL-PHASE ROLES ==================== */}
        {tab === 'roles' && (
          <div className="space-y-3 animate-fade-slide">
            <div className="grid grid-cols-3 gap-1 bg-[#ded9ce] p-1 rounded-xl">
              <button
                type="button"
                aria-pressed={roleView === 'ip'}
                onClick={() => setRoleView('ip')}
                className={`py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
                  roleView === 'ip'
                    ? 'bg-[#047857] text-white shadow-xs'
                    : 'text-[#425269] hover:text-[#14243e]'
                }`}
              >
                持球角色
              </button>
              <button
                type="button"
                aria-pressed={roleView === 'oop'}
                onClick={() => setRoleView('oop')}
                className={`py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
                  roleView === 'oop'
                    ? 'bg-[#1d4ed8] text-white shadow-xs'
                    : 'text-[#425269] hover:text-[#14243e]'
                }`}
              >
                无球角色
              </button>
              <button
                type="button"
                aria-pressed={roleView === 'dual'}
                onClick={() => setRoleView('dual')}
                className={`py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
                  roleView === 'dual'
                    ? 'bg-[#14243e] text-white shadow-xs'
                    : 'text-[#425269] hover:text-[#14243e]'
                }`}
              >
                双阶段对照
              </button>
            </div>

            {getSlotGroups(tactic.slots, roleView).map((grp) => (
              <div key={grp.id} className="space-y-1.5">
                <div className="text-[11px] font-extrabold text-[#526074] px-0.5">{grp.title}</div>
                {grp.items.map((slot) => {
                  const ipDef = getRoleDef(slot.ipRole, 'ip');
                  const oopDef = getRoleDef(slot.oopRole, 'oop');
                  const isSelected = selectedSlotIndex === slot.slotIndex;

                  const ipPiItems = [
                    ...(ipDef?.lockedPIs.map((p) => formatPiLabel(p)) ?? []),
                    ...Object.entries(slot.ipCustomPIs ?? {}).map(([k, v]) => `${k}:${v}`),
                  ];
                  const oopPiItems = [
                    ...(oopDef?.lockedPIs.map((p) => formatPiLabel(p)) ?? []),
                    ...Object.entries(slot.oopCustomPIs ?? {}).map(([k, v]) => `${k}:${v}`),
                  ];

                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => {
                        setSelectedSlotIndex(slot.slotIndex);
                        setEditingSlotIndex(slot.slotIndex, roleView === 'oop' ? 'oop' : 'ip');
                      }}
                      className={`w-full p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-[#eff8f3] border-[#059669] ring-1 ring-[#059669]/25'
                          : 'bg-[#f7f5f0] border-[#cfc9be] hover:border-[#8c97a8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-extrabold text-[#14243e]">
                          {slot.slotLabel}
                        </span>
                        <div className="flex items-center gap-1 text-[10.5px] font-semibold text-[#5a6980]">
                          <span className="font-display">
                            {roleView === 'ip'
                              ? slot.ipPosLabel
                              : roleView === 'oop'
                                ? slot.oopPosLabel
                                : `${slot.ipPosLabel} → ${slot.oopPosLabel}`}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </div>
                      </div>

                      {roleView === 'ip' && (
                        <>
                          <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-[#e8f5ee] border border-[#b4dfc9]">
                            <span className="font-display text-xs font-extrabold px-1.5 py-0.5 rounded bg-[#047857] text-white shrink-0">
                              {slot.ipRole}
                            </span>
                            <span className="text-xs font-extrabold text-[#064e3b] truncate">
                              {ipDef?.nameZh ?? slot.ipRole}
                            </span>
                          </div>
                          {ipPiItems.length > 0 && (
                            <div className="mt-1.5 flex items-center gap-1 text-[10.5px] font-semibold text-[#92400e] truncate">
                              <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span className="truncate">{ipPiItems.join(' · ')}</span>
                            </div>
                          )}
                        </>
                      )}

                      {roleView === 'oop' && (
                        <>
                          <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-[#eaf2fe] border border-[#b7d0f5]">
                            <span className="font-display text-xs font-extrabold px-1.5 py-0.5 rounded bg-[#1d4ed8] text-white shrink-0">
                              {slot.oopRole}
                            </span>
                            <span className="text-xs font-extrabold text-[#1e3a8a] truncate">
                              {oopDef?.nameZh ?? slot.oopRole}
                            </span>
                          </div>
                          {oopPiItems.length > 0 && (
                            <div className="mt-1.5 flex items-center gap-1 text-[10.5px] font-semibold text-[#1e40af] truncate">
                              <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span className="truncate">{oopPiItems.join(' · ')}</span>
                            </div>
                          )}
                        </>
                      )}

                      {roleView === 'dual' && (
                        <div className="grid grid-cols-2 gap-1.5">
                          <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-[#e8f5ee] border border-[#b4dfc9] min-w-0">
                            <span className="font-display text-[11px] font-extrabold px-1.5 py-0.5 rounded bg-[#047857] text-white shrink-0">
                              {slot.ipRole}
                            </span>
                            <span className="text-[11.5px] font-bold text-[#064e3b] truncate">
                              {ipDef?.nameZh ?? slot.ipRole}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-[#eaf2fe] border border-[#b7d0f5] min-w-0">
                            <span className="font-display text-[11px] font-extrabold px-1.5 py-0.5 rounded bg-[#1d4ed8] text-white shrink-0">
                              {slot.oopRole}
                            </span>
                            <span className="text-[11.5px] font-bold text-[#1e3a8a] truncate">
                              {oopDef?.nameZh ?? slot.oopRole}
                            </span>
                          </div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
