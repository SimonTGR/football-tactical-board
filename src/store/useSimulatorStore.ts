import { create } from 'zustand';
import { MATCHUP_GUIDES } from '../data/opponents';
import { cloneTactic, PRESTON_TACTICS } from '../data/prestonTactics';
import { buildStaticTokens } from '../data/staticFormations';
import type {
  AppMode,
  BoardMode,
  InPossessionInstructions,
  MentalityLevel,
  OpponentFormationId,
  OutOfPossessionInstructions,
  Point,
  SimPhaseId,
  StaticArrow,
  StaticBoardTool,
  StaticFormationId,
  StaticToken,
  TacticConfig,
  TacticPresetId,
} from '../types/fm26';

export interface SimulatorStore {
  appMode: AppMode;

  // ==================== FM26 SIMULATOR STATE ====================
  activePresetId: TacticPresetId;
  tactic: TacticConfig;
  opponentId: OpponentFormationId;
  boardMode: BoardMode;

  showZones: boolean;
  showOpponent: boolean;
  showTrails: boolean;

  selectedSlotIndex: number | null;
  editingSlotIndex: number | null;

  isPlaying: boolean;
  playbackSpeed: 0.5 | 1 | 1.5;
  seekPhaseRequest: { phase: SimPhaseId; nonce: number } | null;

  // ==================== PURE STATIC FREE BOARD STATE ====================
  staticHomeFormation: StaticFormationId;
  staticAwayFormation: StaticFormationId;
  staticHomeTokens: StaticToken[];
  staticAwayTokens: StaticToken[];
  staticBall: Point;
  staticArrows: StaticArrow[];
  staticTool: StaticBoardTool;
  staticShowAway: boolean;
  staticShowZones: boolean;
  selectedStaticTokenId: string | null;

  // Feedback
  toast: string | null;
  statusMessage: string;

  // ==================== ACTIONS ====================
  setAppMode: (mode: AppMode) => void;

  // FM26 Actions
  selectPreset: (id: TacticPresetId) => void;
  resetCurrentPreset: () => void;
  setOpponentId: (id: OpponentFormationId) => void;
  setBoardMode: (mode: BoardMode) => void;
  toggleZones: () => void;
  toggleOpponent: () => void;
  toggleTrails: () => void;

  setMentality: (m: MentalityLevel) => void;
  patchInPossession: (patch: Partial<InPossessionInstructions>) => void;
  patchOutOfPossession: (patch: Partial<OutOfPossessionInstructions>) => void;
  updateSlotRole: (slotIndex: number, phase: 'ip' | 'oop', roleCode: string) => void;
  updateSlotPI: (slotIndex: number, phase: 'ip' | 'oop', key: string, value: string) => void;
  applyQuickMatchupCounter: () => void;

  setSelectedSlotIndex: (idx: number | null) => void;
  setEditingSlotIndex: (idx: number | null) => void;

  setIsPlaying: (playing: boolean) => void;
  togglePlaying: () => void;
  setPlaybackSpeed: (speed: 0.5 | 1 | 1.5) => void;
  jumpToPhase: (phase: SimPhaseId) => void;

  // Pure Static Board Actions
  setStaticHomeFormation: (id: StaticFormationId) => void;
  setStaticAwayFormation: (id: StaticFormationId) => void;
  moveStaticToken: (id: string, pos: Point) => void;
  updateStaticTokenMeta: (id: string, code: string, labelZh: string) => void;
  moveStaticBall: (pos: Point) => void;
  setStaticTool: (tool: StaticBoardTool) => void;
  addStaticArrow: (arrow: Omit<StaticArrow, 'id'>) => void;
  undoStaticArrow: () => void;
  clearStaticArrows: () => void;
  toggleStaticShowAway: () => void;
  toggleStaticShowZones: () => void;
  setSelectedStaticTokenId: (id: string | null) => void;
  resetStaticBoard: () => void;

  notify: (msg: string) => void;
  announce: (msg: string) => void;
}

let toastTimer: number | undefined;

