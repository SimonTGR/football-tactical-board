import { create } from 'zustand';
import { MATCHUP_GUIDES } from '../data/opponents';
import { cloneTactic, PRESTON_TACTICS } from '../data/prestonTactics';
import type {
  BoardMode,
  InPossessionInstructions,
  MentalityLevel,
  OpponentFormationId,
  OutOfPossessionInstructions,
  SimPhaseId,
  TacticConfig,
  TacticPresetId,
  TransitionInstructions,
} from '../types/fm26';

export interface SimulatorStore {
  activePresetId: TacticPresetId;
  tactic: TacticConfig;
  opponentId: OpponentFormationId;
  boardMode: BoardMode;

  // Visual toggles
  showZones: boolean;
  showOpponent: boolean;
  showTrails: boolean;

  // Selection / editing
  selectedSlotIndex: number | null;
  editingSlotIndex: number | null;

  // 2D Playback state
  isPlaying: boolean;
  playbackSpeed: 0.5 | 1 | 1.5;
  seekPhaseRequest: { phase: SimPhaseId; nonce: number } | null;

  // Feedback
  toast: string | null;
  statusMessage: string;

  // Actions
  selectPreset: (id: TacticPresetId) => void;
  resetCurrentPreset: () => void;
  setOpponentId: (id: OpponentFormationId) => void;
  setBoardMode: (mode: BoardMode) => void;
  toggleZones: () => void;
  toggleOpponent: () => void;
  toggleTrails: () => void;

  setMentality: (m: MentalityLevel) => void;
  patchInPossession: (patch: Partial<InPossessionInstructions>) => void;
  patchTransition: (patch: Partial<TransitionInstructions>) => void;
  patchOutOfPossession: (patch: Partial<OutOfPossessionInstructions>) => void;
  updateSlotRole: (slotIndex: number, phase: 'ip' | 'oop', roleCode: string) => void;
  applyQuickMatchupCounter: () => void;

  setSelectedSlotIndex: (idx: number | null) => void;
  setEditingSlotIndex: (idx: number | null) => void;

  setIsPlaying: (playing: boolean) => void;
  togglePlaying: () => void;
  setPlaybackSpeed: (speed: 0.5 | 1 | 1.5) => void;
  jumpToPhase: (phase: SimPhaseId) => void;

  notify: (msg: string) => void;
}

let toastTimer: number | undefined;

export const useSimulatorStore = create<SimulatorStore>((set, get) => ({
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

  toast: null,
  statusMessage: '',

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
    get().notify('已恢复该战术默认角色与指令配置');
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

  patchTransition: (patch) =>
    set((s) => ({
      tactic: {
        ...s.tactic,
        instructions: {
          ...s.tactic.instructions,
          transition: { ...s.tactic.instructions.transition, ...patch },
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
              ? { ...slot, ipRole: roleCode }
              : { ...slot, oopRole: roleCode }
            : slot
        ),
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
        transition: {
          ...base.instructions.transition,
          ...(adj.instructionPatch.transition ?? {}),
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

  notify: (msg) => {
    window.clearTimeout(toastTimer);
    set({ toast: msg, statusMessage: msg });
    toastTimer = window.setTimeout(() => {
      set({ toast: null });
    }, 2600);
  },
}));
