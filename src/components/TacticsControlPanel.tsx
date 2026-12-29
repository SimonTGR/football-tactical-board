import React, { useState } from 'react';
import { ArrowRightLeft, ChevronRight, Shield, Sliders, Sparkles, Users } from 'lucide-react';
import { getRoleDef, MENTALITY_META } from '../data/fm26Roles';
import { useSimulatorStore } from '../store/useSimulatorStore';
import type { MentalityLevel, Scale3, Scale4, Scale5 } from '../types/fm26';

const PASSING_LABELS = ['极短', '短传', '标准', '直接', '长传'];
const TEMPO_LABELS = ['极慢', '偏慢', '标准', '偏快', '极快'];
const WIDTH_LABELS = ['极窄', '偏窄', '标准', '偏宽', '极宽'];
const ENGAGE_LABELS = ['低位收缩', '中位拦截', '高位逼抢'];
const DEFLINE_LABELS = ['低位', '标准', '高位', '极高'];
const PRESS_LABELS = ['更少', '标准', '更频繁', '极限压迫'];

interface SegmentedScaleProps<T extends number> {
  label: string;
  value: T;
  options: string[];
  onChange: (v: T) => void;
  accent?: 'emerald' | 'navy';
}

function SegmentedScale<T extends number>({
  label,
  value,
  options,
  onChange,
  accent = 'emerald',
}: SegmentedScaleProps<T>) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-semibold text-slate-700">{label}</span>
        <span className="font-semibold text-emerald-700">{options[value - 1]}</span>
      </div>
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((opt, idx) => {
          const v = (idx + 1) as T;
          const active = value === v;
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(v)}
              className={`py-1 px-1 rounded-lg text-[10.5px] font-semibold cursor-pointer transition-all truncate ${
                active
                  ? accent === 'navy'
                    ? 'bg-[#0f2557] text-white shadow-xs'
                    : 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const ToggleChip: React.FC<{
  label: string;
  active: boolean;
  onClick: () => void;
  tone?: 'emerald' | 'navy';
}> = ({ label, active, onClick, tone = 'emerald' }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-all text-left ${
      active
        ? tone === 'navy'
          ? 'bg-[#0f2557] border-[#0f2557] text-white'
          : 'bg-emerald-50 border-emerald-500 text-emerald-800'
        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
    }`}
  >
    {active ? '✓ ' : ''}
    {label}
  </button>
);

