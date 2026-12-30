import React, { useEffect, useRef, useState } from 'react';
import { Lock, Shield, Sliders, Sparkles, X } from 'lucide-react';
import {
  getRoleDef,
  getRolesForGroup,
  IP_PI_CATALOG,
  IP_ROLES,
  OOP_PI_CATALOG,
  OOP_ROLES,
  POSITION_GROUP_META,
} from '../data/fm26Roles';
import { useSimulatorStore } from '../store/useSimulatorStore';
import type { SlotPositionGroup } from '../types/fm26';

const ALL_GROUPS: SlotPositionGroup[] = [
  'GK',
  'FB',
  'WB',
  'DC',
  'DM',
  'MC',
  'MLR',
  'AMLR',
  'AMC',
  'ST',
];

export const RoleEditDialog: React.FC = () => {
  const editingSlotIndex = useSimulatorStore((s) => s.editingSlotIndex);
  const tactic = useSimulatorStore((s) => s.tactic);
  const setEditingSlotIndex = useSimulatorStore((s) => s.setEditingSlotIndex);
  const updateSlotRole = useSimulatorStore((s) => s.updateSlotRole);
  const updateSlotPI = useSimulatorStore((s) => s.updateSlotPI);
  const notify = useSimulatorStore((s) => s.notify);

  const slot = editingSlotIndex !== null ? tactic.slots[editingSlotIndex] ?? null : null;
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [phaseTab, setPhaseTab] = useState<'ip' | 'oop'>('ip');
  const [filterGroup, setFilterGroup] = useState<SlotPositionGroup | 'ALL'>('DC');

  useEffect(() => {
    if (slot) {
      setPhaseTab('ip');
      setFilterGroup(slot.ipPosGroup);
    }
  }, [slot?.id]);

  useEffect(() => {
    if (!slot) return;
    setFilterGroup(phaseTab === 'ip' ? slot.ipPosGroup : slot.oopPosGroup);
  }, [phaseTab, slot]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (slot && !dialog.open) dialog.showModal();
    else if (!slot && dialog.open) dialog.close();
  }, [slot]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onClose = () => {
      dialog.returnValue = '';
      setEditingSlotIndex(null);
    };
    dialog.addEventListener('close', onClose);

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!('closedBy' in HTMLDialogElement.prototype) && pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };
    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);

    return () => {
      dialog.removeEventListener('close', onClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [setEditingSlotIndex]);

  const roleList =
    filterGroup === 'ALL'
      ? phaseTab === 'ip'
        ? IP_ROLES
        : OOP_ROLES
      : getRolesForGroup(filterGroup, phaseTab);

  const activeRoleCode = slot ? (phaseTab === 'ip' ? slot.ipRole : slot.oopRole) : '';
  const activeRoleDef = slot ? getRoleDef(activeRoleCode, phaseTab) : undefined;
  const activeCustomPIs = slot
    ? (phaseTab === 'ip' ? slot.ipCustomPIs : slot.oopCustomPIs) ?? {}
    : {};
  const piCatalog = phaseTab === 'ip' ? IP_PI_CATALOG : OOP_PI_CATALOG;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="role-dialog-title"
      className="fm-dialog fm-dialog-wide"
    >
      {slot && (
        <div className="p-5 flex flex-col max-h-[88vh] overflow-hidden space-y-3.5">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#ccc7bc] shrink-0">
            <div>
              <h1 id="role-dialog-title" className="text-base font-extrabold text-[#14243e]">
                FM26 双阶段角色与个人指令 · {slot.slotLabel}
              </h1>
              <p className="text-[11px] text-[#4e5d73] mt-0.5">
                持球位 <strong className="text-[#047857]">{slot.ipPosLabel} ({slot.ipRole})</strong>
                {' ↔ '}
                无球位 <strong className="text-[#1d4ed8]">{slot.oopPosLabel} ({slot.oopRole})</strong>
                {' · '}共收录 FM26 全量 40 持球 + 39 无球角色
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingSlotIndex(null)}
              aria-label="关闭角色配置弹窗"
              className="p-1.5 rounded-lg text-[#526074] hover:text-[#14243e] hover:bg-[#e2dfd7] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Phase Switcher: IP (40 roles) vs OOP (39 roles) */}
          <div className="grid grid-cols-2 gap-1.5 bg-[#e2dfd7] p-1 rounded-xl shrink-0">
            <button
              type="button"
              aria-pressed={phaseTab === 'ip'}
              onClick={() => setPhaseTab('ip')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
                phaseTab === 'ip'
                  ? 'bg-[#047857] text-white shadow-xs'
                  : 'text-[#4e5d73] hover:text-[#14243e]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>持球角色 In Possession ({slot.ipRole})</span>
            </button>
            <button
              type="button"
              aria-pressed={phaseTab === 'oop'}
              onClick={() => setPhaseTab('oop')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
                phaseTab === 'oop'
                  ? 'bg-[#1d4ed8] text-white shadow-xs'
                  : 'text-[#4e5d73] hover:text-[#14243e]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              <span>无球角色 Out of Possession ({slot.oopRole})</span>
            </button>
          </div>

          {/* Position Group Filter Strip (Defaults to slot's position, lets user browse ALL 79 roles!) */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setFilterGroup(phaseTab === 'ip' ? slot.ipPosGroup : slot.oopPosGroup)}
              className={`px-2 py-1 rounded-md text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                filterGroup === (phaseTab === 'ip' ? slot.ipPosGroup : slot.oopPosGroup)
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              本位推荐 ({POSITION_GROUP_META[phaseTab === 'ip' ? slot.ipPosGroup : slot.oopPosGroup].short})
            </button>
            <button
              type="button"
              onClick={() => setFilterGroup('ALL')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                filterGroup === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              全部 ({phaseTab === 'ip' ? IP_ROLES.length : OOP_ROLES.length})
            </button>
            {ALL_GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setFilterGroup(g)}
                className={`px-2 py-1 rounded-md text-[10.5px] font-semibold whitespace-nowrap cursor-pointer ${
                  filterGroup === g
                    ? phaseTab === 'ip'
                      ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-400'
                      : 'bg-blue-100 text-blue-800 ring-1 ring-blue-400'
                    : 'bg-[#e4e0d7] text-[#4e5d73] hover:bg-[#d7d2c6]'
                }`}
              >
                {POSITION_GROUP_META[g].short}
              </button>
            ))}
          </div>

          {/* Scrollable Content: Role Cards + Player Instructions */}
          <div className="flex-1 min-h-0 overflow-y-auto panel-scroll space-y-4 pr-1">
            {/* Role Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {roleList.map((r) => {
                const active = activeRoleCode === r.code;
                return (
                  <button
                    key={`${phaseTab}-${r.code}`}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      updateSlotRole(slot.slotIndex, phaseTab, r.code);
                      notify(
                        `${slot.slotLabel} ${phaseTab === 'ip' ? '持球' : '无球'}角色 → ${r.code} (${r.nameZh})`
                      );
                    }}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all space-y-1.5 ${
                      active
                        ? phaseTab === 'ip'
                          ? 'bg-[#eaf7f0] border-[#059669] ring-1 ring-[#059669]/25'
                          : 'bg-[#eaf2fe] border-[#1d4ed8] ring-1 ring-[#1d4ed8]/25'
                        : 'bg-[#f7f5f0] border-[#cfc9be] hover:bg-[#efece4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`font-display text-xs font-extrabold px-1.5 py-0.5 rounded text-white shrink-0 ${
                            phaseTab === 'ip' ? 'bg-emerald-600' : 'bg-blue-600'
                          }`}
                        >
                          {r.code}
                        </span>
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {r.nameZh}
                        </span>
                      </div>
                      {r.conditionNote && (
                        <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold shrink-0">
                          {r.conditionNote}
                        </span>
                      )}
                    </div>

                    <div className="text-[10px] text-slate-400 font-medium">{r.nameEn}</div>

                    {/* Trait Tags & Locked PI Badges */}
                    {(r.traits.length > 0 || r.lockedPIs.length > 0 || (r.presetPIs?.length ?? 0) > 0) && (
                      <div className="flex flex-wrap gap-1">
                        {r.traits.map((t) => (
                          <span
                            key={t}
                            className="text-[9.5px] px-1.5 py-0.5 rounded bg-[#eae6dd] border border-[#cfc9be] text-[#35455c] font-semibold"
                          >
                            {t}
                          </span>
                        ))}
                        {r.lockedPIs.map((pi) => (
                          <span
                            key={`${r.code}-${pi.key}`}
                            className="inline-flex items-center gap-0.5 text-[9.5px] px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 font-bold"
                          >
                            <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                            {pi.value === '是'
                              ? pi.label
                              : pi.value === '否'
                                ? `不${pi.label}`
                                : pi.value}
                          </span>
                        ))}
                        {r.presetPIs?.map((pi) => (
                          <span
                            key={`${r.code}-pre-${pi.key}`}
                            className="text-[9.5px] px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 font-semibold"
                          >
                            预设: {pi.value}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-[11px] text-slate-600 leading-snug">{r.summary}</p>
                  </button>
                );
              })}
            </div>

            {/* Individual Player Instructions (Shows Role-Locked PIs + Editable Custom PIs!) */}
            {activeRoleDef && (
              <div className="p-3.5 rounded-xl bg-[#e7e3da] border border-[#ccc7bc] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#14243e]">
                    <Sliders className="w-3.5 h-3.5 text-[#526074]" aria-hidden="true" />
                    <span>
                      当前角色个人指令 · {activeRoleDef.code} ({activeRoleDef.nameZh})
                    </span>
                  </div>
                  <span className="text-[10.5px] text-[#4e5d73]">
                    关键属性：{activeRoleDef.keyAttrs.slice(0, 5).join(' / ')}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {piCatalog.map((item) => {
                    const locked = activeRoleDef.lockedPIs.find((p) => p.key === item.key);
                    const preset = activeRoleDef.presetPIs?.find((p) => p.key === item.key);
                    const currentVal =
                      locked?.value ?? activeCustomPIs[item.key] ?? preset?.value ?? '标准';

                    return (
                      <div
                        key={item.key}
                        className={`p-2 rounded-lg border ${
                          locked
                            ? 'bg-[#f6efe0] border-[#dfd0ae]'
                            : 'bg-[#f7f5f0] border-[#cfc9be]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10.5px] mb-1">
                          <span className="font-bold text-slate-700">{item.label}</span>
                          {locked ? (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-800">
                              <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                              角色锁定：{locked.value}
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold text-slate-500">
                              {currentVal}
                            </span>
                          )}
                        </div>
                        {!locked && (
                          <div className="flex flex-wrap gap-1">
                            {item.options.map((opt) => {
                              const active = currentVal === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() =>
                                    updateSlotPI(slot.slotIndex, phaseTab, item.key, opt)
                                  }
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold cursor-pointer transition-all ${
                                    active
                                      ? phaseTab === 'ip'
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-blue-600 text-white'
                                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end pt-2 border-t border-slate-200 shrink-0">
            <button
              type="button"
              autoFocus
              onClick={() => setEditingSlotIndex(null)}
              className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              完成设置
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
};
