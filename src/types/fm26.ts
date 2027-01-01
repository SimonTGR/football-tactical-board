export type AppMode = 'fm26' | 'static';

export type MentalityLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type Scale5 = 1 | 2 | 3 | 4 | 5;

export type BoardMode = 'simulate' | 'ip' | 'oop' | 'morph';

export type OpponentFormationId =
  | '4-2-3-1'
  | '4-3-3'
  | '4-4-2'
  | '4-4-2-diamond'
  | '4-1-4-1'
  | '4-2-2-2'
  | '3-4-2-1'
  | '3-5-2'
  | '5-2-3'
  | '5-2-2-1'
  | '5-3-2'
  | '5-4-1';

export type TacticPresetId =
  | 'pne-possession'
  | 'pne-pragmatic'
  | 'pne-counter'
  | 'pne-breaker';

/**
 * 10 official FM26 positional strata.
 * Each player slot holds an independent IP group and OOP group because FM26
 * decouples In Possession and Out of Possession formations completely.
 */
export type SlotPositionGroup =
  | 'GK'
  | 'FB'
  | 'WB'
  | 'DC'
  | 'DM'
  | 'MC'
  | 'MLR'
  | 'AMLR'
  | 'AMC'
  | 'ST';

export interface RoleInstructionBinding {
  key: string;
  label: string;
  value: string;
}

export interface RoleDefinition {
  code: string;
  nameZh: string;
  shortZh?: string;
  nameEn: string;
  phase: 'ip' | 'oop';
  groups: SlotPositionGroup[];
  conditionNote?: string;
  traits: string[];
  /** Non-default role-inherent instructions locked by the role (rendered amber/orange). */
  lockedPIs: RoleInstructionBinding[];
  /** Default-value instructions locked/unavailable for this position or role (rendered muted grey with lock). */
  disabledPIs?: string[];
  /** Editable preset defaults pre-selected by the role. */
  presetPIs?: RoleInstructionBinding[];
  summary: string;
  keyAttrs: string[];
}

export interface Point {
  x: number;
  y: number;
}

export interface TacticalSlot {
  id: string;
  slotIndex: number; // 0..10
  slotLabel: string; // e.g. 门将, 左边翼卫, 左中卫, 拖后组织核心
  lineGroup: 'GK' | 'DEF' | 'MID' | 'ATT';
  ipPosGroup: SlotPositionGroup;
  ipPosLabel: string; // e.g. GK, WB(L), D(C), DM, AM(C), ST(C)
  ipRole: string; // Exact FM26 IP role code (e.g. BGK, BCB, AWB, DLP, SS, AP, DLF)
  ipPos: Point; // Normalized 0..1 x (left->right), y (0 = own goal bottom -> 1 = opp goal top)
  oopPosGroup: SlotPositionGroup;
  oopPosLabel: string; // e.g. GK, D(L), D(C), DM, AM(L), ST(C)
  oopRole: string; // Exact FM26 OOP role code (e.g. SK, HFB, WCB, SCB, SDM, PDM, TW, CFD)
  oopPos: Point;
  ipCustomPIs?: Record<string, string>;
  oopCustomPIs?: Record<string, string>;
}

/**
 * Complete 18 official FM26 In Possession Team Instruction cards
 * (verified verbatim against FM26 Simplified Chinese client screenshots).
 */
