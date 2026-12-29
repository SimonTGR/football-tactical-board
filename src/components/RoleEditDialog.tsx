import React, { useEffect, useRef } from 'react';
import { Shield, Sparkles, X } from 'lucide-react';
import { getRolesForGroup } from '../data/fm26Roles';
import { useSimulatorStore } from '../store/useSimulatorStore';

export const RoleEditDialog: React.FC = () => {
  const editingSlotIndex = useSimulatorStore((s) => s.editingSlotIndex);
  const tactic = useSimulatorStore((s) => s.tactic);
  const setEditingSlotIndex = useSimulatorStore((s) => s.setEditingSlotIndex);
  const updateSlotRole = useSimulatorStore((s) => s.updateSlotRole);
  const notify = useSimulatorStore((s) => s.notify);

  const slot = editingSlotIndex !== null ? tactic.slots[editingSlotIndex] ?? null : null;
  const dialogRef = useRef<HTMLDialogElement>(null);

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

  const ipOptions = slot ? getRolesForGroup(slot.group, 'ip') : [];
  const oopOptions = slot ? getRolesForGroup(slot.group, 'oop') : [];

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="role-dialog-title"
      className="fm-dialog"
    >
      {slot && (
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div>
              <h1 id="role-dialog-title" className="text-base font-bold text-slate-900">
                FM26 双阶段角色 · {slot.slotLabel}
              </h1>
              <p className="text-[11px] text-slate-500 mt-0.5">
                有球站位 {slot.ipPosLabel} ↔ 无球落位 {slot.oopPosLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingSlotIndex(null)}
              aria-label="关闭角色配置弹窗"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* In Possession Role Selection */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              <span>有球角色 (In Possession)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-44 overflow-y-auto panel-scroll pr-1">
              {ipOptions.map((r) => {
                const active = slot.ipRole === r.code;
                return (
                  <button
                    key={`ip-${r.code}`}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      updateSlotRole(slot.slotIndex, 'ip', r.code);
                      notify(`${slot.slotLabel} 有球角色 → ${r.code} (${r.nameZh})`);
                    }}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                      active
                        ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500/30'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/80'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-display text-xs font-extrabold px-1.5 py-0.5 rounded bg-emerald-600 text-white">
                        {r.code}
                      </span>
                      <span className="text-xs font-bold text-slate-900">{r.nameZh}</span>
                    </div>
                    <p className="text-[10.5px] text-slate-500 mt-1 leading-snug">{r.summary}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Out of Possession Role Selection */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700">
              <Shield className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
              <span>无球角色 (Out of Possession · FM26)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-44 overflow-y-auto panel-scroll pr-1">
              {oopOptions.map((r) => {
                const active = slot.oopRole === r.code;
                return (
                  <button
                    key={`oop-${r.code}`}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      updateSlotRole(slot.slotIndex, 'oop', r.code);
                      notify(`${slot.slotLabel} 无球角色 → ${r.code} (${r.nameZh})`);
                    }}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                      active
                        ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500/30'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/80'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-display text-xs font-extrabold px-1.5 py-0.5 rounded bg-blue-600 text-white">
                        {r.code}
                      </span>
                      <span className="text-xs font-bold text-slate-900">{r.nameZh}</span>
                    </div>
                    <p className="text-[10.5px] text-slate-500 mt-1 leading-snug">{r.summary}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-slate-200">
            <button
              type="button"
              autoFocus
              onClick={() => setEditingSlotIndex(null)}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              完成
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
};
