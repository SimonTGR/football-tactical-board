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
  SimLoopMode,
  SimPhaseId,
  StaticArrow,
  StaticBoardTool,
  StaticFormationId,
  StaticToken,
  TacticConfig,
  TacticPresetId,
} from '../types/fm26';

function applyMatchupConfig(
  currentPresetId: TacticPresetId,
  currentTactic: TacticConfig,
  opponentId: OpponentFormationId
): { nextPresetId: TacticPresetId; nextTactic: TacticConfig } {
  const guide = MATCHUP_GUIDES[opponentId];
  const adj = guide.quickAdjustments;
  const nextPresetId = adj.oopFormationOverride ?? currentPresetId;
  const base = adj.oopFormationOverride
    ? cloneTactic(PRESTON_TACTICS[adj.oopFormationOverride])
    : cloneTactic(currentTactic);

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
  return { nextPresetId, nextTactic: base };
}

export interface SimulatorStore {
  appMode: AppMode;

  // ==================== FM26 SIMULATOR STATE ====================
  activePresetId: TacticPresetId;
  tactic: TacticConfig;
  previousTactic: TacticConfig | null;
  previousOpponentId: OpponentFormationId | null;
  opponentId: OpponentFormationId;
  autoAdaptOpponent: boolean;
  lastAutoAdaptedFor: OpponentFormationId | null;
  boardMode: BoardMode;

  showZones: boolean;
  showOpponent: boolean;
  showTrails: boolean;

  selectedSlotIndex: number | null;
  editingSlotIndex: number | null;

  // 2D Phase-by-Phase Study Playback State
  isPlaying: boolean;
  playbackSpeed: 0.5 | 1 | 1.5;
  simLoopMode: SimLoopMode; // 'phase' (default: study 1 phase loop) | 'full' (all 12 frames)
  activeStudyPhase: SimPhaseId; // default: 'buildup' (① 后场破逼抢)
  seekPhaseRequest: { phase: SimPhaseId; nonce: number } | null;
  stepRequest: { dir: -1 | 1; nonce: number } | null;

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
  toggleAutoAdaptOpponent: () => void;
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
  setSimLoopMode: (mode: SimLoopMode) => void;
  jumpToPhase: (phase: SimPhaseId) => void;
  stepFrame: (dir: -1 | 1) => void;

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
  previousTactic: null,
  previousOpponentId: null,
  opponentId: '4-2-3-1',
  autoAdaptOpponent: true,
  lastAutoAdaptedFor: '4-2-3-1',
  boardMode: 'simulate',

  showZones: true,
  showOpponent: true,
  showTrails: true,

  selectedSlotIndex: null,
  editingSlotIndex: null,

  // Default: Smooth Full Attacking Progression (① Build-up -> ② Morph -> ③ Goal)
  isPlaying: true,
  playbackSpeed: 1,
  simLoopMode: 'attack',
  activeStudyPhase: 'buildup',
  seekPhaseRequest: null,
  stepRequest: null,

  // Static Board Defaults: Home 3-4-2-1 vs Away 4-2-3-1
  staticHomeFormation: '3-4-2-1',
  staticAwayFormation: '4-2-3-1',
  staticHomeTokens: buildStaticTokens('3-4-2-1', 'home'),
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
    const prev = cloneTactic(get().tactic);
    const next = cloneTactic(PRESTON_TACTICS[id]);
    set({
      activePresetId: id,
      tactic: next,
      previousTactic: prev,
      previousOpponentId: get().opponentId,
      lastAutoAdaptedFor: null,
      selectedSlotIndex: null,
      editingSlotIndex: null,
    });
    get().notify(`已切换普雷斯顿方案：${next.name}`);
  },

  resetCurrentPreset: () => {
    const id = get().activePresetId;
    const next = cloneTactic(PRESTON_TACTICS[id]);
    set({ tactic: next, selectedSlotIndex: null, editingSlotIndex: null });
    get().notify('已恢复当前方案默认 FM26 角色与指令配置');
  },

  setOpponentId: (opponentId) => {
    const s = get();
    if (s.autoAdaptOpponent) {
      const prevSnap = cloneTactic(s.tactic);
      const prevOpp = s.opponentId;
      const { nextPresetId, nextTactic } = applyMatchupConfig(
        s.activePresetId,
        s.tactic,
        opponentId
      );
      set({
        opponentId,
        activePresetId: nextPresetId,
        tactic: nextTactic,
        previousTactic: prevSnap,
        previousOpponentId: prevOpp,
        lastAutoAdaptedFor: opponentId,
        selectedSlotIndex: null,
        editingSlotIndex: null,
      });
      get().notify(`对手 → ${opponentId}：已自动联动克制角色、无球阵型与 FM26 指令！`);
    } else {
      set({ opponentId, lastAutoAdaptedFor: null });
      get().notify(`已切换对手阵型：${opponentId}（保持当前手动角色配置）`);
    }
  },

  toggleAutoAdaptOpponent: () => {
    const next = !get().autoAdaptOpponent;
    set({ autoAdaptOpponent: next });
    get().notify(
      next
        ? '已开启「智能对位适配」：切换对手将自动调整克制角色与战术指令'
        : '已关闭「智能对位适配」：切换对手将保留你的自定义角色与指令'
    );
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
    const prevSnap = cloneTactic(s.tactic);
    const prevOpp = s.opponentId;
    const { nextPresetId, nextTactic } = applyMatchupConfig(
      s.activePresetId,
      s.tactic,
      s.opponentId
    );
    set({
      activePresetId: nextPresetId,
      tactic: nextTactic,
      previousTactic: prevSnap,
      previousOpponentId: prevOpp,
      lastAutoAdaptedFor: s.opponentId,
      boardMode: 'simulate',
      isPlaying: true,
    });
    get().notify(`已套用克制 ${s.opponentId} 的完整角色与指令方案！`);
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

  setSimLoopMode: (simLoopMode) => {
    set({ simLoopMode, boardMode: 'simulate', isPlaying: true });
    get().notify(
      simLoopMode === 'attack'
        ? '已切换「▶ 完整推进」：一气呵成演练 门将出球 → 变阵推进 → 三区破门（9 步连贯）'
        : simLoopMode === 'phase'
          ? '已切换「◎ 分步精研」：单章循环细看（可用左右箭头逐帧步进）'
          : '已切换「↻ 攻防闭环」：连贯播放 12 步完整进攻 + 丢球转换落位'
    );
  },

  jumpToPhase: (phase) =>
    set((s) => ({
      boardMode: 'simulate',
      activeStudyPhase: phase,
      // If user clicks ④ 转换防守 while in 'attack' (9-step attack only), switch to 'phase' so OOP defense plays immediately
      simLoopMode:
        phase === 'oop-transition' && s.simLoopMode === 'attack' ? 'phase' : s.simLoopMode,
      seekPhaseRequest: { phase, nonce: (s.seekPhaseRequest?.nonce ?? 0) + 1 },
    })),

  stepFrame: (dir) =>
    set((s) => ({
      boardMode: 'simulate',
      isPlaying: false,
      stepRequest: { dir, nonce: (s.stepRequest?.nonce ?? 0) + 1 },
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
    }, 2800);
  },

  announce: (msg) => set({ statusMessage: msg }),
}));