export const TacticsControlPanel: React.FC = () => {
  const tactic = useSimulatorStore((s) => s.tactic);
  const selectedSlotIndex = useSimulatorStore((s) => s.selectedSlotIndex);
  const setMentality = useSimulatorStore((s) => s.setMentality);
  const patchInPossession = useSimulatorStore((s) => s.patchInPossession);
  const patchTransition = useSimulatorStore((s) => s.patchTransition);
  const patchOutOfPossession = useSimulatorStore((s) => s.patchOutOfPossession);
  const setSelectedSlotIndex = useSimulatorStore((s) => s.setSelectedSlotIndex);
  const setEditingSlotIndex = useSimulatorStore((s) => s.setEditingSlotIndex);

  const [tab, setTab] = useState<'instructions' | 'roles'>('instructions');
  const mentalMeta = MENTALITY_META[tactic.mentality];
  const ip = tactic.instructions.inPossession;
  const tr = tactic.instructions.transition;
  const oop = tactic.instructions.outOfPossession;

  return (
    <aside className="studio-card rounded-2xl flex flex-col h-full min-h-0 overflow-hidden">
      {/* Panel Header Tabs */}
      <div className="p-2 border-b border-slate-200/80 shrink-0">
        <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            aria-pressed={tab === 'instructions'}
            onClick={() => setTab('instructions')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              tab === 'instructions'
                ? 'bg-white text-[#0f2557] shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
            心态与球队指令
          </button>
          <button
            type="button"
            aria-pressed={tab === 'roles'}
            onClick={() => setTab('roles')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              tab === 'roles'
                ? 'bg-white text-[#0f2557] shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            11人 IP/OOP 角色
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll p-3 space-y-4">
        {tab === 'instructions' ? (
          <>
            {/* FM26 Mentality Section */}
            <section className="space-y-2 pb-3 border-b border-slate-200/70">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-slate-900">球队心态 (Mentality)</h2>
                <span
                  className="text-[11px] font-bold px-2 py-0.5 rounded-md"
                  style={{ color: mentalMeta.color, backgroundColor: mentalMeta.bg }}
                >
                  {mentalMeta.label}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-1">
                {([1, 2, 3, 4, 5, 6, 7] as MentalityLevel[]).map((lvl) => {
                  const m = MENTALITY_META[lvl];
                  const active = tactic.mentality === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      title={`${m.label} (${m.en})`}
                      aria-label={`心态：${m.label}`}
                      aria-pressed={active}
                      onClick={() => setMentality(lvl)}
                      className={`h-7 rounded-lg text-[10px] font-display font-extrabold cursor-pointer transition-all border ${
                        active
                          ? 'scale-105 shadow-sm ring-2 ring-offset-1 ring-emerald-500'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                      style={{
                        backgroundColor: active ? m.color : m.bg,
                        color: active ? '#ffffff' : m.color,
                        borderColor: active ? m.color : 'transparent',
                      }}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">{mentalMeta.desc}</p>
            </section>

            {/* In Possession Instructions */}
            <section className="space-y-2.5 pb-3 border-b border-slate-200/70">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-emerald-800 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  有球阶段 · IP {tactic.ipFormationName.split(' ')[0]}
                </h2>
              </div>

              <SegmentedScale<Scale5>
                label="传球方式"
                value={ip.passingDirectness}
                options={PASSING_LABELS}
                onChange={(v) => patchInPossession({ passingDirectness: v })}
              />
              <SegmentedScale<Scale5>
                label="比赛节奏"
                value={ip.tempo}
                options={TEMPO_LABELS}
                onChange={(v) => patchInPossession({ tempo: v })}
              />
              <SegmentedScale<Scale5>
                label="进攻宽度"
                value={ip.width}
                options={WIDTH_LABELS}
                onChange={(v) => patchInPossession({ width: v })}
              />

              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <ToggleChip
                  label="后场短传出球"
                  active={ip.playOutOfDefence}
                  onClick={() => patchInPossession({ playOutOfDefence: !ip.playOutOfDefence })}
                />
                <ToggleChip
                  label="打入禁区"
                  active={ip.workBallIntoBox}
                  onClick={() => patchInPossession({ workBallIntoBox: !ip.workBallIntoBox })}
                />
                <ToggleChip
                  label="重点肋部渗透"
                  active={ip.focusThroughMiddle}
                  onClick={() => patchInPossession({ focusThroughMiddle: !ip.focusThroughMiddle })}
                />
                <ToggleChip
                  label="边中卫套上"
                  active={ip.overlapWings}
                  onClick={() => patchInPossession({ overlapWings: !ip.overlapWings })}
                />
                <ToggleChip
                  label="低平球传中"
                  active={ip.lowCrosses}
                  onClick={() => patchInPossession({ lowCrosses: !ip.lowCrosses })}
                />
                <ToggleChip
                  label="鼓励自由发挥"
                  active={ip.beMoreExpressive}
                  onClick={() => patchInPossession({ beMoreExpressive: !ip.beMoreExpressive })}
                />
              </div>
            </section>

            {/* In Transition Instructions */}
            <section className="space-y-2.5 pb-3 border-b border-slate-200/70">
              <h2 className="text-xs font-bold text-amber-800 inline-flex items-center gap-1.5">
                <ArrowRightLeft className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                攻防转换 (In Transition)
              </h2>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  aria-pressed={tr.onLoss === 'counter-press'}
                  onClick={() => patchTransition({ onLoss: 'counter-press' })}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold cursor-pointer border transition-all ${
                    tr.onLoss === 'counter-press'
                      ? 'bg-amber-500 border-amber-500 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  丢球：立即反抢
                </button>
                <button
                  type="button"
                  aria-pressed={tr.onLoss === 'regroup'}
                  onClick={() => patchTransition({ onLoss: 'regroup' })}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold cursor-pointer border transition-all ${
                    tr.onLoss === 'regroup'
                      ? 'bg-[#0f2557] border-[#0f2557] text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  丢球：重整阵型
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  aria-pressed={tr.onWin === 'counter'}
                  onClick={() => patchTransition({ onWin: 'counter' })}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold cursor-pointer border transition-all ${
                    tr.onWin === 'counter'
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  断球：快速反击
                </button>
                <button
                  type="button"
                  aria-pressed={tr.onWin === 'hold-shape'}
                  onClick={() => patchTransition({ onWin: 'hold-shape' })}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold cursor-pointer border transition-all ${
                    tr.onWin === 'hold-shape'
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  断球：保持控球
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { id: 'cb', label: '门将→中卫' },
                    { id: 'dm', label: '门将→后腰' },
                    { id: 'long-counter', label: '快发反击' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    aria-pressed={tr.gkDistribution === g.id}
                    onClick={() => patchTransition({ gkDistribution: g.id })}
                    className={`py-1 rounded-lg text-[10.5px] font-semibold cursor-pointer border ${
                      tr.gkDistribution === g.id
                        ? 'bg-slate-800 border-slate-800 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Out of Possession Instructions */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-[#0f2557] inline-flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#0f2557]" aria-hidden="true" />
                  无球阶段 · OOP {tactic.oopFormationName}
                </h2>
              </div>

              <SegmentedScale<Scale3>
                label="逼抢启动线"
                value={oop.lineOfEngagement}
                options={ENGAGE_LABELS}
                onChange={(v) => patchOutOfPossession({ lineOfEngagement: v })}
                accent="navy"
              />
              <SegmentedScale<Scale4>
                label="防线高度"
                value={oop.defensiveLine}
                options={DEFLINE_LABELS}
                onChange={(v) => patchOutOfPossession({ defensiveLine: v })}
                accent="navy"
              />
              <SegmentedScale<Scale4>
                label="压迫触发强度"
                value={oop.triggerPress}
                options={PRESS_LABELS}
                onChange={(v) => patchOutOfPossession({ triggerPress: v })}
                accent="navy"
              />

              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <ToggleChip
                  label="紧逼门将短传"
                  active={oop.preventShortGk}
                  onClick={() => patchOutOfPossession({ preventShortGk: !oop.preventShortGk })}
                  tone="navy"
                />
                <ToggleChip
                  label="引导向边路"
                  active={oop.trapOutside}
                  onClick={() => patchOutOfPossession({ trapOutside: !oop.trapOutside })}
                  tone="navy"
                />
                <ToggleChip
                  label="主动造越位上抢"
                  active={oop.stepUpMore}
                  onClick={() => patchOutOfPossession({ stepUpMore: !oop.stepUpMore })}
                  tone="navy"
                />
              </div>
            </section>
          </>
        ) : (
          /* 11-Slot Pure Role Roster (IP <-> OOP) */
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
              <span>点击任意位置自定义 FM26 双阶段角色</span>
              <span className="font-semibold text-[#0f2557]">纯角色无球员绑定</span>
            </div>

            <div className="space-y-1.5">
              {tactic.slots.map((slot, idx) => {
                const ipDef = getRoleDef(slot.ipRole, 'ip');
                const oopDef = getRoleDef(slot.oopRole, 'oop');
                const isSelected = selectedSlotIndex === idx;

                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => {
                      setSelectedSlotIndex(idx);
                      setEditingSlotIndex(idx);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-500 shadow-xs'
                        : 'bg-white border-slate-200/80 hover:border-[#0f2557]/40 hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {slot.slotLabel}
                      </div>
                      <div className="text-[10.5px] text-slate-500 truncate mt-0.5">
                        {ipDef?.nameZh ?? slot.ipRole} → {oopDef?.nameZh ?? slot.oopRole}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span
                        title={`有球角色：${ipDef?.nameZh ?? slot.ipRole}`}
                        className="font-display text-xs font-extrabold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300/70"
                      >
                        {slot.ipRole}
                      </span>
                      <span className="text-slate-300 text-[10px]">/</span>
                      <span
                        title={`无球角色：${oopDef?.nameZh ?? slot.oopRole}`}
                        className="font-display text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#0f2557] text-amber-300"
                      >
                        {slot.oopRole}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
