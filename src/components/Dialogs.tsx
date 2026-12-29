import React, { useEffect, useRef, useState } from 'react';
import { Download, Save, Trash2, Upload, X } from 'lucide-react';
import { COMMON_ROLES, NEUTRAL_TOKEN_COLORS } from '../data/presets';
import { useBoardStore } from '../store/useBoardStore';
import type { Point } from '../types';

/**
 * Helper hook for native <dialog> modal lifecycle + click-outside light-dismiss fallback
 * when `closedby="any"` is not yet supported by the browser.
 */
function useNativeModal(
  ref: React.RefObject<HTMLDialogElement | null>,
  isOpen: boolean,
  onClose: () => void
) {
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen, ref]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('close', handleClose);

    // Light-dismiss fallback when native closedBy is unavailable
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
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [onClose, ref]);
}

/* ========================= Player Edit Modal ========================= */
export const PlayerEditDialog: React.FC = () => {
  const editingPlayerId = useBoardStore((s) => s.editingPlayerId);
  const players = useBoardStore((s) => s.players);
  const setEditingPlayerId = useBoardStore((s) => s.setEditingPlayerId);
  const updatePlayer = useBoardStore((s) => s.updatePlayer);
  const deletePlayer = useBoardStore((s) => s.deletePlayer);

  const player = editingPlayerId ? players.find((p) => p.id === editingPlayerId) ?? null : null;
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [number, setNumber] = useState('');
  const [role, setRole] = useState('');
  const [name, setName] = useState('');
  const [isGk, setIsGk] = useState(false);
  const [customColor, setCustomColor] = useState<string | undefined>(undefined);
  const [customTextColor, setCustomTextColor] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (player) {
      setNumber(player.number);
      setRole(player.role);
      setName(player.name ?? '');
      setIsGk(Boolean(player.isGk));
      setCustomColor(player.customColor);
      setCustomTextColor(player.customTextColor);
    }
  }, [player]);

  useNativeModal(dialogRef, Boolean(player), () => setEditingPlayerId(null));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!player) return;
    updatePlayer(player.id, {
      number: number.trim() || player.number,
      role: role.trim().toUpperCase(),
      name: name.trim() || undefined,
      isGk,
      customColor,
      customTextColor,
    });
    setEditingPlayerId(null);
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="player-dialog-title"
      className="tactical-dialog"
    >
      {player && (
        <form onSubmit={handleSave} className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h1 id="player-dialog-title" className="text-base font-bold text-white">
              编辑球员信息
            </h1>
            <button
              type="button"
              onClick={() => setEditingPlayerId(null)}
              aria-label="关闭窗口"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="player-number-input" className="block text-xs text-slate-300 mb-1">
                球衣号码
              </label>
              <input
                id="player-number-input"
                type="text"
                maxLength={3}
                autoFocus
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-sm text-white font-semibold"
              />
            </div>

            <div>
              <label htmlFor="player-role-input" className="block text-xs text-slate-300 mb-1">
                场上位置
              </label>
              <input
                id="player-role-input"
                type="text"
                maxLength={5}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="如 ST / CM"
                className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-sm text-white uppercase"
              />
            </div>
          </div>

          {/* Quick Role Chips */}
          <div className="flex flex-wrap gap-1.5">
            {COMMON_ROLES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRole(r);
                  if (r === 'GK') setIsGk(true);
                }}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer border transition-colors ${
                  role.toUpperCase() === r
                    ? 'bg-emerald-600 border-emerald-300/60 text-white'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/12'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="player-name-input" className="block text-xs text-slate-300 mb-1">
              球员姓名（可选，显示在棋子下方）
            </label>
            <input
              id="player-name-input"
              type="text"
              maxLength={12}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：梅西 / 德布劳内 / 武磊"
              className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={isGk}
                onChange={(e) => setIsGk(e.target.checked)}
                className="accent-emerald-500 w-4 h-4 rounded"
              />
              <span>门将配色 (GK)</span>
            </label>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCustomColor(undefined);
                  setCustomTextColor(undefined);
                }}
                className={`px-2 py-1 rounded-lg text-[11px] border cursor-pointer ${
                  !customColor
                    ? 'border-emerald-400 text-emerald-300 bg-emerald-500/15'
                    : 'border-white/15 text-slate-400'
                }`}
              >
                随队色
              </button>
              {NEUTRAL_TOKEN_COLORS.slice(0, 4).map((c) => (
                <button
                  key={c.name}
                  type="button"
                  title={c.name}
                  onClick={() => {
                    setCustomColor(c.fill);
                    setCustomTextColor(c.text);
                  }}
                  className={`w-5 h-5 rounded-full border border-white/70 cursor-pointer ${
                    customColor === c.fill ? 'ring-2 ring-emerald-400 ring-offset-1 ring-offset-[#0d2218]' : ''
                  }`}
                  style={{ backgroundColor: c.fill }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => deletePlayer(player.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-300 text-xs font-medium cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              移除棋子
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingPlayerId(null)}
                className="px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/14 text-slate-200 text-xs font-medium cursor-pointer"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                保存修改
              </button>
            </div>
          </div>
        </form>
      )}
    </dialog>
  );
};

/* ========================= Text Annotation Modal ========================= */
interface TextAnnotationDialogProps {
  pendingPoint: Point | null;
  onCloseNew: () => void;
}

