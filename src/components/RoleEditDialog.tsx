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
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
            <div>
              <h1 id="role-dialog-title" className="text-base font-bold text-white">
                FM26 双阶段角色 · {slot.slotLabel}
              </h1>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                有球站位 {slot.ipPosLabel} ↔ 无球落位 {slot.oopPosLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingSlotIndex(null)}
              aria-label="关闭角色配置弹窗"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* In Possession Role Selection */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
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
                        ? 'bg-emerald-500/15 border-emerald-400/60'
                        : 'bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-display text-xs font-extrabold px-1.5 py-0.5 rounded bg-emerald-500 text-zinc-950">
                        {r.code}
                      </span>
                      <span className="text-xs font-bold text-zinc-100">{r.nameZh}</span>
                    </div>
                    <p className="text-[10.5px] text-zinc-400 mt-1 leading-snug">{r.summary}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Out of Possession Role Selection */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-400">
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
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
                        ? 'bg-blue-500/15 border-blue-400/60'
                        : 'bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-display text-xs font-extrabold px-1.5 py-0.5 rounded bg-blue-500 text-white">
                        {r.code}
                      </span>
                      <span className="text-xs font-bold text-zinc-100">{r.nameZh}</span>
                    </div>
                    <p className="text-[10.5px] text-zinc-400 mt-1 leading-snug">{r.summary}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-white/[0.08]">
            <button
              type="button"
              autoFocus
              onClick={() => setEditingSlotIndex(null)}
              className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-bold cursor-pointer"
            >
              完成
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
};