export interface InPossessionInstructions {
  passingDirectness: Scale5; // 1 极短传 | 2 尽量短传 | 3 标准 | 4 尽量直传 | 5 长传
  tempo: Scale5; // 1 极慢节奏 | 2 放慢节奏 | 3 标准 | 4 加快节奏 | 5 极快节奏
  timeWasting: 'less' | 'standard' | 'more'; // 拖延时间
  attackingTransition: 'hold' | 'standard' | 'counter'; // 进攻转换: 保持阵型 | 标准 | 防守反击
  attackingWidth: Scale5; // 1 大幅收缩 | 2 相对收缩 | 3 标准 | 4 相对拉开 | 5 大幅拉开
  playForSetPieces: 'keep' | 'set-pieces'; // 造定位球: 保持球权 | 造定位球
  creativeFreedom: 'disciplined' | 'balanced' | 'expressive'; // 创造力
  buildUpStrategy: 'play-through' | 'balanced' | 'bypass'; // 进攻启动战术
  goalKicks: 'short' | 'mixed' | 'long'; // 球门球
  gkDistribution:
    | 'balanced'
    | 'cb'
    | 'fb'
    | 'flanks'
    | 'playmaker'
    | 'tf'
    | 'over-def'; // 门将出球
  supportingRuns:
    | 'balanced'
    | 'overlap-l'
    | 'overlap-r'
    | 'overlap-both'
    | 'underlap-l'
    | 'underlap-r'
    | 'underlap-both'; // 支援跑动（套边/肋部）
  dribbling: 'discourage' | 'balanced' | 'encourage'; // 盘带
  progressThrough: 'balanced' | 'middle' | 'left' | 'right' | 'flanks'; // 向前推进
  passReception: 'feet' | 'balanced' | 'space'; // 接球
  patience: 'early-crosses' | 'standard' | 'work-box'; // 耐心
  shotsFromDistance: 'discourage' | 'balanced' | 'encourage'; // 远程轰门
  crossingStyle: 'balanced' | 'floated' | 'whipped' | 'low'; // 传中类型
  gkDistributionSpeed: 'slow' | 'balanced' | 'quick'; // 门将分球(速度)
}

/**
 * Complete 9 official FM26 Out of Possession Team Instruction cards
 * (verified verbatim against FM26 Simplified Chinese client screenshots).
 */
export interface OutOfPossessionInstructions {
  lineOfEngagement: 'low' | 'mid' | 'high'; // 遭遇线: 低位逼抢 | 中位逼抢 | 高位逼抢
  defensiveLine: Scale5; // 后防线: 1 大幅退守 | 2 更加靠后 | 3 标准 | 4 更加压上 | 5 大幅压上
  triggerPress: Scale5; // 触发紧逼: 1 大幅减少 | 2 减少紧逼 | 3 标准 | 4 更多紧逼 | 5 大幅增加
  defensiveTransition: 'regroup' | 'standard' | 'counter-press'; // 防守转换
  tackling: 'stay-on-feet' | 'standard' | 'get-stuck-in'; // 抢断
  crossEngagement: 'stop' | 'balanced' | 'invite'; // 传中防御
  pressingTrap: 'inside' | 'balanced' | 'outside'; // 压迫陷阱
  preventShortGk: boolean; // 门将短传出球 (干扰)
  defensiveLineBehaviour: 'step-up' | 'balanced' | 'drop-off'; // 后防线行为
}

/**
 * FM26 abolished the separate "In Transition" tab — everything lives cleanly in IP + OOP.
 */
export interface TeamInstructions {
  inPossession: InPossessionInstructions;
  outOfPossession: OutOfPossessionInstructions;
}

export interface TacticConfig {
  id: TacticPresetId;
  name: string;
  shortName: string;
  badge: string;
  tagline: string;
  ipFormationName: string; // e.g. 3-2-4-1 (翼卫版)
  oopFormationName: string; // e.g. 5-2-3 / 5-2-2-1 高位压迫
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

export type SimLoopMode = 'attack' | 'phase' | 'full';

export interface OpponentChangeDiff {
  category: '心态' | '无球阵型' | '持球角色' | '无球角色' | '持球指令' | '无球指令';
  label: string;
  detail: string;
}

export interface MatchupAdvice {
  recommendedPresetId: TacticPresetId;
  headline: string;
  midfieldBattle: string;
  buildupBattle: string;
  flankRisk: '低' | '中' | '高';
  counterThreat: '低' | '中' | '高';
  autoChangesSummary: OpponentChangeDiff[];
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
      outOfPossession?: Partial<OutOfPossessionInstructions>;
    };
  };
}

export type OpponentBlockHeight = 'high' | 'mid' | 'low';

