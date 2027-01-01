import React, { useEffect, useRef, useState } from 'react';
import { Check, Lock, Sliders, X } from 'lucide-react';
import { DefenseLineIcon, FootballIcon } from './TacticPhaseIcons';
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
  const editingPhase = useSimulatorStore((s) => s.editingPhase);
  const tactic = useSimulatorStore((s) => s.tactic);
  const setEditingSlotIndex = useSimulatorStore((s) => s.setEditingSlotIndex);
  const setEditingPhase = useSimulatorStore((s) => s.setEditingPhase);
  const updateSlotRole = useSimulatorStore((s) => s.updateSlotRole);
  const updateSlotPI = useSimulatorStore((s) => s.updateSlotPI);
  const notify = useSimulatorStore((s) => s.notify);

  const slot = editingSlotIndex !== null ? tactic.slots[editingSlotIndex] ?? null : null;
  const dialogRef = useRef<HTMLDialogElement>(null);

  const phaseTab = editingPhase;
  const setPhaseTab = setEditingPhase;
  const [filterGroup, setFilterGroup] = useState<SlotPositionGroup | 'ALL'>('DC');
  const activePosGroup = slot ? (phaseTab === 'ip' ? slot.ipPosGroup : slot.oopPosGroup) : null;

  useEffect(() => {
    if (activePosGroup) {
      setFilterGroup(activePosGroup);
    }
  }, [activePosGroup, slot?.id]);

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
        <div className="p-5 sm:p-6 flex flex-col max-h-[88vh] overflow-hidden space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#d5cfc2] shrink-0">
            <div>
              <h1 id="role-dialog-title" className="text-[17px] font-bold text-[#1c252c] tracking-tight">
                FM26 双阶段角色与个人指令 · {slot.slotLabel}
              </h1>
              <p className="text-xs text-[#586472] mt-1 flex flex-wrap items-center gap-1.5">
                <span>持球位</span>
                <span className="font-semibold text-[#047857] bg-[#dff3ea] px-1.5 py-0.5 rounded-md">
                  {slot.ipPosLabel} · {slot.ipRole}
                </span>
                <span className="text-[#8a95a3]">↔</span>
                <span>无球位</span>
                <span className="font-semibold text-[#1d4ed8] bg-[#e5eefc] px-1.5 py-0.5 rounded-md">
                  {slot.oopPosLabel} · {slot.oopRole}
                </span>
                <span className="text-[#8a95a3]">·</span>
                <span>收录 FM26 全量 40 持球 + 39 无球角色</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingSlotIndex(null)}
              aria-label="关闭角色配置弹窗"
              className="p-2 rounded-xl text-[#586472] hover:text-[#1c252c] hover:bg-[#e5e0d5] cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Phase Switcher: IP (40 roles) vs OOP (39 roles) */}
          <div className="grid grid-cols-2 gap-1.5 bg-[#e5e0d5] p-1 rounded-xl shrink-0 border border-[#d6d0c4]">
            <button
              type="button"
              aria-pressed={phaseTab === 'ip'}
              onClick={() => setPhaseTab('ip')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-[13px] font-bold cursor-pointer transition-all ${
                phaseTab === 'ip'
                  ? 'bg-[#047857] text-white shadow-xs'
                  : 'text-[#4e5b69] hover:text-[#1c252c]'
              }`}
            >
              <FootballIcon className="w-4 h-4" />
              <span>持球角色 In Possession ({slot.ipRole})</span>
            </button>
            <button
              type="button"
              aria-pressed={phaseTab === 'oop'}
              onClick={() => setPhaseTab('oop')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-[13px] font-bold cursor-pointer transition-all ${
                phaseTab === 'oop'
                  ? 'bg-[#1d4ed8] text-white shadow-xs'
                  : 'text-[#4e5b69] hover:text-[#1c252c]'
              }`}
            >
              <DefenseLineIcon className="w-4 h-4" />
              <span>无球角色 Out of Possession ({slot.oopRole})</span>
            </button>
          </div>

          {/* Position Group Filter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setFilterGroup(phaseTab === 'ip' ? slot.ipPosGroup : slot.oopPosGroup)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                filterGroup === (phaseTab === 'ip' ? slot.ipPosGroup : slot.oopPosGroup)
                  ? 'bg-[#1c252c] text-white shadow-xs'
                  : 'bg-[#e6e1d7] text-[#4e5b69] hover:bg-[#dbd5c8]'
              }`}
            >
              本位推荐 ({POSITION_GROUP_META[phaseTab === 'ip' ? slot.ipPosGroup : slot.oopPosGroup].short})
            </button>
            <button
              type="button"
              onClick={() => setFilterGroup('ALL')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                filterGroup === 'ALL'
                  ? 'bg-[#1c252c] text-white shadow-xs'
                  : 'bg-[#e6e1d7] text-[#4e5b69] hover:bg-[#dbd5c8]'
              }`}
            >
              全部 ({phaseTab === 'ip' ? IP_ROLES.length : OOP_ROLES.length})
            </button>
            {ALL_GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setFilterGroup(g)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  filterGroup === g
                    ? phaseTab === 'ip'
                      ? 'bg-[#dff3ea] text-[#046c4e] ring-1 ring-[#059669]/45 font-semibold'
                      : 'bg-[#e5eefc] text-[#1d4ed8] ring-1 ring-[#2563eb]/45 font-semibold'
                    : 'bg-[#ebe7de] text-[#586472] hover:bg-[#e1dcd1] hover:text-[#1c252c]'
                }`}
              >
                {POSITION_GROUP_META[g].short}
              </button>
            ))}
          </div>

          {/* Scrollable Content: Role Cards + Tactile Segmented Personal Instructions */}
          <div className="flex-1 min-h-0 overflow-y-auto panel-scroll space-y-4 pr-1">
            {/* Role Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all space-y-2 ${
                      active
                        ? phaseTab === 'ip'
                          ? 'bg-[#eff9f4] border-[#059669] border-l-4 border-l-[#047857] shadow-xs'
                          : 'bg-[#eff5fe] border-[#2563eb] border-l-4 border-l-[#1d4ed8] shadow-xs'
                        : 'bg-[#fbf9f5] border-[#d6d0c4] hover:bg-[#f4f0e8] hover:border-[#b9b2a4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`font-display text-xs font-extrabold px-2 py-0.5 rounded-md text-white shrink-0 ${
                            phaseTab === 'ip' ? 'bg-[#047857]' : 'bg-[#1d4ed8]'
                          }`}
                        >
                          {r.code}
                        </span>
                        <span className="text-[13.5px] font-bold text-[#1c252c] truncate">
                          {r.nameZh}
                        </span>
                      </div>
                      {active ? (
                        <span
                          className={`inline-flex items-center gap-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                            phaseTab === 'ip'
                              ? 'bg-[#d1fae5] text-[#065f46]'
                              : 'bg-[#dbeafe] text-[#1e40af]'
                          }`}
                        >
                          <Check className="w-3 h-3" aria-hidden="true" />
                          当前
                        </span>
                      ) : r.conditionNote ? (
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#fef3c7] text-[#92400e] font-medium shrink-0">
                          {r.conditionNote}
                        </span>
                      ) : null}
                    </div>

                    <div className="text-xs text-[#6b7785] font-medium -mt-1">{r.nameEn}</div>

                    {/* Crisp 11.5px Trait Tags & Locked PI Badges */}
                    {(r.traits.length > 0 || r.lockedPIs.length > 0 || (r.presetPIs?.length ?? 0) > 0) && (
                      <div className="flex flex-wrap gap-1.5">
                        {r.traits.map((t) => (
                          <span
                            key={t}
                            className="text-[11.5px] px-2 py-0.5 rounded-md bg-[#ece8df] border border-[#dad4c7] text-[#3c4856] font-medium"
                          >
                            {t}
                          </span>
                        ))}
                        {r.lockedPIs.map((pi) => (
                          <span
                            key={`${r.code}-${pi.key}`}
                            className="inline-flex items-center gap-1 text-[11.5px] px-2 py-0.5 rounded-md bg-[#fdf3dd] border border-[#ebd39f] text-[#8a4b08] font-semibold"
                          >
                            <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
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
                            className="text-[11.5px] px-2 py-0.5 rounded-md bg-[#e5e0d5] text-[#3c4856] font-medium"
                          >
                            预设: {pi.value}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-xs text-[#4b5867] leading-relaxed">{r.summary}</p>
                  </button>
                );
              })}
            </div>

            {/* Redesigned Crisp Segmented Personal Instructions Section */}
            {activeRoleDef && (
              <div className="p-4 rounded-2xl bg-[#eae6dd] border border-[#d4cec1] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#dad4c7]">
                  <div className="flex flex-wrap items-center gap-2 text-[13px] font-bold text-[#1c252c]">
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                        phaseTab === 'ip'
                          ? 'bg-[#dff3ea] text-[#047857]'
                          : 'bg-[#e5eefc] text-[#1d4ed8]'
                      }`}
                    >
                      <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span>
                      个人指令 · {activeRoleDef.code}（{activeRoleDef.nameZh}）
                    </span>
                    <div className="flex items-center gap-1.5 text-[10.5px] font-semibold">
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#f5e3ba] text-[#8a4b08]">
                        <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                        角色锁定
                      </span>
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#dad6ce] text-[#4b5563]">
                        <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                        不可改动
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-xs text-[#586472] mr-1">关键属性</span>
                    {activeRoleDef.keyAttrs.slice(0, 5).map((attr) => (
                      <span
                        key={attr}
                        className="text-[11.5px] font-medium px-2 py-0.5 rounded-md bg-[#f7f5f0] border border-[#d6d0c4] text-[#334155]"
                      >
                        {attr}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {piCatalog.map((item) => {
                    const locked = activeRoleDef.lockedPIs.find((p) => p.key === item.key);
                    const disabled = !locked && (activeRoleDef.disabledPIs?.includes(item.key) ?? false);
                    const preset = activeRoleDef.presetPIs?.find((p) => p.key === item.key);
                    const defaultOpt = item.options[0];
                    const currentVal =
                      locked?.value ??
                      (disabled ? defaultOpt : activeCustomPIs[item.key] ?? preset?.value ?? defaultOpt);
                    const isPresetActive =
                      !locked && !disabled && Boolean(preset) && currentVal === preset?.value && !activeCustomPIs[item.key];
                    const isCustomized = !locked && !disabled && !isPresetActive && currentVal !== defaultOpt;

                    return (
                      <div
                        key={item.key}
                        className={`p-3 rounded-xl border transition-colors space-y-2 ${
                          locked
                            ? 'bg-[#fbf4e4] border-[#e7cf9e]'
                            : disabled
                              ? 'bg-[#e4e1da] border-[#c8c3b8]'
                              : isCustomized || isPresetActive
                                ? phaseTab === 'ip'
                                  ? 'bg-[#f2faf6] border-[#9fd4bc]'
                                  : 'bg-[#f2f7fe] border-[#a5c5f2]'
                                : 'bg-[#fbf9f5] border-[#d7d1c5]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[13px] font-bold ${
                              disabled ? 'text-[#4b5563]' : 'text-[#1c252c]'
                            }`}
                          >
                            {item.label}
                          </span>
                          {locked ? (
                            <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold px-2 py-0.5 rounded-full bg-[#f5e3ba] text-[#8a4b08]">
                              <Lock className="w-3 h-3" aria-hidden="true" />
                              角色锁定
                            </span>
                          ) : disabled ? (
                            <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold px-2 py-0.5 rounded-full bg-[#d6d2c9] text-[#4b5563]">
                              <Lock className="w-3 h-3" aria-hidden="true" />
                              不可改动
                            </span>
                          ) : isPresetActive ? (
                            <span
                              className={`text-[11.5px] font-semibold px-2 py-0.5 rounded-full ${
                                phaseTab === 'ip'
                                  ? 'bg-[#e2f4eb] text-[#046c4e]'
                                  : 'bg-[#e5eefc] text-[#1e40af]'
                              }`}
                            >
                              预设可调
                            </span>
                          ) : isCustomized ? (
                            <span
                              className={`text-[11.5px] font-semibold px-2 py-0.5 rounded-full ${
                                phaseTab === 'ip'
                                  ? 'bg-[#d1fae5] text-[#065f46]'
                                  : 'bg-[#dbeafe] text-[#1e40af]'
                              }`}
                            >
                              已定制
                            </span>
                          ) : (
                            <span className="text-[11.5px] font-medium text-[#7b8794]">默认</span>
                          )}
                        </div>

                        {locked ? (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f3e1b7] border border-[#e3c685] text-xs font-semibold text-[#753e06]">
                            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{locked.value}</span>
                          </div>
                        ) : disabled ? (
                          <div
                            title="FM26 该位置/角色下默认锁定，不可调整"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#d9d5cc] border border-[#c3beb2] text-xs font-semibold text-[#4b5563]"
                          >
                            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{defaultOpt}</span>
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#ece7dd] border border-[#ded8cb]">
                            {item.options.map((opt) => {
                              const active = currentVal === opt;
                              const isDefaultSelected = active && opt === defaultOpt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() =>
                                    updateSlotPI(slot.slotIndex, phaseTab, item.key, opt)
                                  }
                                  className={`px-2.5 py-1 rounded-md text-xs cursor-pointer transition-all ${
                                    isDefaultSelected
                                      ? 'bg-[#fbf9f5] text-[#1c252c] font-semibold shadow-2xs ring-1 ring-[#1c252c]/10'
                                      : active
                                        ? phaseTab === 'ip'
                                          ? 'bg-[#047857] text-white font-semibold shadow-2xs'
                                          : 'bg-[#1d4ed8] text-white font-semibold shadow-2xs'
                                        : 'text-[#526070] hover:text-[#1c252c] hover:bg-[#f5f2ea] font-medium'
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
                {phaseTab === 'oop' && activeRoleDef.lockedPIs.some((p) => p.key === 'defendChannels') && (
                  <p className="text-[11.5px] font-semibold text-[#1e40af] bg-[#e5eefc] border border-[#bfd3f0] rounded-lg px-3 py-1.5">
                    内置机制：该角色在引擎中自动执行「保护两翼与肋部（Defend Channels）」，无额外菜单锁定项。
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-[#d5cfc2] shrink-0">
            <span className="text-xs text-[#64707d]">
              修改后将实时同步至 2D 动态跑位与阵型演练
            </span>
            <button
              type="button"
              autoFocus
              onClick={() => setEditingSlotIndex(null)}
              className="px-5 py-2 rounded-xl bg-[#1c252c] hover:bg-[#2c3842] text-white text-[13px] font-semibold shadow-xs cursor-pointer transition-colors"
            >
              完成设置
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
};
