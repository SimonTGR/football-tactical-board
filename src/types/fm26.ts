export type MentalityLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type Scale5 = 1 | 2 | 3 | 4 | 5;
export type Scale3 = 1 | 2 | 3;
export type Scale4 = 1 | 2 | 3 | 4;

export type BoardMode = 'simulate' | 'ip' | 'oop' | 'morph';

export type OpponentFormationId = '4-2-3-1' | '4-3-3' | '4-4-2' | '3-5-2' | '5-3-2';

export type TacticPresetId =
  | 'pne-possession'
  | 'pne-pragmatic'
  | 'pne-counter'
  | 'pne-breaker';

export type PositionGroup = 'GK' | 'CB' | 'WCB' | 'DM' | 'AM' | 'WIDE' | 'ST';

export interface RoleDefinition {
  code: string;
  nameZh: string;
  nameEn: string;
  phase: 'ip' | 'oop';
  groups: PositionGroup[];
  summary: string;
}

export interface Point {
  x: number;
  y: number;
}

export interface TacticalSlot {
  id: string;
  slotIndex: number; // 0..10
  slotLabel: string; // e.g. 门将, 左边中卫, 左后腰, 左肋前腰
  group: PositionGroup;
  ipPosLabel: string; // e.g. GK, DCL, DM(L), AMC(L)
  ipRole: string; // e.g. SK, WCB, BPD, DLP, AP, W, AF
  ipPos: Point; // Normalized 0..1 x (left->right), y (0 = own goal bottom -> 1 = opp goal top)
  oopPosLabel: string; // e.g. GK, DL, DML, ML
  oopRole: string; // e.g. LHK, SWCB, CCB, SDM, TW, PM, CO
  oopPos: Point; // Normalized 0..1 x, y (0 = own goal bottom -> 1 = opp goal top)
}

export interface InPossessionInstructions {
  passingDirectness: Scale5; // 1 极短 -> 5 长传
  tempo: Scale5; // 1 极慢 -> 5 极快
  width: Scale5; // 1 极窄 -> 5 极宽
  playOutOfDefence: boolean;
  workBallIntoBox: boolean;
  focusThroughMiddle: boolean; // 重点肋部/中路渗透
  overlapWings: boolean; // 边路套上
  lowCrosses: boolean; // 低平球传中
  beMoreExpressive: boolean; // 鼓励自由发挥
}

export interface TransitionInstructions {
  onLoss: 'counter-press' | 'regroup'; // 丢球反抢 / 重整阵型
  onWin: 'counter' | 'hold-shape'; // 立即反击 / 保持阵型
  gkDistribution: 'cb' | 'dm' | 'long-counter'; // 短传中卫 / 传给后腰 / 快发反击
}

export interface OutOfPossessionInstructions {
  lineOfEngagement: Scale3; // 1 低位 / 2 中位 / 3 高位逼抢
  defensiveLine: Scale4; // 1 低位 / 2 标准 / 3 高位 / 4 极高
  triggerPress: Scale4; // 1 更少 / 2 标准 / 3 更频繁 / 4 极限压迫
  preventShortGk: boolean; // 紧逼对方门将短传
  trapOutside: boolean; // 引导向边路（锁死中路肋部）
  stepUpMore: boolean; // 主动造越位上抢
}

export interface TeamInstructions {
  inPossession: InPossessionInstructions;
  transition: TransitionInstructions;
  outOfPossession: OutOfPossessionInstructions;
}

export interface TacticConfig {
  id: TacticPresetId;
  name: string;
  shortName: string;
  badge: string;
  tagline: string;
  ipFormationName: string; // e.g. 3-2-4-1
  oopFormationName: string; // e.g. 4-4-2 / 5-4-1 / 5-3-2
  mentality: MentalityLevel;
  philosophy: string;
  whenToUse: string;
  instructions: TeamInstructions;
  slots: TacticalSlot[];
}

export interface OpponentPlayer {
  id: string;
  slotIndex: number;
  role: string;
  roleZh: string;
  /** Normalized x (0..1 left->right), y (0 = home goal bottom .. 1 = away goal top) */
  basePos: Point;
  pressPos: Point;
  defendPos: Point;
}

export interface OpponentFormation {
  id: OpponentFormationId;
  label: string;
  styleTag: string;
  summary: string;
  players: OpponentPlayer[];
}

export interface MatchupAdvice {
  recommendedPresetId: TacticPresetId;
  headline: string;
  midfieldBattle: string; // e.g. "4v2 魔方压制"
  buildupBattle: string; // e.g. "3+2 破双前锋逼抢"
  flankRisk: '低' | '中' | '高';
  counterThreat: '低' | '中' | '高';
  keyPoints: {
    title: string;
    detail: string;
    tag: '进攻破局' | '防守要点' | '角色微调';
  }[];
  prestonTip: string;
  quickApplyLabel: string;
  quickAdjustments: {
    mentality?: MentalityLevel;
    oopFormationOverride?: TacticPresetId;
    roleOverrides?: Record<number, { ipRole?: string; oopRole?: string }>;
    instructionPatch?: {
      inPossession?: Partial<InPossessionInstructions>;
      transition?: Partial<TransitionInstructions>;
      outOfPossession?: Partial<OutOfPossessionInstructions>;
    };
  };
}

export type SimPhaseId = 'buildup' | 'progression' | 'finishing' | 'oop-transition';

export interface SimFrame {
  id: string;
  phase: SimPhaseId;
  phaseLabel: string;
  durationMs: number;
  commentary: string;
  subHint: string;
  isOopPhase: boolean;
  /** 11 home normalized positions (x: 0..1, y: 0=bottom goal .. 1=top goal) */
  homePos: Point[];
  /** 11 away normalized positions */
  awayPos: Point[];
  ball: Point;
  /** Optional tactical highlight overlays active in this frame */
  passArrow?: { from: Point; to: Point; dashed?: boolean; curved?: boolean };
  runArrows?: { from: Point; to: Point }[];
  highlightBoxIndices?: number[]; // Home player indices forming tactical polygon (e.g. box midfield)
  pressTarget?: Point; // Pulsing press ring on ball carrier during OOP
  isShot?: boolean;
}
