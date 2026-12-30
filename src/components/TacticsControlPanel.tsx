import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Lock,
  Shield,
  Sparkles,
  Users,
} from 'lucide-react';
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
      dot: 'bg-[#1e56b6]',
      bar: 'bg-[#2a65c8]',
      badgeText: 'text-[#184391]',
      badgeBg: 'bg-[#d3e1f5]',
    };
  }
  if (lvl === 3) {
    return {
      dot: 'bg-[#0e7490]',
      bar: 'bg-[#1486a5]',
      badgeText: 'text-[#0e5c72]',
      badgeBg: 'bg-[#cde6ec]',
    };
  }
  if (lvl <= 5) {
    return {
      dot: 'bg-[#0d7a58]',
      bar: 'bg-[#118c66]',
      badgeText: 'text-[#0b5c42]',
      badgeBg: 'bg-[#cfe7dd]',
    };
  }
  return {
    dot: 'bg-[#c26d0a]',
    bar: 'bg-[#d97b0c]',
    badgeText: 'text-[#8c4d06]',
    badgeBg: 'bg-[#efe1c8]',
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
      if (e.key === 'Escape') {
        setMentalityMenuOpen(false);
      }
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

  const visibleIpCards = onlyModifiedIp
    ? IP_TI_CARDS.filter((c) => ip[c.key] !== c.defaultValue)
    : IP_TI_CARDS;
  const visibleOopCards = onlyModifiedOop
    ? OOP_TI_CARDS.filter((c) => oop[c.key] !== c.defaultValue)
    : OOP_TI_CARDS;

  const stepMentality = (delta: -1 | 1) => {
    const next = Math.max(1, Math.min(7, tactic.mentality + delta)) as MentalityLevel;
    setMentality(next);
  };

  return (
    <aside className="panel-surface border-r flex flex-col h-full min-h-0 overflow-hidden">
      {/* Redesigned Ultra-Clean 2-Block Left Header (Zero Clutter, Zero Duplicate Title, Zero 1..7 Digits!) */}
      <div className="px-3.5 pt-3 pb-0 border-b border-[#c2cfc7] bg-[#dfe8e2] shrink-0 space-y-2.5">
        {/* Block 1: Unified Compact Shape + Named FM26 Mentality Control */}
        <div className="p-2.5 rounded-xl bg-[#eef2ef] border border-[#c5d2ca] space-y-2">
          {/* Dual Formation + Live Morph Indicator */}
          <div className="flex items-center justify-between gap-1.5 text-[11px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#cfe7dd] text-[#0b5c42] font-bold shrink-0">
                <span className="text-[9.5px] opacity-80">持球</span>
                <span className="font-display text-xs font-extrabold">{tactic.ipFormationName.split(' ')[0]}</span>
              </span>
              <ArrowRight className="w-3 h-3 text-[#71857a] shrink-0" aria-hidden="true" />
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#d3e1f5] text-[#184391] font-bold shrink-0">
                <span className="text-[9.5px] opacity-80">无球</span>
                <span className="font-display text-xs font-extrabold">{tactic.oopFormationName.split(' ')[0]}</span>
              </span>
            </div>
            <span
              title={dynamicShape.keyMechanism}
              className="text-[10px] font-bold text-[#0b5c42] bg-[#ddebe4] px-1.5 py-0.5 rounded truncate"
            >
              进攻态 {dynamicShape.attackShape.split(' ')[0]}
            </span>
          </div>

          {/* Named FM26 Mentality Selector (NO 1 2 3 4 5 6 7 raw digits!) */}
          <div ref={mentalityBoxRef} className="space-y-1.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={tactic.mentality <= 1}
                onClick={() => stepMentality(-1)}
                aria-label="降低球队心态一档"
                className="w-7 h-7 rounded-lg bg-[#dce5df] hover:bg-[#cedad2] disabled:opacity-35 text-[#22342b] flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-expanded={mentalityMenuOpen}
                onClick={() => setMentalityMenuOpen((v) => !v)}
                className="flex-1 h-7 px-2.5 rounded-lg bg-[#e2eae5] hover:bg-[#d7e2db] border border-[#c2cfc7] flex items-center justify-between gap-1.5 cursor-pointer transition-colors min-w-0"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${mentalAccent.dot}`} />
                  <span className="text-xs font-extrabold text-[#18261f] truncate">
                    {mentalMeta.label}
                  </span>
                  <span className="text-[10px] font-medium text-[#5c7065] truncate">
                    {mentalMeta.en}
                  </span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#556a5f] shrink-0 transition-transform ${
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
                className="w-7 h-7 rounded-lg bg-[#dce5df] hover:bg-[#cedad2] disabled:opacity-35 text-[#22342b] flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Sleek Non-Numbered 7-Segment Color Spectrum Bar */}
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
                          ? `${segCol} opacity-45 hover:opacity-80`
                          : 'bg-[#ccd7d0] hover:bg-[#b8c7be]'
                    }`}
                  />
                );
              })}
            </div>

            {/* Expandable Named 7-Tier FM26 Mentality Picker */}
            {mentalityMenuOpen && (
              <div className="pt-1.5 mt-1 border-t border-[#d0dcd4] space-y-1 animate-fade-slide">
                {MENTALITY_LEVELS.map((lvl) => {
                  const m = MENTALITY_META[lvl];
                  const acc = getMentalityAccent(lvl);
                  const active = tactic.mentality === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setMentality(lvl);
                        setMentalityMenuOpen(false);
                      }}
                      className={`w-full px-2 py-1.5 rounded-lg text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        active
                          ? `${acc.badgeBg} ${acc.badgeText} font-bold`
                          : 'hover:bg-[#e1e9e4] text-[#283930]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${acc.dot}`} />
                        <span className="text-[11.5px] font-bold">{m.label}</span>
                      </div>
                      <span className="text-[10px] opacity-70 truncate">{m.en}</span>
                    </button>
                  );
                })}
                <p className="text-[10.5px] text-[#51655a] px-1 pt-0.5 leading-snug">
                  {mentalMeta.desc}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Block 2: Clean Architectural Underline Navigation Tabs */}
        <div className="grid grid-cols-3 gap-1 -mb-px">
          <button
            type="button"
            aria-pressed={tab === 'ip-ti'}
            onClick={() => setTab('ip-ti')}
            className={`inline-flex items-center justify-center gap-1 py-2 text-[11.5px] font-bold border-b-2 cursor-pointer transition-colors ${
              tab === 'ip-ti'
                ? 'border-[#0d7a58] text-[#0b5c42]'
                : 'border-transparent text-[#556a5f] hover:text-[#18261f]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>持球</span>
            <span className="text-[10px] px-1.5 rounded-full bg-[#cfe7dd] text-[#0b5c42]">
              {activeIpCount}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={tab === 'oop-ti'}
            onClick={() => setTab('oop-ti')}
            className={`inline-flex items-center justify-center gap-1 py-2 text-[11.5px] font-bold border-b-2 cursor-pointer transition-colors ${
              tab === 'oop-ti'
                ? 'border-[#1e56b6] text-[#184391]'
                : 'border-transparent text-[#556a5f] hover:text-[#18261f]'
            }`}
          >
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            <span>无球</span>
            <span className="text-[10px] px-1.5 rounded-full bg-[#d3e1f5] text-[#184391]">
              {activeOopCount}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={tab === 'roles'}
            onClick={() => setTab('roles')}
            className={`inline-flex items-center justify-center gap-1 py-2 text-[11.5px] font-bold border-b-2 cursor-pointer transition-colors ${
              tab === 'roles'
                ? 'border-[#18261f] text-[#18261f]'
                : 'border-transparent text-[#556a5f] hover:text-[#18261f]'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>11人角色</span>
          </button>
        </div>
      </div>

      {/* Main Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-3 py-3">
        {/* ==================== TAB 1: IN POSSESSION VISUAL CARDS (18) ==================== */}
        {tab === 'ip-ti' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[11px] font-bold text-[#3f5348]">
                持球球队指令 · 18 项图示
              </span>
              <button
                type="button"
                aria-pressed={onlyModifiedIp}
                onClick={() => setOnlyModifiedIp((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                  onlyModifiedIp
                    ? 'bg-[#0d7a58] text-[#eef5f1]'
                    : 'bg-[#d4dfd8] text-[#3f5348] hover:bg-[#c8d6ce]'
                }`}
              >
                <Filter className="w-2.5 h-2.5" aria-hidden="true" />
                {onlyModifiedIp ? `已启 ${activeIpCount} 项` : '只看已启'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {visibleIpCards.map((card) => {
                const curVal = ip[card.key];
                const isModified = curVal !== card.defaultValue;
                const curOpt = card.options.find((o) => o.value === curVal);
                const isExpanded = expandedIpKey === card.key;

                return (
                  <React.Fragment key={card.key}>
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedIpKey(isExpanded ? null : card.key)}
                      className={`ti-visual-card group relative flex flex-col items-center justify-between p-2.5 rounded-2xl border text-center cursor-pointer transition-all ${
                        isExpanded
                          ? 'bg-[#0d7a58] border-[#0d7a58] text-[#eef5f1] shadow-[0_8px_18px_rgba(13,122,88,0.25)]'
                          : isModified
                            ? 'bg-[#e6f0ea] border-[#96c4b0] hover:border-[#6eb094]'
                            : 'bg-[#eef2ef] border-[#c8d5cd] hover:border-[#aebfb5] hover:bg-[#e8eee9]'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between gap-1">
                        <span
                          className={`text-[10.5px] font-bold truncate ${
                            isExpanded
                              ? 'text-[#cdebe0]'
                              : isModified
                                ? 'text-[#0b5c42]'
                                : 'text-[#54685d]'
                          }`}
                        >
                          {card.title}
                        </span>
                        {isModified && !isExpanded && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0d7a58] shrink-0" />
                        )}
                      </div>

                      <div className="my-1.5 flex items-center justify-center">
                        <Fm26TiVisualIcon
                          instructionKey={card.key}
                          value={curVal}
                          phase="ip"
                          inverted={isExpanded}
                        />
                      </div>

                      <span
                        className={`w-full py-0.5 px-1.5 rounded-lg text-[11px] font-extrabold truncate ${
                          isExpanded
                            ? 'bg-white/15 text-[#eef5f1]'
                            : isModified
                              ? 'bg-[#cfe7dd] text-[#094b36]'
                              : 'bg-[#dce5df] text-[#45594e]'
                        }`}
                      >
                        {curOpt?.label ?? String(curVal)}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="col-span-2 p-2.5 rounded-2xl bg-[#dceae3] border border-[#9dc7b5] space-y-2 animate-fade-slide">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-[#0b4d38]">
                            {card.title}
                            <span className="text-[10px] font-medium text-[#2c6b54] ml-1.5">
                              {card.en}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setExpandedIpKey(null)}
                            className="text-[10.5px] font-bold text-[#0b5c42] hover:underline cursor-pointer"
                          >
                            收起
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {card.options.map((opt) => {
                            const active = curVal === opt.value;
                            return (
                              <button
                                key={String(opt.value)}
                                type="button"
                                aria-pressed={active}
                                onClick={() =>
                                  patchInPossession({
                                    [card.key]: opt.value,
                                  } as Partial<InPossessionInstructions>)
                                }
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                                  active
                                    ? 'bg-[#0d7a58] text-[#eef5f1] shadow-xs'
                                    : 'bg-[#eef2ef] text-[#283930] border border-[#bdcbc2] hover:border-[#0d7a58]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== TAB 2: OUT OF POSSESSION VISUAL CARDS (9) ==================== */}
        {tab === 'oop-ti' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[11px] font-bold text-[#3f5348]">
                无球防守指令 · 9 项图示
              </span>
              <button
                type="button"
                aria-pressed={onlyModifiedOop}
                onClick={() => setOnlyModifiedOop((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                  onlyModifiedOop
                    ? 'bg-[#1e56b6] text-[#eff5fc]'
                    : 'bg-[#d4dfd8] text-[#3f5348] hover:bg-[#c8d6ce]'
                }`}
              >
                <Filter className="w-2.5 h-2.5" aria-hidden="true" />
                {onlyModifiedOop ? `已启 ${activeOopCount} 项` : '只看已启'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {visibleOopCards.map((card) => {
                const curVal = oop[card.key];
                const isModified = curVal !== card.defaultValue;
                const curOpt = card.options.find((o) => o.value === curVal);
                const isExpanded = expandedOopKey === card.key;

                return (
                  <React.Fragment key={card.key}>
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedOopKey(isExpanded ? null : card.key)}
                      className={`ti-visual-card group relative flex flex-col items-center justify-between p-2.5 rounded-2xl border text-center cursor-pointer transition-all ${
                        isExpanded
                          ? 'bg-[#1e56b6] border-[#1e56b6] text-[#eff5fc] shadow-[0_8px_18px_rgba(30,86,182,0.25)]'
                          : isModified
                            ? 'bg-[#e4ecf5] border-[#9fb9e0] hover:border-[#769dd4]'
                            : 'bg-[#eef2ef] border-[#c8d5cd] hover:border-[#aebfb5] hover:bg-[#e8eee9]'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between gap-1">
                        <span
                          className={`text-[10.5px] font-bold truncate ${
                            isExpanded
                              ? 'text-[#d3e3fa]'
                              : isModified
                                ? 'text-[#184391]'
                                : 'text-[#54685d]'
                          }`}
                        >
                          {card.title}
                        </span>
                        {isModified && !isExpanded && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#1e56b6] shrink-0" />
                        )}
                      </div>

                      <div className="my-1.5 flex items-center justify-center">
                        <Fm26TiVisualIcon
                          instructionKey={card.key}
                          value={curVal}
                          phase="oop"
                          inverted={isExpanded}
                        />
                      </div>

                      <span
                        className={`w-full py-0.5 px-1.5 rounded-lg text-[11px] font-extrabold truncate ${
                          isExpanded
                            ? 'bg-white/15 text-[#eff5fc]'
                            : isModified
                              ? 'bg-[#d3e1f5] text-[#153a7e]'
                              : 'bg-[#dce5df] text-[#45594e]'
                        }`}
                      >
                        {curOpt?.label ?? String(curVal)}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="col-span-2 p-2.5 rounded-2xl bg-[#dce6f2] border border-[#9cb7de] space-y-2 animate-fade-slide">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-[#153a7e]">
                            {card.title}
                            <span className="text-[10px] font-medium text-[#2f5da8] ml-1.5">
                              {card.en}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setExpandedOopKey(null)}
                            className="text-[10.5px] font-bold text-[#184391] hover:underline cursor-pointer"
                          >
                            收起
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {card.options.map((opt) => {
                            const active = curVal === opt.value;
                            return (
                              <button
                                key={String(opt.value)}
                                type="button"
                                aria-pressed={active}
                                onClick={() =>
                                  patchOutOfPossession({
                                    [card.key]: opt.value,
                                  } as Partial<OutOfPossessionInstructions>)
                                }
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                                  active
                                    ? 'bg-[#1e56b6] text-[#eff5fc] shadow-xs'
                                    : 'bg-[#eef2ef] text-[#283930] border border-[#bdcbc2] hover:border-[#1e56b6]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: DEDICATED 11-PLAYER ROLES ==================== */}
        {tab === 'roles' && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-1 bg-[#d4dfd8] p-0.5 rounded-xl">
              <button
                type="button"
                aria-pressed={roleView === 'ip'}
                onClick={() => setRoleView('ip')}
                className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                  roleView === 'ip'
                    ? 'bg-[#0d7a58] text-[#eef5f1] shadow-xs'
                    : 'text-[#4c6055] hover:text-[#18261f]'
                }`}
              >
                持球 {tactic.ipFormationName.split(' ')[0]}
              </button>
              <button
                type="button"
                aria-pressed={roleView === 'oop'}
                onClick={() => setRoleView('oop')}
                className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                  roleView === 'oop'
                    ? 'bg-[#1e56b6] text-[#eff5fc] shadow-xs'
                    : 'text-[#4c6055] hover:text-[#18261f]'
                }`}
              >
                无球 {tactic.oopFormationName.split(' ')[0]}
              </button>
              <button
                type="button"
                aria-pressed={roleView === 'dual'}
                onClick={() => setRoleView('dual')}
                className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                  roleView === 'dual'
                    ? 'bg-[#1e2f26] text-[#eef5f1] shadow-xs'
                    : 'text-[#4c6055] hover:text-[#18261f]'
                }`}
              >
                双轨对照
              </button>
            </div>

            <div className="space-y-3">
              {getSlotGroups(tactic.slots, roleView).map((grp) => {
                const groupSlots = grp.items;
                return (
                  <div key={grp.id} className="space-y-1.5">
                    <div className="text-[10px] font-bold text-[#5a6f64] uppercase tracking-wider px-1">
                      {grp.title}
                    </div>
                    <div className="space-y-1.5">
                      {groupSlots.map((slot) => {
                        const ipDef = getRoleDef(slot.ipRole, 'ip');
                        const oopDef = getRoleDef(slot.oopRole, 'oop');
                        const isSelected = selectedSlotIndex === slot.slotIndex;

                        const activeDef = roleView === 'oop' ? oopDef : ipDef;
                        const activeCode = roleView === 'oop' ? slot.oopRole : slot.ipRole;
                        const activePos = roleView === 'oop' ? slot.oopPosLabel : slot.ipPosLabel;
                        const lockedList = activeDef?.lockedPIs ?? [];

                        return (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => {
                              setSelectedSlotIndex(slot.slotIndex);
                              setEditingSlotIndex(slot.slotIndex);
                            }}
                            className={`w-full px-2.5 py-2 rounded-xl border text-left cursor-pointer transition-all ${
                              isSelected
                                ? roleView === 'oop'
                                  ? 'bg-[#dce7f5] border-[#5f8fd4]'
                                  : 'bg-[#d9ece3] border-[#4ca683]'
                                : 'bg-[#eef2ef] border-[#c8d5cd] hover:border-[#aebfb5] hover:bg-[#e8eee9]'
                            }`}
                          >
                            {roleView === 'dual' ? (
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-[#18261f]">
                                    {slot.slotLabel}
                                  </span>
                                  <span className="text-[10px] font-mono text-[#5a6f64]">
                                    {slot.ipPosLabel} → <strong className="text-[#1e56b6]">{slot.oopPosLabel}</strong>
                                  </span>
                                </div>
                                <div className="grid grid-cols-2 gap-1.5">
                                  <div className="flex items-center gap-1 px-1.5 py-1 rounded-lg bg-[#d9ece3] border border-[#b0d4c4] min-w-0">
                                    <span className="font-display text-[11px] font-extrabold px-1 rounded bg-[#0d7a58] text-[#eef5f1] shrink-0">
                                      {slot.ipRole}
                                    </span>
                                    <span className="text-[10.5px] font-bold text-[#094b36] truncate">
                                      {ipDef?.shortZh ?? ipDef?.nameZh ?? slot.ipRole}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 px-1.5 py-1 rounded-lg bg-[#dce7f5] border border-[#b4cbe9] min-w-0">
                                    <span className="font-display text-[11px] font-extrabold px-1 rounded bg-[#1e56b6] text-[#eff5fc] shrink-0">
                                      {slot.oopRole}
                                    </span>
                                    <span className="text-[10.5px] font-bold text-[#153a7e] truncate">
                                      {oopDef?.shortZh ?? oopDef?.nameZh ?? slot.oopRole}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span
                                    className={`font-display text-xs font-extrabold w-11 py-1 rounded-lg text-center text-[#eef5f1] shrink-0 shadow-xs ${
                                      roleView === 'oop' ? 'bg-[#1e56b6]' : 'bg-[#0d7a58]'
                                    }`}
                                  >
                                    {activeCode}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs font-bold text-[#18261f] truncate">
                                        {activeDef?.nameZh ?? activeCode}
                                      </span>
                                      <span className="text-[10px] font-mono text-[#5c7065] shrink-0">
                                        {activePos}
                                      </span>
                                    </div>
                                    {lockedList.length > 0 ? (
                                      <div className="flex items-center gap-1 text-[10px] text-[#8d5207] mt-0.5 truncate">
                                        <Lock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                                        <span className="truncate">
                                          {lockedList.map((p) => formatPiLabel(p)).join(' · ')}
                                        </span>
                                      </div>
                                    ) : (
                                      <div className="text-[10px] text-[#5c7065] mt-0.5 truncate">
                                        {activeDef?.traits.length
                                          ? activeDef.traits.join(' · ')
                                          : '标准灵活（无锁定指令）'}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <ChevronRight className="w-3.5 h-3.5 text-[#8a9e92] shrink-0" aria-hidden="true" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
