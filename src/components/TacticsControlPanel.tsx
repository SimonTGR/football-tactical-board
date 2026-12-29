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
        <span className="font-medium text-zinc-400">{label}</span>
        <span className={tone === 'blue' ? 'font-semibold text-blue-400' : 'font-semibold text-emerald-400'}>
          {options[value - 1]}
        </span>
      </div>
      <div
        className="grid gap-1 bg-black/30 p-0.5 rounded-lg border border-white/[0.05]"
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
                    ? 'bg-blue-500 text-white shadow-xs'
                    : 'bg-emerald-500 text-zinc-950 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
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
    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border cursor-pointer transition-all text-left flex items-center justify-between gap-1 ${
      active
        ? tone === 'blue'
          ? 'bg-blue-500/15 border-blue-400/40 text-blue-200'
          : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
        : 'bg-white/[0.02] border-white/[0.07] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.05]'
    }`}
  >
    <span className="truncate">{label}</span>
    <span
      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
        active ? (tone === 'blue' ? 'bg-blue-400' : 'bg-emerald-400') : 'bg-zinc-700'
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
      {/* Clean Top Tabs */}
      <div className="px-3 py-2.5 border-b border-white/[0.07] shrink-0">
        <div className="grid grid-cols-2 gap-1 bg-black/35 p-0.5 rounded-lg border border-white/[0.06]">
          <button
            type="button"
            aria-pressed={tab === 'instructions'}
            onClick={() => setTab('instructions')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-all ${
              tab === 'instructions'
                ? 'bg-zinc-100 text-zinc-950'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
            心态与指令
          </button>
          <button
            type="button"
            aria-pressed={tab === 'roles'}
            onClick={() => setTab('roles')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-all ${
              tab === 'roles'
                ? 'bg-zinc-100 text-zinc-950'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            11人角色
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-3.5 py-3 space-y-5">
        {tab === 'instructions' ? (
          <>
            {/* Mentality (Sleek restrained dark 7-step bar) */}
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  球队心态 Mentality
                </h2>
                <span className="text-xs font-bold text-emerald-400">
                  {mentalMeta.label}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-1 bg-black/30 p-1 rounded-lg border border-white/[0.06]">
                {([1, 2, 3, 4, 5, 6, 7] as MentalityLevel[]).map((lvl) => {
                  const m = MENTALITY_META[lvl];
                  const active = tactic.mentality === lvl;
                  const activeBg =
                    lvl <= 3
                      ? 'bg-blue-500 text-white'
                      : lvl <= 5
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'bg-amber-400 text-zinc-950';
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
                          : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.05]'
                      }`}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-zinc-500 leading-relaxed">{mentalMeta.desc}</p>
            </section>

            {/* In Possession */}
            <section className="space-y-3 pt-4 border-t border-white/[0.07]">
              <div className="flex items-center justify-between">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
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

            {/* In Transition (Restrained dark zinc segmented switches — zero color clash!) */}
            <section className="space-y-2.5 pt-4 border-t border-white/[0.07]">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                攻防转换 Transition
              </h2>

              <div className="grid grid-cols-2 gap-1 bg-black/30 p-0.5 rounded-lg border border-white/[0.06]">
                <button
                  type="button"
                  aria-pressed={tr.onLoss === 'counter-press'}
                  onClick={() => patchTransition({ onLoss: 'counter-press' })}
                  className={`py-1.5 rounded-md text-[11px] font-semibold cursor-pointer transition-all ${
                    tr.onLoss === 'counter-press'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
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
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  丢球 · 重整阵型
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1 bg-black/30 p-0.5 rounded-lg border border-white/[0.06]">
                <button
                  type="button"
                  aria-pressed={tr.onWin === 'counter'}
                  onClick={() => patchTransition({ onWin: 'counter' })}
                  className={`py-1.5 rounded-md text-[11px] font-semibold cursor-pointer transition-all ${
                    tr.onWin === 'counter'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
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
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  断球 · 保持控球
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1 bg-black/30 p-0.5 rounded-lg border border-white/[0.06]">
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
                        ? 'bg-white/15 text-white'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Out of Possession */}
            <section className="space-y-3 pt-4 border-t border-white/[0.07]">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-blue-400 inline-flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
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
            <div className="flex items-center justify-between text-[11px] text-zinc-500">
              <span>点击任意位置自定义角色</span>
              <span>绿=有球 · 蓝=无球</span>
            </div>

            <div className="divide-y divide-white/[0.06] border-t border-b border-white/[0.06]">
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
                    className={`w-full flex items-center justify-between gap-2 py-2.5 px-2 text-left cursor-pointer transition-colors ${
                      isSelected ? 'bg-emerald-500/10' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-zinc-100 truncate">
                        {slot.slotLabel}
                      </div>
                      <div className="text-[10.5px] text-zinc-500 truncate mt-0.5">
                        {ipDef?.nameZh ?? slot.ipRole} → {oopDef?.nameZh ?? slot.oopRole}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className="font-display text-xs font-extrabold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {slot.ipRole}
                      </span>
                      <span className="font-display text-xs font-extrabold px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">
                        {slot.oopRole}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-zinc-600" aria-hidden="true" />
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