export const useSimulatorStore = create<SimulatorStore>((set, get) => ({
  appMode: 'fm26',

  activePresetId: 'pne-possession',
  tactic: cloneTactic(PRESTON_TACTICS['pne-possession']),
  opponentId: '4-2-3-1',
  boardMode: 'simulate',

  showZones: true,
  showOpponent: true,
  showTrails: true,

  selectedSlotIndex: null,
  editingSlotIndex: null,

  isPlaying: true,
  playbackSpeed: 1,
  seekPhaseRequest: null,

  // Static Board Defaults: Home 3-2-4-1 vs Away 4-2-3-1
  staticHomeFormation: '3-2-4-1',
  staticAwayFormation: '4-2-3-1',
  staticHomeTokens: buildStaticTokens('3-2-4-1', 'home'),
  staticAwayTokens: buildStaticTokens('4-2-3-1', 'away'),
  staticBall: { x: 0.50, y: 0.50 },
  staticArrows: [],
  staticTool: 'drag',
  staticShowAway: true,
  staticShowZones: true,
  selectedStaticTokenId: null,

  toast: null,
  statusMessage: '',

  setAppMode: (appMode) => {
    set({ appMode });
    get().notify(
      appMode === 'static'
        ? '已切换至纯静态自由战术板：一键选两队阵型，自由拖动球员与画线'
        : '已切换至 FM26 双阶段战术模拟器'
    );
  },

  selectPreset: (id) => {
    const next = cloneTactic(PRESTON_TACTICS[id]);
    set({
      activePresetId: id,
      tactic: next,
      selectedSlotIndex: null,
      editingSlotIndex: null,
    });
    get().notify(`已切换普雷斯顿方案：${next.name}`);
  },

  resetCurrentPreset: () => {
    const id = get().activePresetId;
    const next = cloneTactic(PRESTON_TACTICS[id]);
    set({ tactic: next, selectedSlotIndex: null, editingSlotIndex: null });
    get().notify('已恢复该战术默认 FM26 角色与指令配置');
  },

  setOpponentId: (opponentId) => {
    set({ opponentId });
    get().notify(`已切换对手阵型：${opponentId}，2D演练与破局思路已同步更新`);
  },

  setBoardMode: (boardMode) => {
    set((s) => ({
      boardMode,
      isPlaying: boardMode === 'simulate' ? s.isPlaying : false,
    }));
  },

  toggleZones: () => set((s) => ({ showZones: !s.showZones })),
  toggleOpponent: () => set((s) => ({ showOpponent: !s.showOpponent })),
  toggleTrails: () => set((s) => ({ showTrails: !s.showTrails })),

  setMentality: (mentality) =>
    set((s) => ({
      tactic: { ...s.tactic, mentality },
    })),

  patchInPossession: (patch) =>
    set((s) => ({
      tactic: {
        ...s.tactic,
        instructions: {
          ...s.tactic.instructions,
          inPossession: { ...s.tactic.instructions.inPossession, ...patch },
        },
      },
    })),

  patchOutOfPossession: (patch) =>
    set((s) => ({
      tactic: {
        ...s.tactic,
        instructions: {
          ...s.tactic.instructions,
          outOfPossession: { ...s.tactic.instructions.outOfPossession, ...patch },
        },
      },
    })),

  updateSlotRole: (slotIndex, phase, roleCode) =>
    set((s) => ({
      tactic: {
        ...s.tactic,
        slots: s.tactic.slots.map((slot) =>
          slot.slotIndex === slotIndex
            ? phase === 'ip'
              ? { ...slot, ipRole: roleCode, ipCustomPIs: {} }
              : { ...slot, oopRole: roleCode, oopCustomPIs: {} }
            : slot
        ),
      },
    })),

  updateSlotPI: (slotIndex, phase, key, value) =>
    set((s) => ({
      tactic: {
        ...s.tactic,
        slots: s.tactic.slots.map((slot) => {
          if (slot.slotIndex !== slotIndex) return slot;
          if (phase === 'ip') {
            const next = { ...(slot.ipCustomPIs ?? {}) };
            if (value === '标准') delete next[key];
            else next[key] = value;
            return { ...slot, ipCustomPIs: next };
          } else {
            const next = { ...(slot.oopCustomPIs ?? {}) };
            if (value === '标准') delete next[key];
            else next[key] = value;
            return { ...slot, oopCustomPIs: next };
          }
        }),
      },
    })),

  applyQuickMatchupCounter: () => {
    const s = get();
    const guide = MATCHUP_GUIDES[s.opponentId];
    const adj = guide.quickAdjustments;
    const base = adj.oopFormationOverride
      ? cloneTactic(PRESTON_TACTICS[adj.oopFormationOverride])
      : cloneTactic(s.tactic);

    if (adj.mentality) base.mentality = adj.mentality;
    if (adj.roleOverrides) {
      base.slots = base.slots.map((slot) => {
        const ov = adj.roleOverrides?.[slot.slotIndex];
        if (!ov) return slot;
        return {
          ...slot,
          ipRole: ov.ipRole ?? slot.ipRole,
          oopRole: ov.oopRole ?? slot.oopRole,
        };
      });
    }
    if (adj.instructionPatch) {
      base.instructions = {
        inPossession: {
          ...base.instructions.inPossession,
          ...(adj.instructionPatch.inPossession ?? {}),
        },
        outOfPossession: {
          ...base.instructions.outOfPossession,
          ...(adj.instructionPatch.outOfPossession ?? {}),
        },
      };
    }

    set({
      activePresetId: adj.oopFormationOverride ?? s.activePresetId,
      tactic: base,
      boardMode: 'simulate',
      isPlaying: true,
    });
    get().notify(`已一键应用克制 ${s.opponentId} 的 FM26 角色与战术微调！`);
  },

  setSelectedSlotIndex: (selectedSlotIndex) => set({ selectedSlotIndex }),
  setEditingSlotIndex: (editingSlotIndex) => set({ editingSlotIndex }),

  setIsPlaying: (isPlaying) => set({ isPlaying }),
  togglePlaying: () =>
    set((s) => ({
      boardMode: 'simulate',
      isPlaying: s.boardMode !== 'simulate' ? true : !s.isPlaying,
    })),
  setPlaybackSpeed: (playbackSpeed) => set({ playbackSpeed }),
  jumpToPhase: (phase) =>
    set((s) => ({
      boardMode: 'simulate',
      seekPhaseRequest: { phase, nonce: (s.seekPhaseRequest?.nonce ?? 0) + 1 },
    })),

  // ==================== STATIC FREE BOARD ACTIONS ====================
  setStaticHomeFormation: (id) => {
    set({
      staticHomeFormation: id,
      staticHomeTokens: buildStaticTokens(id, 'home'),
      selectedStaticTokenId: null,
    });
    get().notify(`我方已一键排阵：${id}（可自由拖动任意球员）`);
  },

  setStaticAwayFormation: (id) => {
    set({
      staticAwayFormation: id,
      staticAwayTokens: buildStaticTokens(id, 'away'),
      staticShowAway: true,
      selectedStaticTokenId: null,
    });
    get().notify(`对手已一键排阵：${id}（可自由拖动任意球员）`);
  },

  moveStaticToken: (id, pos) =>
    set((s) => ({
      staticHomeTokens: s.staticHomeTokens.map((t) => (t.id === id ? { ...t, pos } : t)),
      staticAwayTokens: s.staticAwayTokens.map((t) => (t.id === id ? { ...t, pos } : t)),
    })),

  updateStaticTokenMeta: (id, code, labelZh) =>
    set((s) => ({
      staticHomeTokens: s.staticHomeTokens.map((t) => (t.id === id ? { ...t, code, labelZh } : t)),
      staticAwayTokens: s.staticAwayTokens.map((t) => (t.id === id ? { ...t, code, labelZh } : t)),
    })),

  moveStaticBall: (pos) => set({ staticBall: pos }),

  setStaticTool: (staticTool) => set({ staticTool }),

  addStaticArrow: (arrow) =>
    set((s) => ({
      staticArrows: [
        ...s.staticArrows,
        { ...arrow, id: `arr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
      ],
    })),

  undoStaticArrow: () =>
    set((s) => ({
      staticArrows: s.staticArrows.slice(0, -1),
    })),

  clearStaticArrows: () => {
    set({ staticArrows: [] });
    get().notify('已清空战术板手绘线条');
  },

  toggleStaticShowAway: () => set((s) => ({ staticShowAway: !s.staticShowAway })),
  toggleStaticShowZones: () => set((s) => ({ staticShowZones: !s.staticShowZones })),
  setSelectedStaticTokenId: (selectedStaticTokenId) => set({ selectedStaticTokenId }),

  resetStaticBoard: () => {
    const { staticHomeFormation, staticAwayFormation } = get();
    set({
      staticHomeTokens: buildStaticTokens(staticHomeFormation, 'home'),
      staticAwayTokens: buildStaticTokens(staticAwayFormation, 'away'),
      staticBall: { x: 0.50, y: 0.50 },
      staticArrows: [],
      selectedStaticTokenId: null,
    });
    get().notify('已复位双方阵型与足球位置');
  },

  notify: (msg) => {
    window.clearTimeout(toastTimer);
    set({ toast: msg, statusMessage: msg });
    toastTimer = window.setTimeout(() => {
      set({ toast: null });
    }, 2600);
  },

  announce: (msg) => set({ statusMessage: msg }),
}));
