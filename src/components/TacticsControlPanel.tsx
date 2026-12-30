import React, { useState } from 'react';
import {
  ArrowRight,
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
import { useSimulatorStore } from '../store/useSimulatorStore';
import type {
  InPossessionInstructions,
  MentalityLevel,
  OutOfPossessionInstructions,
} from '../types/fm26';
import { Fm26TiVisualIcon } from './Fm26TiVisualIcon';

type LeftTab = 'ip-ti' | 'oop-ti' | 'roles';
type RoleViewMode = 'ip' | 'oop' | 'dual';

const STRATA_GROUPS_IP: { id: 'GK' | 'DEF' | 'MID' | 'ATT'; title: string }[] = [
  { id: 'GK', title: '门将线 (1)' },
  { id: 'DEF', title: '后卫线 · 三中卫 (3)' },
  { id: 'MID', title: '后腰 / 边翼卫线 (4)' },
  { id: 'ATT', title: '前腰线 + 前锋线 (2+1)' },
];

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
  const [onlyModifiedIp, setOnlyModifiedIp] = useState(false);
  const [onlyModifiedOop, setOnlyModifiedOop] = useState(false);
  const [expandedIpKey, setExpandedIpKey] = useState<string | null>(null);
  const [expandedOopKey, setExpandedOopKey] = useState<string | null>(null);

  const mentalMeta = MENTALITY_META[tactic.mentality];
  const ip = tactic.instructions.inPossession;
  const oop = tactic.instructions.outOfPossession;

  const activeIpCount = getActiveIpSummaries(ip).length;
  const activeOopCount = getActiveOopSummaries(oop).length;

  const visibleIpCards = onlyModifiedIp
    ? IP_TI_CARDS.filter((c) => ip[c.key] !== c.defaultValue)
    : IP_TI_CARDS;
  const visibleOopCards = onlyModifiedOop
    ? OOP_TI_CARDS.filter((c) => oop[c.key] !== c.defaultValue)
    : OOP_TI_CARDS;

  return (
    <aside className="panel-surface border-r flex flex-col h-full min-h-0 overflow-hidden">
      {/* Sleek Compact Studio Header: Active Tactic, Dual Shape & Mentality */}
      <div className="px-3.5 pt-3 pb-2.5 border-b border-slate-200/80 bg-gradient-to-b from-slate-50/90 to-white shrink-0 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-bold tracking-wide shrink-0 shadow-xs">
              {tactic.badge}
            </span>
            <h2 className="text-[13.5px] font-extrabold text-slate-900 tracking-tight truncate">
              {tactic.name}
            </h2>
          </div>
          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full shrink-0">
            {mentalMeta.label}
          </span>
        </div>

        {/* Crisp Dual-Formation Strip */}
        <div className="flex items-center gap-1.5 text-[11px]">
          <div className="flex-1 min-w-0 flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-emerald-50/90 border border-emerald-200/80">
            <span className="text-[10px] font-bold text-emerald-700">持球</span>
            <span className="font-display text-[13px] font-extrabold text-emerald-950 truncate">
              {tactic.ipFormationName}
            </span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <div className="flex-1 min-w-0 flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-blue-50/90 border border-blue-200/80">
            <span className="text-[10px] font-bold text-blue-700">无球</span>
            <span className="font-display text-[13px] font-extrabold text-blue-950 truncate">
              {tactic.oopFormationName.split(' ')[0]}
            </span>
          </div>
        </div>

        {/* 7-Step Mentality Bar */}
        <div className="grid grid-cols-7 gap-1 bg-slate-100/90 p-0.5 rounded-xl border border-slate-200/60">
          {([1, 2, 3, 4, 5, 6, 7] as MentalityLevel[]).map((lvl) => {
            const m = MENTALITY_META[lvl];
            const active = tactic.mentality === lvl;
            const activeBg =
              lvl <= 3
                ? 'bg-blue-600 text-white shadow-xs'
                : lvl <= 5
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-amber-500 text-white shadow-xs';
            return (
              <button
                key={lvl}
                type="button"
                title={`${m.label} (${m.en})`}
                aria-label={`球队心态：${m.label}`}
                aria-pressed={active}
                onClick={() => setMentality(lvl)}
                className={`h-6 rounded-lg font-display text-xs font-extrabold cursor-pointer transition-all ${
                  active ? activeBg : 'text-slate-500 hover:text-slate-900 hover:bg-white'
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>

        {/* Clean 3-Tab Switcher: IP Visual Cards | OOP Visual Cards | Dedicated 11-Player Roles */}
        <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            aria-pressed={tab === 'ip-ti'}
            onClick={() => setTab('ip-ti')}
            className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
              tab === 'ip-ti'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950 hover:bg-white/60'
            }`}
          >
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>持球</span>
            <span
              className={`text-[9.5px] px-1 rounded-full ${
                tab === 'ip-ti' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {activeIpCount}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={tab === 'oop-ti'}
            onClick={() => setTab('oop-ti')}
            className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
              tab === 'oop-ti'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950 hover:bg-white/60'
            }`}
          >
            <Shield className="w-3 h-3" aria-hidden="true" />
            <span>无球</span>
            <span
              className={`text-[9.5px] px-1 rounded-full ${
                tab === 'oop-ti' ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-700'
              }`}
            >
              {activeOopCount}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={tab === 'roles'}
            onClick={() => setTab('roles')}
            className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
              tab === 'roles'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950 hover:bg-white/60'
            }`}
          >
            <Users className="w-3 h-3" aria-hidden="true" />
            <span>11人角色</span>
          </button>
        </div>
      </div>

      {/* Main Scrollable Content Area — Full Vertical Space Dedicated to Active Tab */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-3 py-3">
        {/* ==================== TAB 1: IN POSSESSION VISUAL CARDS (18) ==================== */}
        {tab === 'ip-ti' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[11px] font-bold text-slate-700">
                持球球队指令 · 可视化图示
              </span>
              <button
                type="button"
                aria-pressed={onlyModifiedIp}
                onClick={() => setOnlyModifiedIp((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                  onlyModifiedIp
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-[0_8px_20px_rgba(5,150,105,0.28)]'
                          : isModified
                            ? 'bg-gradient-to-b from-emerald-50/90 to-white border-emerald-300/90 shadow-[0_2px_10px_rgba(16,185,129,0.08)] hover:border-emerald-400'
                            : 'bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/60'
                      }`}
                    >
                      {/* Top row: card title + subtle active indicator dot */}
                      <div className="w-full flex items-center justify-between gap-1">
                        <span
                          className={`text-[10.5px] font-bold truncate ${
                            isExpanded
                              ? 'text-emerald-100'
                              : isModified
                                ? 'text-emerald-700'
                                : 'text-slate-500'
                          }`}
                        >
                          {card.title}
                        </span>
                        {isModified && !isExpanded && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        )}
                      </div>

                      {/* Center: Bespoke FM26 Visual Tactical SVG Diagram */}
                      <div className="my-1.5 flex items-center justify-center">
                        <Fm26TiVisualIcon
                          instructionKey={card.key}
                          value={curVal}
                          phase="ip"
                          inverted={isExpanded}
                        />
                      </div>

                      {/* Bottom: Crisp Active Value Pill */}
                      <span
                        className={`w-full py-0.5 px-1.5 rounded-lg text-[11px] font-extrabold truncate ${
                          isExpanded
                            ? 'bg-white/18 text-white'
                            : isModified
                              ? 'bg-emerald-100/80 text-emerald-900'
                              : 'bg-slate-100/80 text-slate-600'
                        }`}
                      >
                        {curOpt?.label ?? String(curVal)}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="col-span-2 p-2.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-2 animate-fade-slide">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-emerald-950">
                            {card.title}
                            <span className="text-[10px] font-medium text-emerald-700/80 ml-1.5">
                              {card.en}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setExpandedIpKey(null)}
                            className="text-[10.5px] font-bold text-emerald-700 hover:underline cursor-pointer"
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
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-400'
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
              <span className="text-[11px] font-bold text-slate-700">
                无球防守指令 · 可视化图示
              </span>
              <button
                type="button"
                aria-pressed={onlyModifiedOop}
                onClick={() => setOnlyModifiedOop((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                  onlyModifiedOop
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
                          ? 'bg-blue-600 border-blue-600 text-white shadow-[0_8px_20px_rgba(37,99,235,0.28)]'
                          : isModified
                            ? 'bg-gradient-to-b from-blue-50/90 to-white border-blue-300/90 shadow-[0_2px_10px_rgba(37,99,235,0.08)] hover:border-blue-400'
                            : 'bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/60'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between gap-1">
                        <span
                          className={`text-[10.5px] font-bold truncate ${
                            isExpanded
                              ? 'text-blue-100'
                              : isModified
                                ? 'text-blue-700'
                                : 'text-slate-500'
                          }`}
                        >
                          {card.title}
                        </span>
                        {isModified && !isExpanded && (
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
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
                            ? 'bg-white/18 text-white'
                            : isModified
                              ? 'bg-blue-100/80 text-blue-900'
                              : 'bg-slate-100/80 text-slate-600'
                        }`}
                      >
                        {curOpt?.label ?? String(curVal)}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="col-span-2 p-2.5 rounded-2xl bg-blue-50/80 border border-blue-200 space-y-2 animate-fade-slide">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-blue-950">
                            {card.title}
                            <span className="text-[10px] font-medium text-blue-700/80 ml-1.5">
                              {card.en}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setExpandedOopKey(null)}
                            className="text-[10.5px] font-bold text-blue-700 hover:underline cursor-pointer"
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
                                    ? 'bg-blue-600 text-white shadow-xs'
                                    : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-400'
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

        {/* ==================== TAB 3: DEDICATED 11-PLAYER ROLES (SEPARATE PHASE TOGGLE!) ==================== */}
        {tab === 'roles' && (
          <div className="space-y-3">
            {/* Dedicated Role Display Mode Toggle: 持球 IP / 无球 OOP / 双轨对照 */}
            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-0.5 rounded-xl">
              <button
                type="button"
                aria-pressed={roleView === 'ip'}
                onClick={() => setRoleView('ip')}
                className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                  roleView === 'ip'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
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
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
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
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                双轨对照
              </button>
            </div>

            {/* Clean 5-Strata Grouped 11-Player Roster (Adapts dynamically to IP vs OOP shape!) */}
            <div className="space-y-3">
              {getSlotGroups(tactic.slots, roleView).map((grp) => {
                const groupSlots = grp.items;
                return (
                  <div key={grp.id} className="space-y-1.5">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1">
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
                                  ? 'bg-blue-50/80 border-blue-400 ring-1 ring-blue-400/25'
                                  : 'bg-emerald-50/80 border-emerald-400 ring-1 ring-emerald-400/25'
                                : 'bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/80'
                            }`}
                          >
                            {roleView === 'dual' ? (
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-slate-900">
                                    {slot.slotLabel}
                                  </span>
                                  <span className="text-[10px] font-mono text-slate-400">
                                    {slot.ipPosLabel} → <strong className="text-blue-600">{slot.oopPosLabel}</strong>
                                  </span>
                                </div>
                                <div className="grid grid-cols-2 gap-1.5">
                                  <div className="flex items-center gap-1 px-1.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200/70 min-w-0">
                                    <span className="font-display text-[11px] font-extrabold px-1 rounded bg-emerald-600 text-white shrink-0">
                                      {slot.ipRole}
                                    </span>
                                    <span className="text-[10.5px] font-bold text-emerald-950 truncate">
                                      {ipDef?.shortZh ?? ipDef?.nameZh ?? slot.ipRole}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 px-1.5 py-1 rounded-lg bg-blue-50 border border-blue-200/70 min-w-0">
                                    <span className="font-display text-[11px] font-extrabold px-1 rounded bg-blue-600 text-white shrink-0">
                                      {slot.oopRole}
                                    </span>
                                    <span className="text-[10.5px] font-bold text-blue-950 truncate">
                                      {oopDef?.shortZh ?? oopDef?.nameZh ?? slot.oopRole}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              /* Ultra-clean Single-Phase Row (IP or OOP) */
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span
                                    className={`font-display text-xs font-extrabold w-11 py-1 rounded-lg text-center text-white shrink-0 shadow-xs ${
                                      roleView === 'oop' ? 'bg-blue-600' : 'bg-emerald-600'
                                    }`}
                                  >
                                    {activeCode}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs font-bold text-slate-900 truncate">
                                        {activeDef?.nameZh ?? activeCode}
                                      </span>
                                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                        {activePos}
                                      </span>
                                    </div>
                                    {lockedList.length > 0 ? (
                                      <div className="flex items-center gap-1 text-[10px] text-amber-700 mt-0.5 truncate">
                                        <Lock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                                        <span className="truncate">
                                          {lockedList.map((p) => formatPiLabel(p)).join(' · ')}
                                        </span>
                                      </div>
                                    ) : (
                                      <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                                        {activeDef?.traits.length
                                          ? activeDef.traits.join(' · ')
                                          : '标准灵活（无锁定指令）'}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" aria-hidden="true" />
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