export const TextAnnotationDialog: React.FC<TextAnnotationDialogProps> = ({
  pendingPoint,
  onCloseNew,
}) => {
  const editingTextId = useBoardStore((s) => s.editingTextId);
  const drawings = useBoardStore((s) => s.drawings);
  const strokeColor = useBoardStore((s) => s.strokeColor);
  const addDrawing = useBoardStore((s) => s.addDrawing);
  const updateDrawingText = useBoardStore((s) => s.updateDrawingText);
  const setEditingTextId = useBoardStore((s) => s.setEditingTextId);
  const setActiveTool = useBoardStore((s) => s.setActiveTool);

  const existing = editingTextId
    ? drawings.find((d) => d.id === editingTextId && d.type === 'text')
    : null;

  const isOpen = Boolean(pendingPoint || existing);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState('');

  useEffect(() => {
    if (existing && existing.type === 'text') {
      setText(existing.text);
    } else if (pendingPoint) {
      setText('');
    }
  }, [existing, pendingPoint]);

  const handleClose = () => {
    setEditingTextId(null);
    onCloseNew();
  };

  useNativeModal(dialogRef, isOpen, handleClose);

  const quickTags = ['高位逼抢', '肋部套边', '二次进攻', '造越位', '回撤接应', '斜长传转移'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = text.trim();
    if (existing) {
      updateDrawingText(existing.id, cleaned);
    } else if (pendingPoint && cleaned) {
      addDrawing({
        id: `txt-${Date.now().toString(36)}`,
        type: 'text',
        x: Math.round(pendingPoint.x),
        y: Math.round(pendingPoint.y),
        text: cleaned,
        color: strokeColor,
        fontSize: 14,
      });
      setActiveTool('select');
    }
    handleClose();
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="text-dialog-title"
      className="tactical-dialog"
    >
      {isOpen && (
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h1 id="text-dialog-title" className="text-base font-bold text-white">
              {existing ? '修改战术批注' : '添加战术文字批注'}
            </h1>
            <button
              type="button"
              onClick={handleClose}
              aria-label="关闭窗口"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div>
            <label htmlFor="tactic-note-input" className="block text-xs text-slate-300 mb-1.5">
              输入战术说明
            </label>
            <input
              id="tactic-note-input"
              type="text"
              autoFocus
              maxLength={24}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="例如：高位压迫 / 边后卫内收"
              className="w-full px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {quickTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setText(tag)}
                className="px-2.5 py-1 rounded-lg bg-white/6 hover:bg-emerald-600/35 border border-white/10 text-xs text-slate-200 cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={handleClose}
              className="px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/14 text-slate-200 text-xs font-medium cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
            >
              确定
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
};

/* ========================= Local Tactics Library Modal ========================= */
interface TacticsLibraryDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TacticsLibraryDialog: React.FC<TacticsLibraryDialogProps> = ({ isOpen, onClose }) => {
  const title = useBoardStore((s) => s.title);
  const savedTactics = useBoardStore((s) => s.savedTactics);
  const saveCurrentTactic = useBoardStore((s) => s.saveCurrentTactic);
  const loadTactic = useBoardStore((s) => s.loadTactic);
  const deleteSavedTactic = useBoardStore((s) => s.deleteSavedTactic);
  const exportTacticJson = useBoardStore((s) => s.exportTacticJson);
  const importTacticJson = useBoardStore((s) => s.importTacticJson);
  const notify = useBoardStore((s) => s.notify);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [saveName, setSaveName] = useState(title);

  useEffect(() => {
    if (isOpen) setSaveName(title);
  }, [isOpen, title]);

  useNativeModal(dialogRef, isOpen, onClose);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveCurrentTactic(saveName);
  };

  const handleDownloadJson = () => {
    const content = exportTacticJson();
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safe = (title || 'tactic').replace(/[\\/:*?"<>|]/g, '_');
    a.href = url;
    a.download = `${safe}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify('已导出 JSON 战术文件');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    const ok = importTacticJson(content);
    if (!ok) {
      notify('导入失败：JSON 文件格式无效');
    } else {
      onClose();
    }
    e.target.value = '';
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="library-dialog-title"
      className="tactical-dialog"
    >
      {isOpen && (
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h1 id="library-dialog-title" className="text-base font-bold text-white">
              本地战术存档库
            </h1>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭存档库"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Save current board */}
          <form onSubmit={handleSave} className="flex gap-2">
            <input
              type="text"
              value={saveName}
              autoFocus
              maxLength={30}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder="输入战术名称..."
              aria-label="战术存档名称"
              className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer shrink-0"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              保存当前
            </button>
          </form>

          {/* Saved list */}
          <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
            {savedTactics.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-white/12 rounded-xl">
                暂无本地存档，点击上方“保存当前”即可留存你的战术布置
              </div>
            ) : (
              savedTactics.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/9 border border-white/8 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      loadTactic(item.id);
                      onClose();
                    }}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-white truncate">{item.title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {item.matchFormat} · 主 {item.homeFormation.replace(/^[57]-/, '')} vs 客{' '}
                      {item.awayFormation.replace(/^[57]-/, '')} ·{' '}
                      {new Date(item.updatedAt).toLocaleDateString('zh-CN')}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSavedTactic(item.id)}
                    aria-label={`删除存档 ${item.title}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-300 hover:bg-red-500/15 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* JSON Export / Import */}
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/7 hover:bg-white/12 border border-white/10 text-xs text-slate-200 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              导出 JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/7 hover:bg-white/12 border border-white/10 text-xs text-slate-200 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              导入 JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>
      )}
    </dialog>
  );
};
