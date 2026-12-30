import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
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

type PanelTab = 'overview' | 'ip-ti' | 'oop-ti';

const LINE_GROUPS: { id: 'GK' | 'DEF' | 'MID' | 'ATT'; title: string }[] = [
  { id: 'GK', title: '门将' },
  { id: 'DEF', title: '三中卫 + 双翼卫（有球翼卫 ↔ 无球五后卫）' },
  { id: 'MID', title: '双后腰底座' },
  { id: 'ATT', title: '双 10 号前腰 + 单中锋' },
];

export const TacticsControlPanel: React.FC = () => {
  const tactic = useSimulatorStore((s) => s.tactic);
  const selectedSlotIndex = useSimulatorStore((s) => s.selectedSlotIndex);
  const setMentality = useSimulatorStore((s) => s.setMentality);
  const patchInPossession = useSimulatorStore((s) => s.patchInPossession);
  const patchOutOfPossession = useSimulatorStore((s) => s.patchOutOfPossession);
  const setSelectedSlotIndex = useSimulatorStore((s) => s.setSelectedSlotIndex);
  const setEditingSlotIndex = useSimulatorStore((s) => s.setEditingSlotIndex);

  const [tab, setTab] = useState<PanelTab>('overview');
  const [expandedIpKey, setExpandedIpKey] = useState<string | null>(null);
  const [expandedOopKey, setExpandedOopKey] = useState<string | null>(null);

  const mentalMeta = MENTALITY_META[tactic.mentality];
  const ip = tactic.instructions.inPossession;
  const oop = tactic.instructions.outOfPossession;

  const activeIpList = getActiveIpSummaries(ip);
  const activeOopList = getActiveOopSummaries(oop);

  return (
    <aside className="panel-surface border-r flex flex-col h-full min-h-0 overflow-hidden">
      {/* Pinned Crystal-Clear Tactical Identity Card: Shows Active Tactic, IP <-> OOP Shapes & Mentality at a Glance */}
      <div className="px-3.5 pt-3 pb-2.5 border-b border-slate-200/80 bg-slate-50/70 shrink-0 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold shrink-0">
                {tactic.badge}
              </span>
              <h2 className="text-[13px] font-extrabold text-slate-900 truncate">
                {tactic.name}
              </h2>
            </div>
          </div>
          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md shrink-0">
            {mentalMeta.label}
          </span>
        </div>

        {/* Crystal-Clear IP <-> OOP Dual Formation Bar */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 text-[11px]">
          <div className="px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200/80">
            <div className="text-[9.5px] font-bold text-emerald-700 uppercase">持球 IP 阵型</div>
            <div className="font-bold text-slate-900 truncate">{tactic.ipFormationName}</div>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <div className="px-2 py-1 rounded-lg bg-blue-50 border border-blue-200/80">
            <div className="text-[9.5px] font-bold text-blue-700 uppercase">无球 OOP 阵型</div>
            <div className="font-bold text-slate-900 truncate">{tactic.oopFormationName}</div>
          </div>
        </div>

        {/* Compact 7-Step Mentality Bar */}
        <div className="grid grid-cols-7 gap-1 bg-white p-0.5 rounded-lg border border-slate-200/80">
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
                className={`h-6 rounded-md font-display text-xs font-extrabold cursor-pointer transition-all ${
                  active ? activeBg : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>

        {/* 3 Crisp Navigation Tabs: Overview+11 Players | 18 IP TIs | 9 OOP TIs */}
        <div className="grid grid-cols-3 gap-1 bg-slate-200/60 p-0.5 rounded-lg">
          <button
            type="button"
            aria-pressed={tab === 'overview'}
            onClick={() => setTab('overview')}
            className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-bold cursor-pointer transition-all ${
              tab === 'overview'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3 h-3" aria-hidden="true" />
            <span>总览/11人</span>
          </button>
          <button
            type="button"
            aria-pressed={tab === 'ip-ti'}
            onClick={() => setTab('ip-ti')}
            className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-bold cursor-pointer transition-all ${
              tab === 'ip-ti'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>持球(18)</span>
          </button>
          <button
            type="button"
            aria-pressed={tab === 'oop-ti'}
            onClick={() => setTab('oop-ti')}
            className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-bold cursor-pointer transition-all ${
              tab === 'oop-ti'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Shield className="w-3 h-3" aria-hidden="true" />
            <span>无球(9)</span>
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-3 py-3 space-y-3.5">
        {tab === 'overview' && (
          <>
            {/* Active Instructions Quick Glance */}
            <section className="space-y-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-bold text-slate-500">已开启核心球队指令</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTab('ip-ti')}
                    className="text-[10px] font-bold text-emerald-700 hover:underline cursor-pointer"
                  >
                    调持球
                  </button>
                  <span className="text-slate-300">·</span>
                  <button
                    type="button"
                    onClick={() => setTab('oop-ti')}
                    className="text-[10px] font-bold text-blue-700 hover:underline cursor-pointer"
                  >
                    调无球
                  </button>
                </div>
              </div>

              {/* Active IP Tags */}
              <div className="flex flex-wrap gap-1">
                {activeIpList.length > 0 ? (
                  activeIpList.map((item) => (
                    <span
                      key={`ip-${item.title}`}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200/80 text-[10px] font-semibold text-emerald-900"
                    >
                      <span className="text-emerald-600">{item.title}:</span>
                      <span>{item.value}</span>
                    </span>
                  ))
                ) : (
                  <span className="text-[10.5px] text-slate-400">持球全部保持标准</span>
                )}
              </div>

              {/* Active OOP Tags */}
              <div className="flex flex-wrap gap-1 pt-1 border-t border-slate-200/70">
                {activeOopList.length > 0 ? (
                  activeOopList.map((item) => (
                    <span
                      key={`oop-${item.title}`}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-50 border border-blue-200/80 text-[10px] font-semibold text-blue-900"
                    >
                      <span className="text-blue-600">{item.title}:</span>
                      <span>{item.value}</span>
                    </span>
                  ))
                ) : (
                  <span className="text-[10.5px] text-slate-400">无球全部保持标准</span>
                )}
              </div>
            </section>

            {/* Crystal-Clear 11-Player Dual-Phase Roster Breakdown */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between text-[10.5px] text-slate-500 px-0.5">
                <span className="font-bold text-slate-700">11 人双阶段分工（点击更换角色/指令）</span>
                <span>绿=持球 · 蓝=无球</span>
              </div>

              {LINE_GROUPS.map((grp) => {
                const groupSlots = tactic.slots.filter((s) => s.lineGroup === grp.id);
                return (
                  <div key={grp.id} className="space-y-1">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1">
                      {grp.title}
                    </div>

                    <div className="space-y-1">
                      {groupSlots.map((slot) => {
                        const ipDef = getRoleDef(slot.ipRole, 'ip');
                        const oopDef = getRoleDef(slot.oopRole, 'oop');
                        const isSelected = selectedSlotIndex === slot.slotIndex;
                        const formatPi = (p: { label: string; value: string }, prefix = '') =>
                          p.value === '是'
                            ? `${prefix}${p.label}`
                            : p.value === '否'
                              ? `${prefix}不${p.label}`
                              : `${prefix}${p.value}`;
                        const lockedHints = [
                          ...(ipDef?.lockedPIs.map((p) => formatPi(p)) ?? []),
                          ...(oopDef?.lockedPIs.map((p) => formatPi(p, '无球')) ?? []),
                        ].slice(0, 2);

                        return (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => {
                              setSelectedSlotIndex(slot.slotIndex);
                              setEditingSlotIndex(slot.slotIndex);
                            }}
                            className={`w-full p-2 rounded-xl border text-left cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-emerald-50/80 border-emerald-400 ring-1 ring-emerald-400/30'
                                : 'bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/70'
                            }`}
                          >
                            {/* Top Row: Position label + Position morph */}
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <span className="text-[11.5px] font-bold text-slate-900 truncate">
                                {slot.slotLabel}
                              </span>
                              <div className="flex items-center gap-1 text-[10px] font-mono text-slate-400 shrink-0">
                                <span>{slot.ipPosLabel}</span>
                                <span>→</span>
                                <span className="text-blue-600 font-semibold">{slot.oopPosLabel}</span>
                                <ChevronRight className="w-3 h-3 text-slate-300" aria-hidden="true" />
                              </div>
                            </div>

                            {/* Middle Row: Clear IP Role Pill -> OOP Role Pill */}
                            <div className="grid grid-cols-2 gap-1.5">
                              <div className="flex items-center gap-1 px-1.5 py-1 rounded-md bg-emerald-50/90 border border-emerald-200/70 min-w-0">
                                <span className="font-display text-[11px] font-extrabold px-1 rounded bg-emerald-600 text-white shrink-0">
                                  {slot.ipRole}
                                </span>
                                <span className="text-[10.5px] font-bold text-emerald-950 truncate">
                                  {ipDef?.shortZh ?? ipDef?.nameZh ?? slot.ipRole}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 px-1.5 py-1 rounded-md bg-blue-50/90 border border-blue-200/70 min-w-0">
                                <span className="font-display text-[11px] font-extrabold px-1 rounded bg-blue-600 text-white shrink-0">
                                  {slot.oopRole}
                                </span>
                                <span className="text-[10.5px] font-bold text-blue-950 truncate">
                                  {oopDef?.shortZh ?? oopDef?.nameZh ?? slot.oopRole}
                                </span>
                              </div>
                            </div>

                            {/* Bottom Row: Locked PI Badges */}
                            {lockedHints.length > 0 && (
                              <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-500 truncate">
                                <Lock className="w-2.5 h-2.5 text-amber-500 shrink-0" aria-hidden="true" />
                                <span className="truncate">{lockedHints.join(' · ')}</span>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}

        {tab === 'ip-ti' && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px] px-0.5">
              <span className="font-bold text-emerald-800">FM26 持球阶段全部 18 张指令卡</span>
              <span className="text-[10px] text-slate-400">点击卡片展开选项</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {IP_TI_CARDS.map((card) => {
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
                      className={`p-2 rounded-xl border text-left cursor-pointer transition-all ${
                        isExpanded
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                          : isModified
                            ? 'bg-emerald-50 border-emerald-300/90 hover:bg-emerald-100/70'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div
                        className={`text-[10px] font-semibold truncate ${
                          isExpanded
                            ? 'text-emerald-100'
                            : isModified
                              ? 'text-emerald-700'
                              : 'text-slate-400'
                        }`}
                      >
                        {card.title}
                      </div>
                      <div
                        className={`text-xs font-extrabold mt-0.5 truncate ${
                          isExpanded
                            ? 'text-white'
                            : isModified
                              ? 'text-emerald-950'
                              : 'text-slate-800'
                        }`}
                      >
                        {curOpt?.label ?? String(curVal)}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="col-span-2 p-2 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1.5 animate-fade-slide">
                        <div className="flex items-center justify-between text-[10.5px]">
                          <span className="font-bold text-emerald-900">
                            {card.title} · {card.en}
                          </span>
                          <button
                            type="button"
                            onClick={() => setExpandedIpKey(null)}
                            className="text-emerald-700 hover:underline font-semibold cursor-pointer"
                          >
                            收起
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {card.options.map((opt) => {
                            const active = curVal === opt.value;
                            return (
                              <button
                                key={String(opt.value)}
                                type="button"
                                aria-pressed={active}
                                onClick={() => {
                                  patchInPossession({
                                    [card.key]: opt.value,
                                  } as Partial<InPossessionInstructions>);
                                }}
                                className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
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
          </section>
        )}

        {tab === 'oop-ti' && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px] px-0.5">
              <span className="font-bold text-blue-800">FM26 无球阶段全部 9 张指令卡</span>
              <span className="text-[10px] text-slate-400">点击卡片展开选项</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {OOP_TI_CARDS.map((card) => {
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
                      className={`p-2 rounded-xl border text-left cursor-pointer transition-all ${
                        isExpanded
                          ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                          : isModified
                            ? 'bg-blue-50 border-blue-300/90 hover:bg-blue-100/70'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div
                        className={`text-[10px] font-semibold truncate ${
                          isExpanded
                            ? 'text-blue-100'
                            : isModified
                              ? 'text-blue-700'
                              : 'text-slate-400'
                        }`}
                      >
                        {card.title}
                      </div>
                      <div
                        className={`text-xs font-extrabold mt-0.5 truncate ${
                          isExpanded
                            ? 'text-white'
                            : isModified
                              ? 'text-blue-950'
                              : 'text-slate-800'
                        }`}
                      >
                        {curOpt?.label ?? String(curVal)}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="col-span-2 p-2 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1.5 animate-fade-slide">
                        <div className="flex items-center justify-between text-[10.5px]">
                          <span className="font-bold text-blue-900">
                            {card.title} · {card.en}
                          </span>
                          <button
                            type="button"
                            onClick={() => setExpandedOopKey(null)}
                            className="text-blue-700 hover:underline font-semibold cursor-pointer"
                          >
                            收起
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {card.options.map((opt) => {
                            const active = curVal === opt.value;
                            return (
                              <button
                                key={String(opt.value)}
                                type="button"
                                aria-pressed={active}
                                onClick={() => {
                                  patchOutOfPossession({
                                    [card.key]: opt.value,
                                  } as Partial<OutOfPossessionInstructions>);
                                }}
                                className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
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
          </section>
        )}
      </div>
    </aside>
  );
};