/**
 * Canonical FM26 AI high-press geometry family used internally by the 2D simulator.
 * Each opponent formation maps to ONE authentic default high-press behavior
 * (no speculative multi-scheme selector clutter).
 */
export type HighPressModelId =
  | 'mirror-m2m'      // 5-2-3 / 3-4-2-1 镜像 10v10 人盯人（唯一自由人是 BGK）
  | 'box-shadow'      // 4-2-3-1 / 4-1-4-1 / 5-2-2-1 前场弧线压迫 + 第三人脱困
  | 'front-m2m'       // 4-3-3 / 4-4-2 / 4-2-2-2 / 4-4-2 菱形 前场紧逼（BGK 自由人/绕边）
  | 'midfield-screen'; // 5-3-2 / 3-5-2 / 5-4-1 双锋/单锋封腰 + 中场横向挤压

export interface Fm26OppositionInstruction {
  targetPos: string; // e.g. 'AM(C) 前腰', 'AM(L/R) 双边锋'
  tightMarking?: '始终' | '从不';
  triggerPress?: '始终' | '从不';
  tackling?: '凶狠' | '正常' | '谨慎';
  showOntoFoot?: '弱势脚' | '左脚' | '右脚';
  reason: string;
}

export interface CoverShadowOverlay {
  from: Point;
  toward: Point;
  length?: number;
  halfAngleDeg?: number;
  label?: string;
  tone?: 'away' | 'home';
}

export interface PitchOiBadge {
  awayIdx: number;
  text: string;
}

export interface SpaceZoneOverlay {
  center: Point;
  rx: number;
  ry: number;
  label: string;
  tone?: 'emerald' | 'amber' | 'sky';
  labelPos?: 'center' | 'top' | 'bottom';
}

export interface SecondaryPassArrow {
  from: Point;
  to: Point;
  stepBadge?: string;
  curved?: boolean;
  dashed?: boolean;
}

export type SimPhaseId =
  | 'buildup'
  | 'progression'
  | 'finishing'
  | 'oop-transition'
  | 'our-high-press';

export interface SimFrame {
  id: string;
  phase: SimPhaseId;
  phaseLabel: string;
  stepInPhase: number; // 1..4
  phaseTotalSteps: number; // 3 or 4
  liveShapeBadge: string; // e.g. "实时推进态 3-1-5-1"
  restDefenceNote: string; // e.g. "余防 3+1（DLP 单枢轴）"
  durationMs: number;
  commentary: string;
  subHint: string;
  isOopPhase: boolean;
  homePos: Point[];
  awayPos: Point[];
  ball: Point;
  passArrow?: { from: Point; to: Point; dashed?: boolean; curved?: boolean; stepBadge?: string };
  secondaryArrows?: SecondaryPassArrow[];
  runArrows?: { from: Point; to: Point }[];
  pressVectors?: { from: Point; to: Point; label?: string; tone?: 'away' | 'home' }[];
  coverShadows?: CoverShadowOverlay[];
  spaceZones?: SpaceZoneOverlay[];
  oiBadges?: PitchOiBadge[];
  highlightBoxIndices?: number[];
  pressTarget?: Point;
  isShot?: boolean;
}

// ==================== PURE STATIC TACTICAL BOARD TYPES ====================

export type StaticFormationId =
  | '3-4-2-1'
  | '5-2-3'
  | '5-2-2-1'
  | '4-2-3-1'
  | '4-3-3'
  | '4-4-2'
  | '4-4-2-diamond'
  | '3-5-2'
  | '5-3-2'
  | '4-1-4-1'
  | '4-2-4';

export type StaticBoardTool = 'drag' | 'pass' | 'run' | 'defend';

export interface StaticToken {
  id: string;
  team: 'home' | 'away';
  index: number;
  code: string;
  labelZh: string;
  pos: Point;
  isGk?: boolean;
}

export interface StaticArrow {
  id: string;
  kind: 'pass' | 'run' | 'defend';
  from: Point;
  to: Point;
}
