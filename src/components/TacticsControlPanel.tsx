import React, { useState } from 'react';
import { ChevronRight, Shield, Sliders, Sparkles, Users } from 'lucide-react';
import { getRoleDef, MENTALITY_META } from '../data/fm26Roles';
import { useSimulatorStore } from '../store/useSimulatorStore';
import type { MentalityLevel, Scale3, Scale4, Scale5 } from '../types/fm26';

const PASSING_LABELS = ['极短', '短传', '标准', '直接', '长传'];
const TEMPO_LABELS = ['极慢', '偏慢', '标准', '偏快', '极快'];
const WIDTH_LABELS = ['极窄', '偏窄', '标准', '偏宽', '极宽'];
const ENGAGE_LABELS = ['低位', '中位', '高位'];
const DEFLINE_LABELS = ['低位', '标准', '高位', '极高'];
const PRESS_LABELS = ['更少', '标准', '频繁', '极限'];

interface SegmentedScaleProps<T extends number> {
  label: string;
  value: T;
  options: string[];
  onChange: (v: T) => void;
  tone?: 'emerald' | 'blue';
}

function SegmentedScale<T extends number>({
  label,
  value,
  options,
  onChange,
  tone = 'emerald',
}: SegmentedScaleProps<T>) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-medium text-slate-500">{label}</span>
        <span className={tone === 'blue' ? 'font-bold text-blue-600' : 'font-bold text-emerald-700'}>
          {options[value - 1]}
        </span>
      </div>
      <div
        className="grid gap-1 bg-slate-100 p-0.5 rounded-lg"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((opt, idx) => {
          const v = (idx + 1) as T;
          const active = value === v;
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(v)}
              className={`py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-all truncate ${
                active
                  ? tone === 'blue'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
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
  tone?: 'emerald' | 'blue';
}> = ({ label, active, onClick, tone = 'emerald' }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-all text-left flex items-center justify-between gap-1 ${
      active
        ? tone === 'blue'
          ? 'bg-blue-50 border-blue-500/40 text-blue-800'
          : 'bg-emerald-50 border-emerald-500/45 text-emerald-800'
        : 'bg-slate-50/70 border-slate-200/80 text-slate-500 hover:text-slate-800 hover:bg-slate-100/70'
    }`}
  >
    <span className="truncate">{label}</span>
    <span
      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
        active ? (tone === 'blue' ? 'bg-blue-600' : 'bg-emerald-600') : 'bg-slate-300'
      }`}
    />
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
    <aside className="panel-surface border-r flex flex-col h-full min-h-0 overflow-hidden">
      {/* Crisp Apple-style Segmented Top Tabs */}
      <div className="px-3 py-2.5 border-b border-slate-200/80 shrink-0">
        <div className="grid grid-cols-2 gap-1 bg-slate-100 p-0.5 rounded-lg">
          <button
            type="button"
            aria-pressed={tab === 'instructions'}
            onClick={() => setTab('instructions')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-all ${
              tab === 'instructions'
                ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-900/5'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
            心态与指令
          </button>
          <button
            type="button"
            aria-pressed={tab === 'roles'}
            onClick={() => setTab('roles')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-all ${
              tab === 'roles'
                ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-900/5'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            11人角色
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-3.5 py-3.5 space-y-5">
        {tab === 'instructions' ? (
          <>
            {/* Mentality (Clean disciplined light 7-step selector) */}
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  球队心态 Mentality
                </h2>
                <span className="text-xs font-bold text-emerald-700">
                  {mentalMeta.label}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-1 bg-slate-100 p-1 rounded-lg">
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
                      aria-label={`心态：${m.label}`}
                      aria-pressed={active}
                      onClick={() => setMentality(lvl)}
                      className={`h-7 rounded-md font-display text-xs font-extrabold cursor-pointer transition-all ${
                        active
                          ? activeBg
                          : 'text-slate-500 hover:text-slate-900 hover:bg-white/70'
                      }`}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">{mentalMeta.desc}</p>
            </section>

            {/* In Possession */}
            <section className="space-y-3 pt-4 border-t border-slate-200/80">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                有球阶段 · IP {tactic.ipFormationName.split(' ')[0]}
              </h2>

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

              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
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

            {/* In Transition (Ultra-clean monochrome segmented controls — zero color noise!) */}
            <section className="space-y-2.5 pt-4 border-t border-slate-200/80">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                攻防转换 Transition
              </h2>

              <div className="grid grid-cols-2 gap-1 bg-slate-100 p-0.5 rounded-lg">
                <button
                  type="button"
                  aria-pressed={tr.onLoss === 'counter-press'}
                  onClick={() => patchTransition({ onLoss: 'counter-press' })}
                  className={`py-1.5 rounded-md text-[11px] font-semibold cursor-pointer transition-all ${
                    tr.onLoss === 'counter-press'
                      ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-900/5'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  丢球 · 立即反抢
                </button>
                <button
                  type="button"
                  aria-pressed={tr.onLoss === 'regroup'}
                  onClick={() => patchTransition({ onLoss: 'regroup' })}
                  className={`py-1.5 rounded-md text-[11px] font-semibold cursor-pointer transition-all ${
                    tr.onLoss === 'regroup'
                      ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-900/5'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  丢球 · 重整阵型
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1 bg-slate-100 p-0.5 rounded-lg">
                <button
                  type="button"
                  aria-pressed={tr.onWin === 'counter'}
                  onClick={() => patchTransition({ onWin: 'counter' })}
                  className={`py-1.5 rounded-md text-[11px] font-semibold cursor-pointer transition-all ${
                    tr.onWin === 'counter'
                      ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-900/5'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  断球 · 快速反击
                </button>
                <button
                  type="button"
                  aria-pressed={tr.onWin === 'hold-shape'}
                  onClick={() => patchTransition({ onWin: 'hold-shape' })}
                  className={`py-1.5 rounded-md text-[11px] font-semibold cursor-pointer transition-all ${
                    tr.onWin === 'hold-shape'
                      ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-900/5'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  断球 · 保持控球
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1 bg-slate-100 p-0.5 rounded-lg">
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
                    className={`py-1 rounded-md text-[10.5px] font-semibold cursor-pointer transition-all ${
                      tr.gkDistribution === g.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Out of Possession */}
            <section className="space-y-3 pt-4 border-t border-slate-200/80">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-blue-700 inline-flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                无球阶段 · OOP {tactic.oopFormationName}
              </h2>

              <SegmentedScale<Scale3>
                label="逼抢启动线"
                value={oop.lineOfEngagement}
                options={ENGAGE_LABELS}
                onChange={(v) => patchOutOfPossession({ lineOfEngagement: v })}
                tone="blue"
              />
              <SegmentedScale<Scale4>
                label="防线高度"
                value={oop.defensiveLine}
                options={DEFLINE_LABELS}
                onChange={(v) => patchOutOfPossession({ defensiveLine: v })}
                tone="blue"
              />
              <SegmentedScale<Scale4>
                label="压迫触发强度"
                value={oop.triggerPress}
                options={PRESS_LABELS}
                onChange={(v) => patchOutOfPossession({ triggerPress: v })}
                tone="blue"
              />

              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <ToggleChip
                  label="紧逼门将短传"
                  active={oop.preventShortGk}
                  onClick={() => patchOutOfPossession({ preventShortGk: !oop.preventShortGk })}
                  tone="blue"
                />
                <ToggleChip
                  label="引导向边路"
                  active={oop.trapOutside}
                  onClick={() => patchOutOfPossession({ trapOutside: !oop.trapOutside })}
                  tone="blue"
                />
                <ToggleChip
                  label="主动造越位"
                  active={oop.stepUpMore}
                  onClick={() => patchOutOfPossession({ stepUpMore: !oop.stepUpMore })}
                  tone="blue"
                />
              </div>
            </section>
          </>
        ) : (
          /* 11-Slot Pure FM26 IP / OOP Role Table */
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>点击任意位置自定义角色</span>
              <span>绿=有球 · 蓝=无球</span>
            </div>

            <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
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
                    className={`w-full flex items-center justify-between gap-2 py-2.5 px-2 text-left cursor-pointer transition-colors rounded-lg ${
                      isSelected ? 'bg-emerald-50' : 'hover:bg-slate-50'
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
                      <span className="font-display text-xs font-extrabold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {slot.ipRole}
                      </span>
                      <span className="font-display text-xs font-extrabold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                        {slot.oopRole}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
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
