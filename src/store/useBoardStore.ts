import { create } from 'zustand';
import type {
  BoardSnapshot,
  DrawingItem,
  MatchFormat,
  PitchProp,
  PitchTheme,
  PitchView,
  PlayerToken,
  Point,
  PropKind,
  SavedTactic,
  SelectedEntity,
  TeamKit,
  TeamSide,
  TeamVisibility,
  ToolType,
} from '../types';
import { buildTeamPlayers, getDefaultFormationId } from '../data/formations';
import { KIT_PRESETS, PITCH } from '../data/presets';

const STORAGE_KEY = 'pitchcraft_saved_tactics_v1';
const MAX_HISTORY = 60;

function cloneSnapshot(snap: BoardSnapshot): BoardSnapshot {
  return {
    players: snap.players.map((p) => ({ ...p })),
    ball: { ...snap.ball },
    showBall: snap.showBall,
    props: snap.props.map((pr) => ({ ...pr })),
    drawings: snap.drawings.map((d) =>
      d.type === 'freehand' ? { ...d, points: d.points.map((pt) => ({ ...pt })) } : { ...d }
    ),
  };
}

function loadSavedTactics(): SavedTactic[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistSavedTactics(list: SavedTactic[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore quota errors cleanly
  }
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Finds the nearest collision-free open turf point around (baseX, baseY)
 * so newly added players/props never spawn hidden behind existing tokens.
 */
function findFreeSpot(baseX: number, baseY: number, occupied: Point[], minGap = 54): Point {
  const isFree = (x: number, y: number) =>
    x >= PITCH.FIELD_LEFT + 32 &&
    x <= PITCH.FIELD_RIGHT - 32 &&
    y >= PITCH.FIELD_TOP + 32 &&
    y <= PITCH.FIELD_BOTTOM - 32 &&
    occupied.every((p) => Math.hypot(p.x - x, p.y - y) >= minGap);

  if (isFree(baseX, baseY)) return { x: Math.round(baseX), y: Math.round(baseY) };

  for (let ring = 1; ring <= 8; ring++) {
    const r = ring * 44;
    const steps = 8 + ring * 4;
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const cx = baseX + Math.cos(angle) * r;
      const cy = baseY + Math.sin(angle) * r;
      if (isFree(cx, cy)) return { x: Math.round(cx), y: Math.round(cy) };
    }
  }
  return { x: Math.round(baseX), y: Math.round(baseY) };
}

function createInitialPlayers(
  homeFormation = '4-3-3',
  awayFormation = '4-2-3-1',
  spreadHome = false
): PlayerToken[] {
  return [
    ...buildTeamPlayers('away', awayFormation, false),
    ...buildTeamPlayers('home', homeFormation, spreadHome),
  ];
}

export interface BoardState {
  title: string;
  matchFormat: MatchFormat;
  homeFormation: string;
  awayFormation: string;
  pitchView: PitchView;
  pitchTheme: PitchTheme;
  teamVisibility: TeamVisibility;
  showZones: boolean;
  showRoles: boolean;
  homeKit: TeamKit;
  awayKit: TeamKit;

  // Board entities
  players: PlayerToken[];
  ball: Point;
  showBall: boolean;
  props: PitchProp[];
  drawings: DrawingItem[];

  // Tooling & selection
  activeTool: ToolType;
  strokeColor: string;
  strokeWidth: number;
  selected: SelectedEntity;
  editingPlayerId: string | null;
  editingTextId: string | null;

  // History
  past: BoardSnapshot[];
  future: BoardSnapshot[];

  // Library & Feedback
  savedTactics: SavedTactic[];
  statusMessage: string;
  toastMessage: string | null;

  // Snapshot helpers
  getSnapshot: () => BoardSnapshot;
  commitHistory: (prev: BoardSnapshot) => void;
  undo: () => void;
  redo: () => void;

  // Settings actions
  setTitle: (title: string) => void;
  setPitchView: (view: PitchView) => void;
  setPitchTheme: (theme: PitchTheme) => void;
  setTeamVisibility: (vis: TeamVisibility) => void;
  toggleZones: () => void;
  toggleRoles: () => void;
  setHomeKit: (kit: TeamKit) => void;
  setAwayKit: (kit: TeamKit) => void;
  setMatchFormat: (format: MatchFormat) => void;
  applyFormation: (team: 'home' | 'away', formationId: string) => void;
  flipVertical: () => void;
  resetBoard: () => void;

  // Tool actions
  setActiveTool: (tool: ToolType) => void;
  setStrokeColor: (color: string) => void;
  setStrokeWidth: (width: number) => void;
  setSelected: (sel: SelectedEntity) => void;
  setEditingPlayerId: (id: string | null) => void;
  setEditingTextId: (id: string | null) => void;

  // Entity mutations (live drag without polluting history)
  movePlayer: (id: string, x: number, y: number) => void;
  moveBall: (x: number, y: number) => void;
  moveProp: (id: string, x: number, y: number) => void;
  toggleBall: () => void;
  centerBall: () => void;

  // Entity CRUD (pushes history)
  updatePlayer: (id: string, patch: Partial<Omit<PlayerToken, 'id'>>) => void;
  addExtraPlayer: (team: TeamSide, customColor?: string, customTextColor?: string) => void;
  addProp: (kind: PropKind) => void;
  addDrawing: (item: DrawingItem) => void;
  updateDrawingLive: (id: string, updater: (d: DrawingItem) => DrawingItem) => void;
  updateDrawingText: (id: string, text: string) => void;
  updateSelectedDrawingColor: (color: string) => void;
  deleteSelected: () => void;
  deletePlayer: (id: string) => void;
  clearDrawings: () => void;

  // Storage actions
  saveCurrentTactic: (customTitle?: string) => void;
  loadTactic: (id: string) => void;
  deleteSavedTactic: (id: string) => void;
  importTacticJson: (jsonText: string) => boolean;
  exportTacticJson: () => string;

  // Toast/Status
  notify: (msg: string) => void;
  clearToast: () => void;
}

let toastTimer: number | undefined;

export const useBoardStore = create<BoardState>((set, get) => ({
  title: '经典竖版战术板',
  matchFormat: '11v11',
  homeFormation: '4-3-3',
  awayFormation: '4-2-3-1',
  pitchView: 'full',
  pitchTheme: 'classic',
  teamVisibility: 'both',
  showZones: false,
  showRoles: true,
  homeKit: KIT_PRESETS[0], // 经典白
  awayKit: KIT_PRESETS[1], // 曜石黑

  players: createInitialPlayers('4-3-3', '4-2-3-1', false),
  ball: { x: PITCH.CX, y: PITCH.CY },
  showBall: true,
  props: [],
  drawings: [],

  activeTool: 'select',
  strokeColor: '#FACC15',
  strokeWidth: 4,
  selected: null,
  editingPlayerId: null,
  editingTextId: null,

  past: [],
  future: [],

  savedTactics: loadSavedTactics(),
  statusMessage: '',
  toastMessage: null,

  getSnapshot: () => {
    const s = get();
    return cloneSnapshot({
      players: s.players,
      ball: s.ball,
      showBall: s.showBall,
      props: s.props,
      drawings: s.drawings,
    });
  },

  commitHistory: (prev) => {
    set((s) => ({
      past: [...s.past.slice(-(MAX_HISTORY - 1)), cloneSnapshot(prev)],
      future: [],
    }));
  },

  undo: () => {
    const s = get();
    if (s.past.length === 0) return;
    const previous = s.past[s.past.length - 1];
    const current = s.getSnapshot();
    set({
      ...cloneSnapshot(previous),
      past: s.past.slice(0, -1),
      future: [current, ...s.future.slice(0, MAX_HISTORY - 1)],
      selected: null,
    });
    get().notify('已撤销上一步操作');
  },

  redo: () => {
    const s = get();
    if (s.future.length === 0) return;
    const next = s.future[0];
    const current = s.getSnapshot();
    set({
      ...cloneSnapshot(next),
      past: [...s.past.slice(-(MAX_HISTORY - 1)), current],
      future: s.future.slice(1),
      selected: null,
    });
    get().notify('已重做操作');
  },

  setTitle: (title) => set({ title }),
  setPitchView: (pitchView) => set({ pitchView }),
  setPitchTheme: (pitchTheme) => set({ pitchTheme }),
  setTeamVisibility: (teamVisibility) => set({ teamVisibility }),
  toggleZones: () => set((s) => ({ showZones: !s.showZones })),
  toggleRoles: () => set((s) => ({ showRoles: !s.showRoles })),
  setHomeKit: (homeKit) => set({ homeKit }),
  setAwayKit: (awayKit) => set({ awayKit }),

  setMatchFormat: (format) => {
    const prev = get().getSnapshot();
    const defId = getDefaultFormationId(format);
    const vis = get().teamVisibility;
    const spreadHome = vis === 'home';
    const spreadAway = vis === 'away';
    const nextPlayers = [
      ...buildTeamPlayers('away', defId, spreadAway),
      ...buildTeamPlayers('home', defId, spreadHome),
    ];
    get().commitHistory(prev);
    set({
      matchFormat: format,
      homeFormation: defId,
      awayFormation: defId,
      players: nextPlayers,
      selected: null,
    });
    get().notify(`已切换为 ${format.replace('v', ' vs ')} 赛制`);
  },

  applyFormation: (team, formationId) => {
    const s = get();
    const prev = s.getSnapshot();
    const spreadFull =
      (team === 'home' && s.teamVisibility === 'home') ||
      (team === 'away' && s.teamVisibility === 'away');
    const kept = s.players.filter((p) => p.team !== team);
    const created = buildTeamPlayers(team, formationId, spreadFull);
    s.commitHistory(prev);
    set({
      players: [...kept, ...created],
      ...(team === 'home' ? { homeFormation: formationId } : { awayFormation: formationId }),
      selected: null,
    });
    s.notify(`${team === 'home' ? '主队' : '客队'}已套用阵型 ${formationId.replace(/^[57]-/, '')}`);
  },

  flipVertical: () => {
    const s = get();
    const prev = s.getSnapshot();
    const mirrorY = (y: number) => PITCH.FIELD_TOP + PITCH.FIELD_BOTTOM - y;
    s.commitHistory(prev);
    set({
      players: s.players.map((p) => ({ ...p, y: Math.round(mirrorY(p.y)) })),
      ball: { x: s.ball.x, y: Math.round(mirrorY(s.ball.y)) },
      props: s.props.map((pr) => ({ ...pr, y: Math.round(mirrorY(pr.y)) })),
      drawings: s.drawings.map((d) => {
        if (d.type === 'arrow' || d.type === 'dashed-arrow' || d.type === 'wavy-arrow') {
          return { ...d, y1: mirrorY(d.y1), y2: mirrorY(d.y2) };
        }
        if (d.type === 'curved-arrow') {
          return { ...d, y1: mirrorY(d.y1), cy: mirrorY(d.cy), y2: mirrorY(d.y2) };
        }
        if (d.type === 'zone-rect' || d.type === 'zone-ellipse') {
          return { ...d, y: mirrorY(d.y + d.height) };
        }
        if (d.type === 'freehand') {
          return { ...d, points: d.points.map((pt) => ({ x: pt.x, y: mirrorY(pt.y) })) };
        }
        if (d.type === 'text') {
          return { ...d, y: mirrorY(d.y) };
        }
        return d;
      }),
    });
    s.notify('已上下镜像翻转攻防方向');
  },

  resetBoard: () => {
    const s = get();
    const prev = s.getSnapshot();
    const spreadHome = s.teamVisibility === 'home';
    const spreadAway = s.teamVisibility === 'away';
    s.commitHistory(prev);
    set({
      players: [
        ...buildTeamPlayers('away', s.awayFormation, spreadAway),
        ...buildTeamPlayers('home', s.homeFormation, spreadHome),
      ],
      ball: { x: PITCH.CX, y: PITCH.CY },
      showBall: true,
      props: [],
      drawings: [],
      selected: null,
    });
    s.notify('已重置球场与阵型');
  },

  setActiveTool: (activeTool) => set({ activeTool }),
  setStrokeColor: (strokeColor) => {
    set({ strokeColor });
    // If a drawing is currently selected, update its color right away too
    const sel = get().selected;
    if (sel?.kind === 'drawing') {
      get().updateSelectedDrawingColor(strokeColor);
    }
  },
  setStrokeWidth: (strokeWidth) => set({ strokeWidth }),
  setSelected: (selected) => set({ selected }),
  setEditingPlayerId: (editingPlayerId) => set({ editingPlayerId }),
  setEditingTextId: (editingTextId) => set({ editingTextId }),

  movePlayer: (id, x, y) =>
    set((s) => ({
      players: s.players.map((p) => (p.id === id ? { ...p, x, y } : p)),
    })),

  moveBall: (x, y) => set({ ball: { x, y } }),

  moveProp: (id, x, y) =>
    set((s) => ({
      props: s.props.map((pr) => (pr.id === id ? { ...pr, x, y } : pr)),
    })),

  toggleBall: () => {
    const s = get();
    const prev = s.getSnapshot();
    s.commitHistory(prev);
    set({ showBall: !s.showBall });
  },

  centerBall: () => {
    const s = get();
    const prev = s.getSnapshot();
    s.commitHistory(prev);
    const y =
      s.pitchView === 'top-half'
        ? 300
        : s.pitchView === 'bottom-half'
          ? 860
          : PITCH.CY;
    set({ showBall: true, ball: { x: PITCH.CX, y }, selected: { kind: 'ball' } });
    s.notify('足球已放回球场中央');
  },

  updatePlayer: (id, patch) => {
    const s = get();
    const prev = s.getSnapshot();
    s.commitHistory(prev);
    set({
      players: s.players.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  },

  addExtraPlayer: (team, customColor, customTextColor) => {
    const s = get();
    const prev = s.getSnapshot();
    const sameTeamCount = s.players.filter((p) => p.team === team).length;
    const baseY =
      s.pitchView === 'top-half'
        ? 320
        : s.pitchView === 'bottom-half'
          ? 810
          : team === 'home'
            ? PITCH.CY + 120
            : team === 'away'
              ? PITCH.CY - 120
              : PITCH.CY;
    const occupied: Point[] = [
      ...s.players.map((p) => ({ x: p.x, y: p.y })),
      ...s.props.map((pr) => ({ x: pr.x, y: pr.y })),
      ...(s.showBall ? [s.ball] : []),
    ];
    const spot = findFreeSpot(PITCH.CX, baseY, occupied, 54);
    const newPlayer: PlayerToken = {
      id: uid('p'),
      team,
      number: String(sameTeamCount + 1),
      role: team === 'neutral' ? 'SUB' : 'CM',
      x: spot.x,
      y: spot.y,
      customColor,
      customTextColor,
    };
    s.commitHistory(prev);
    set({
      players: [...s.players, newPlayer],
      selected: { kind: 'player', id: newPlayer.id },
      activeTool: 'select',
    });
    s.notify('已添加球员棋子');
  },

  addProp: (kind) => {
    const s = get();
    const prev = s.getSnapshot();
    const baseY =
      s.pitchView === 'top-half'
        ? 340
        : s.pitchView === 'bottom-half'
          ? 800
          : PITCH.CY + 95;
    const occupied: Point[] = [
      ...s.players.map((p) => ({ x: p.x, y: p.y })),
      ...s.props.map((pr) => ({ x: pr.x, y: pr.y })),
      ...(s.showBall ? [s.ball] : []),
    ];
    const spot = findFreeSpot(PITCH.CX + 90, baseY, occupied, 52);
    const newProp: PitchProp = {
      id: uid('prop'),
      kind,
      x: spot.x,
      y: spot.y,
    };
    s.commitHistory(prev);
    set({
      props: [...s.props, newProp],
      selected: { kind: 'prop', id: newProp.id },
      activeTool: 'select',
    });
    s.notify(kind === 'wall' ? '已添加人墙道具' : '已添加训练标志桶');
  },

  addDrawing: (item) => {
    const s = get();
    const prev = s.getSnapshot();
    s.commitHistory(prev);
    set({
      drawings: [...s.drawings, item],
      selected: { kind: 'drawing', id: item.id },
    });
  },

  updateDrawingLive: (id, updater) =>
    set((s) => ({
      drawings: s.drawings.map((d) => (d.id === id ? updater(d) : d)),
    })),

  updateDrawingText: (id, text) => {
    const s = get();
    const prev = s.getSnapshot();
    s.commitHistory(prev);
    const trimmed = text.trim();
    if (!trimmed) {
      set({
        drawings: s.drawings.filter((d) => d.id !== id),
        selected: null,
      });
      return;
    }
    set({
      drawings: s.drawings.map((d) => (d.id === id && d.type === 'text' ? { ...d, text: trimmed } : d)),
    });
  },

  updateSelectedDrawingColor: (color) => {
    const s = get();
    if (s.selected?.kind !== 'drawing') return;
    const prev = s.getSnapshot();
    s.commitHistory(prev);
    const id = s.selected.id;
    set({
      drawings: s.drawings.map((d) => (d.id === id ? { ...d, color } : d)),
    });
  },

  deletePlayer: (id) => {
    const s = get();
    const prev = s.getSnapshot();
    s.commitHistory(prev);
    set({
      players: s.players.filter((p) => p.id !== id),
      selected: null,
      editingPlayerId: null,
    });
    s.notify('已移除球员棋子');
  },

  deleteSelected: () => {
    const s = get();
    const sel = s.selected;
    if (!sel) return;
    const prev = s.getSnapshot();
    s.commitHistory(prev);
    if (sel.kind === 'player') {
      set({ players: s.players.filter((p) => p.id !== sel.id), selected: null });
      s.notify('已移除选中球员');
    } else if (sel.kind === 'prop') {
      set({ props: s.props.filter((pr) => pr.id !== sel.id), selected: null });
      s.notify('已移除选中道具');
    } else if (sel.kind === 'drawing') {
      set({ drawings: s.drawings.filter((d) => d.id !== sel.id), selected: null });
      s.notify('已删除选中标注');
    } else if (sel.kind === 'ball') {
      set({ showBall: false, selected: null });
      s.notify('已隐藏足球');
    }
  },

  clearDrawings: () => {
    const s = get();
    if (s.drawings.length === 0) return;
    const prev = s.getSnapshot();
    s.commitHistory(prev);
    set({
      drawings: [],
      selected: s.selected?.kind === 'drawing' ? null : s.selected,
    });
    s.notify('已清空全部战术线条与标注');
  },

  saveCurrentTactic: (customTitle) => {
    const s = get();
    const finalTitle = (customTitle ?? s.title).trim() || '未命名战术';
    const entry: SavedTactic = {
      id: uid('tac'),
      title: finalTitle,
      updatedAt: Date.now(),
      matchFormat: s.matchFormat,
      homeFormation: s.homeFormation,
      awayFormation: s.awayFormation,
      pitchView: s.pitchView,
      pitchTheme: s.pitchTheme,
      teamVisibility: s.teamVisibility,
      showZones: s.showZones,
      homeKit: s.homeKit,
      awayKit: s.awayKit,
      snapshot: s.getSnapshot(),
    };
    const nextList = [entry, ...s.savedTactics.filter((t) => t.title !== finalTitle)];
    persistSavedTactics(nextList);
    set({ savedTactics: nextList, title: finalTitle });
    s.notify(`战术「${finalTitle}」已保存到本地`);
  },

  loadTactic: (id) => {
    const s = get();
    const target = s.savedTactics.find((t) => t.id === id);
    if (!target) return;
    const prev = s.getSnapshot();
    s.commitHistory(prev);
    set({
      title: target.title,
      matchFormat: target.matchFormat,
      homeFormation: target.homeFormation,
      awayFormation: target.awayFormation,
      pitchView: target.pitchView,
      pitchTheme: target.pitchTheme,
      teamVisibility: target.teamVisibility,
      showZones: target.showZones,
      homeKit: target.homeKit,
      awayKit: target.awayKit,
      ...cloneSnapshot(target.snapshot),
      selected: null,
    });
    s.notify(`已加载战术「${target.title}」`);
  },

  deleteSavedTactic: (id) => {
    const s = get();
    const nextList = s.savedTactics.filter((t) => t.id !== id);
    persistSavedTactics(nextList);
    set({ savedTactics: nextList });
    s.notify('已删除存档');
  },

  exportTacticJson: () => {
    const s = get();
    const payload: Omit<SavedTactic, 'id'> = {
      title: s.title,
      updatedAt: Date.now(),
      matchFormat: s.matchFormat,
      homeFormation: s.homeFormation,
      awayFormation: s.awayFormation,
      pitchView: s.pitchView,
      pitchTheme: s.pitchTheme,
      teamVisibility: s.teamVisibility,
      showZones: s.showZones,
      homeKit: s.homeKit,
      awayKit: s.awayKit,
      snapshot: s.getSnapshot(),
    };
    return JSON.stringify(payload, null, 2);
  },

  importTacticJson: (jsonText) => {
    try {
      const data = JSON.parse(jsonText) as Partial<SavedTactic>;
      if (!data.snapshot || !Array.isArray(data.snapshot.players)) {
        return false;
      }
      const s = get();
      const prev = s.getSnapshot();
      s.commitHistory(prev);
      set({
        title: data.title ?? '导入的战术',
        matchFormat: data.matchFormat ?? '11v11',
        homeFormation: data.homeFormation ?? '4-3-3',
        awayFormation: data.awayFormation ?? '4-2-3-1',
        pitchView: data.pitchView ?? 'full',
        pitchTheme: data.pitchTheme ?? 'classic',
        teamVisibility: data.teamVisibility ?? 'both',
        showZones: data.showZones ?? false,
        homeKit: data.homeKit ?? KIT_PRESETS[0],
        awayKit: data.awayKit ?? KIT_PRESETS[1],
        ...cloneSnapshot(data.snapshot),
        selected: null,
      });
      s.notify(`已导入战术「${data.title ?? '导入的战术'}」`);
      return true;
    } catch {
      return false;
    }
  },

  notify: (msg) => {
    window.clearTimeout(toastTimer);
    set({ statusMessage: msg, toastMessage: msg });
    toastTimer = window.setTimeout(() => {
      set({ toastMessage: null });
    }, 2400);
  },

  clearToast: () => set({ toastMessage: null }),
}));
