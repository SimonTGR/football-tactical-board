import { create } from 'zustand';
import {
  BLOCK_HEIGHT_META,
  resolveStyleMatchupTactic,
} from '../data/modernPressing';
import { cloneTactic, PRESTON_TACTICS } from '../data/prestonTactics';
import { buildStaticTokens } from '../data/staticFormations';
import type {
  AppMode,
  BoardMode,
  InPossessionInstructions,
  MentalityLevel,
  OpponentBlockHeight,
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

export interface SimulatorStore {
  appMode: AppMode;

  // ==================== FM26 SIMULATOR STATE ====================
  activePresetId: TacticPresetId;
  tactic: TacticConfig;
  previousTactic: TacticConfig | null;
  previousOpponentId: OpponentFormationId | null;
  opponentId: OpponentFormationId; // Opponent In Possession (attacking shape)
  opponentOopId: OpponentFormationId; // Opponent Out of Possession (defending/pressing shape)
  opponentOopLinked: boolean; // True when OOP mirrors IP automatically
  opponentBlock: OpponentBlockHeight;
  boardMode: BoardMode;

  showZones: boolean;
  showOpponent: boolean;
  showTrails: boolean;

  selectedSlotIndex: number | null;
  editingSlotIndex: number | null;
  editingPhase: 'ip' | 'oop';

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
  setOpponentOopId: (id: OpponentFormationId) => void;
  setOpponentDual: (ipId: OpponentFormationId, oopId: OpponentFormationId) => void;
  setOpponentBlock: (block: OpponentBlockHeight) => void;
  setBoardMode: (mode: BoardMode) => void;
  toggleZones: () => void;
  toggleOpponent: () => void;
  toggleTrails: () => void;

  setMentality: (m: MentalityLevel) => void;
  patchInPossession: (patch: Partial<InPossessionInstructions>) => void;
  patchOutOfPossession: (patch: Partial<OutOfPossessionInstructions>) => void;
  updateSlotRole: (slotIndex: number, phase: 'ip' | 'oop', roleCode: string) => void;
  updateSlotPI: (slotIndex: number, phase: 'ip' | 'oop', key: string, value: string) => void;

  setSelectedSlotIndex: (idx: number | null) => void;
  setEditingSlotIndex: (idx: number | null, phase?: 'ip' | 'oop') => void;
  setEditingPhase: (phase: 'ip' | 'oop') => void;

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
  tactic: resolveStyleMatchupTactic('pne-possession', '4-2-3-1', 'high', '4-2-3-1').nextTactic,
  previousTactic: null,
  previousOpponentId: null,
  opponentId: '4-2-3-1',
  opponentOopId: '4-2-3-1',
  opponentOopLinked: true,
  opponentBlock: 'high',
  boardMode: 'ip',

  showZones: true,
  showOpponent: true,
  showTrails: true,

  selectedSlotIndex: null,
  editingSlotIndex: null,
  editingPhase: 'ip',

  // Default: Paused on Step 1 in 「分步精研」 so user inspects authentic buildup starting positions first!
  isPlaying: false,
  playbackSpeed: 1,
  simLoopMode: 'phase',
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
    const s = get();
    const prev = cloneTactic(s.tactic);
    const { nextPresetId, nextTactic } = resolveStyleMatchupTactic(
      id,
      s.opponentId,
      s.opponentBlock,
      s.opponentOopId
    );
    const baseName = PRESTON_TACTICS[nextPresetId].shortName;
    set({
      activePresetId: nextPresetId,
      tactic: nextTactic,
      previousTactic: prev,
      previousOpponentId: s.opponentId,
      selectedSlotIndex: null,
      editingSlotIndex: null,
    });
    const oppTag =
      s.opponentOopId === s.opponentId ? s.opponentId : `攻${s.opponentId}/防${s.opponentOopId}`;
    get().notify(
      `已切换「${baseName}」· 已联动 ${oppTag}（${BLOCK_HEIGHT_META[s.opponentBlock].short}）`
    );
  },

  resetCurrentPreset: () => {
    const s = get();
    const { nextPresetId, nextTactic } = resolveStyleMatchupTactic(
      s.activePresetId,
      s.opponentId,
      s.opponentBlock,
      s.opponentOopId
    );
    set({
      activePresetId: nextPresetId,
      tactic: nextTactic,
      selectedSlotIndex: null,
      editingSlotIndex: null,
    });
    get().notify(
      `已复位「${PRESTON_TACTICS[nextPresetId].shortName}」对当前对手的联动配置`
    );
  },

  setOpponentId: (opponentId) => {
    const s = get();
    const block = s.opponentBlock; // Pure manual block height
    const prevSnap = cloneTactic(s.tactic);
    const prevOpp = s.opponentId;
    const { nextPresetId, nextTactic } = resolveStyleMatchupTactic(
      s.activePresetId,
      opponentId,
      block,
      opponentId
    );
    set({
      opponentId,
      opponentOopId: opponentId,
      opponentOopLinked: true,
      activePresetId: nextPresetId,
      tactic: nextTactic,
      previousTactic: prevSnap,
      previousOpponentId: prevOpp,
      selectedSlotIndex: null,
      editingSlotIndex: null,
    });
    const baseName = PRESTON_TACTICS[nextPresetId].shortName;
    get().notify(
      `「${baseName}」联动 → ${opponentId}（保持「${BLOCK_HEIGHT_META[block].short}」）`
    );
  },

  setOpponentOopId: (opponentOopId) => {
    const s = get();
    const block = s.opponentBlock; // Pure manual block height
    const linked = opponentOopId === s.opponentId;
    const prevSnap = cloneTactic(s.tactic);
    const { nextPresetId, nextTactic } = resolveStyleMatchupTactic(
      s.activePresetId,
      s.opponentId,
      block,
      opponentOopId
    );
    set({
      opponentOopId,
      opponentOopLinked: linked,
      activePresetId: nextPresetId,
      tactic: nextTactic,
      previousTactic: prevSnap,
      previousOpponentId: s.opponentId,
      selectedSlotIndex: null,
      editingSlotIndex: null,
    });
    const baseName = PRESTON_TACTICS[nextPresetId].shortName;
    get().notify(
      linked
        ? `「${baseName}」对手无球已同步同有球 ${opponentOopId}（${BLOCK_HEIGHT_META[block].short}）`
        : `「${baseName}」双轨联动：攻破无球 ${opponentOopId}（${BLOCK_HEIGHT_META[block].short}）· 防有球 ${s.opponentId}`
    );
  },

  setOpponentDual: (ipId, oopId) => {
    const s = get();
    const block = s.opponentBlock; // Pure manual block height
    const linked = ipId === oopId;
    const prevSnap = cloneTactic(s.tactic);
    const prevOpp = s.opponentId;
    const { nextPresetId, nextTactic } = resolveStyleMatchupTactic(
      s.activePresetId,
      ipId,
      block,
      oopId
    );
    set({
      opponentId: ipId,
      opponentOopId: oopId,
      opponentOopLinked: linked,
      activePresetId: nextPresetId,
      tactic: nextTactic,
      previousTactic: prevSnap,
      previousOpponentId: prevOpp,
      selectedSlotIndex: null,
      editingSlotIndex: null,
    });
    const baseName = PRESTON_TACTICS[nextPresetId].shortName;
    get().notify(
      linked
        ? `「${baseName}」已切回单阵型 ${ipId}（${BLOCK_HEIGHT_META[block].short}）`
        : `「${baseName}」双轨联动：攻 ${ipId} / 防 ${oopId}（${BLOCK_HEIGHT_META[block].short}）`
    );
  },

  setOpponentBlock: (opponentBlock) => {
    const s = get();
    const prevSnap = cloneTactic(s.tactic);
    const { nextPresetId, nextTactic } = resolveStyleMatchupTactic(
      s.activePresetId,
      s.opponentId,
      opponentBlock,
      s.opponentOopId
    );
    set({
      opponentBlock,
      activePresetId: nextPresetId,
      tactic: nextTactic,
      previousTactic: prevSnap,
      previousOpponentId: s.opponentId,
      selectedSlotIndex: null,
      editingSlotIndex: null,
    });
    const oppTag =
      s.opponentOopId === s.opponentId ? s.opponentId : `防${s.opponentOopId}`;
    const baseName = PRESTON_TACTICS[nextPresetId].shortName;
    get().notify(
      `「${baseName}」联动 ${oppTag}「${BLOCK_HEIGHT_META[opponentBlock].label}」`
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
          const isDefaultReset =
            value === '标准' ||
            value === '正常' ||
            value === '遵循战术位置' ||
            value === '否';
          if (phase === 'ip') {
            const next = { ...(slot.ipCustomPIs ?? {}) };
            if (isDefaultReset) delete next[key];
            else next[key] = value;
            return { ...slot, ipCustomPIs: next };
          } else {
            const next = { ...(slot.oopCustomPIs ?? {}) };
            if (isDefaultReset) delete next[key];
            else next[key] = value;
            return { ...slot, oopCustomPIs: next };
          }
        }),
      },
    })),

  setSelectedSlotIndex: (selectedSlotIndex) => set({ selectedSlotIndex }),
  setEditingSlotIndex: (editingSlotIndex, phase) =>
    set({
      editingSlotIndex,
      editingPhase: editingSlotIndex === null ? 'ip' : (phase ?? 'ip'),
    }),
  setEditingPhase: (editingPhase) => set({ editingPhase }),

  setIsPlaying: (isPlaying) => set({ isPlaying }),
  togglePlaying: () =>
    set((s) => ({
      boardMode: 'simulate',
      isPlaying: s.boardMode !== 'simulate' ? true : !s.isPlaying,
    })),
  setPlaybackSpeed: (playbackSpeed) => set({ playbackSpeed }),

  setSimLoopMode: (simLoopMode) => {
    set({ simLoopMode, boardMode: 'simulate', isPlaying: simLoopMode !== 'phase' });
    get().notify(
      simLoopMode === 'phase'
        ? '已切换「◎ 分步精研」：暂停在起始站位，可用左右箭头逐帧精研'
        : simLoopMode === 'attack'
          ? '已切换「▶ 完整推进」：一气呵成演练 门将出球 → 变阵推进 → 三区破门（9 步连贯）'
          : '已切换「↻ 攻防闭环」：连贯播放 12 步完整进攻 + 丢球转换落位'
    );
  },

  jumpToPhase: (phase) =>
    set((s) => ({
      boardMode: 'simulate',
      activeStudyPhase: phase,
      // Separate OOP chapters (④ 转换 / ⑤ 我方高压) always switch cleanly into single-phase study mode!
      simLoopMode:
        (phase === 'oop-transition' || phase === 'our-high-press') && s.simLoopMode !== 'phase'
          ? 'phase'
          : s.simLoopMode,
      isPlaying: phase === 'our-high-press' ? false : s.isPlaying,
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
