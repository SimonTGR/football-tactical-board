import type {
  Fm26OppositionInstruction,
  HighPressSchemeId,
  InPossessionInstructions,
  OpponentBlockHeight,
  OpponentFormationId,
  OutOfPossessionInstructions,
  TacticConfig,
  TacticPresetId,
} from '../types/fm26';
import { MATCHUP_GUIDES, OPPONENT_FORMATIONS } from './opponents';
import { cloneTactic, PRESTON_TACTICS } from './prestonTactics';

export interface HighPressSchemeMeta {
  id: HighPressSchemeId;
  code: string;
  shortLabel: string;
  name: string;
  family: 'back4' | 'back5';
  masters: string;
  mechanism: string;
  vulnerability: string;
  prestonCounterTitle: string;
  prestonCounterDetail: string;
  buildupTag: string;
  fm26ReplicateTip: string;
}

export const HIGH_PRESS_SCHEMES: Record<HighPressSchemeId, HighPressSchemeMeta> = {
  'box-shadow': {
    id: 'box-shadow',
    code: 'P2',
    shortLabel: '盒压·影子',
    name: '4 人逼抢盒 + 弧线影子遮挡 + 单侧倾轧',
    family: 'back4',
    masters: '斯洛特（利物浦）/ 弗里克 / 阿隆索',
    mechanism:
      '前腰与中场先盯死我方双后腰；球分一侧边中卫瞬间，前腰/中锋弧线冲抢并用身体影子（Cover Shadow）封死回传后腰的线路，全队整体向有球侧压缩，后场始终留 +1 空闲中卫看防中锋。',
    vulnerability:
      '① 遮挡者前冲后其身后防区真空，可越层直塞打第三人配合（A→B→C）；② 全队大幅向球侧倾轧后，弱侧边翼卫身前形成整片无人区。',
    prestonCounterTitle: '保 3-2-4-1 双腰底座：越过影子找第三人 + BGK 换边',
    prestonCounterDetail:
      '坚决保留 DLP + DM 双后腰不盲目上 BBM！持球中卫 BCB 跳过被遮挡的后腰，直接贴地硬球穿透找回撤的 AP/DLF（第二人），一脚回做给解套面向球门的 DLP（第三人），或回敲 BGK 顺足斜长传打弱侧空位 AWB。',
    buildupTag: '越过影子打第三人 / 换边',
    fm26ReplicateTip:
      'FM26 实机设「进攻启动：穿透压迫」+「球门球：短传找中后卫」+「接球：平衡」，让 BGK 与双腰稳定制造第三人三角。',
  },
  'm2m-6': {
    id: 'm2m-6',
    code: 'P1',
    shortLabel: '6人人盯人',
    name: '三线压缩 6 人+ 全员人盯人压迫',
    family: 'back4',
    masters: '伊劳拉（伯恩茅斯）/ 孔帕尼（拜仁）',
    mechanism:
      '三条线压在 30 米内同步前顶，前锋 + 边前卫 + 双中场组成 6 人压迫小组 1v1 贴死我方三中卫、双后腰与翼卫，后卫线压到中线几乎不留保护中卫。',
    vulnerability:
      '门将 BGK 是全场唯一不被盯的 +1 自由人，且对手高位防线身后暴露出 40 米无补防大草皮，前场随时形成 3v3 速度对决。',
    prestonCounterTitle: '门将 BGK 变自由人，越过 6 人圈直击 40 米身后',
    prestonCounterDetail:
      '拒绝在被贴死的双腰脚下硬倒脚！保持 3-2-4-1 吸住对方 6 人压迫圈，前锋切 CHF、指令切「接球：多传空当」+「加快节奏」，由 BGK 或 BCB 一脚打越过防线直找高速前插的 CHF 与 SS。',
    buildupTag: 'BGK 越过 6 人圈打身后',
    fm26ReplicateTip:
      'FM26 实机一旦看到后腰拿球就被贴身抢断，立刻切「接球：多传空当」+「节奏：加快」+「前锋 CHF」，必要时进攻启动切「越过压迫」。',
  },
  'fb-jump': {
    id: 'fb-jump',
    code: 'P3',
    shortLabel: '边卫跳防',
    name: '边锋斜压边中卫 + 同侧边后卫长距跳防翼卫',
    family: 'back4',
    masters: '阿尔特塔（阿森纳）/ 纳格尔斯曼',
    mechanism:
      '球发向我方边中卫时，对手强侧边锋内收斜抢边中卫，同侧边后卫弃守四后卫防线直接扑上 30 米贴死我方边翼卫，瞬间掐断边路安全出口。',
    vulnerability:
      '跳防边后卫离开本位 30 米后，其原本镇守的边肋身后完全真空，且对方防线横移后弱侧边路缺乏保护。',
    prestonCounterTitle: 'AWB 诱出跳防边卫，SS/CHF 反斜插其身后真空',
    prestonCounterDetail:
      '双腰留守 3-2 底座稳控，左侧 AWB 故意贴线接应把对手右后卫从防线里拉出来；瞬间由左肋前腰 SS 或前锋 CHF 反向斜插对方边后卫留下的边肋真空吃直塞或过顶球！',
    buildupTag: '反打跳防边卫身后真空',
    fm26ReplicateTip:
      'FM26 实机保持「宽度：相对拉开」把对方边后卫扯远，配「接球：多传空当」+ 左侧 AWB/SS 反跑拉扯边中卫结合部。',
  },
  'wb-jump': {
    id: 'wb-jump',
    code: 'P4',
    shortLabel: '翼卫跳防',
    name: '五后卫边翼卫弹簧跳防 + 三中卫集体侧滑',
    family: 'back5',
    masters: '阿莫林（葡体/曼联）/ 格拉斯纳（水晶宫）',
    mechanism:
      '前场三人先 3v3 锁死我方三中卫；一旦分球边路，对手同侧翼卫立刻跨线扑抢我方翼卫，身后三中卫集体侧滑（强侧边中卫拉去补边卫位、弱侧翼卫内收变临时四后卫）。',
    vulnerability:
      '① 强侧边中卫被迫拉边补位瞬间，其原本镇守的肋部出现撕裂口；② 连续横移侧滑下，弱侧边线极难兼顾。',
    prestonCounterTitle: '破侧滑缝隙：CHF 斜插肋部裂口 + BGK 大范围换边',
    prestonCounterDetail:
      '保持 3-2-4-1 稳固双腰防止被五后卫反击三叉戟偷袭！诱导对方翼卫前扑与边中卫侧滑后，一脚斜塞直捅肋部裂口找 CHF，或经由 BGK/DLP 迅速大范围转移打弱侧无人盯防的边翼卫。',
    buildupTag: '破翼卫跳防侧滑裂口',
    fm26ReplicateTip:
      'FM26 实机对五后卫高位切忌用 DLF 回撤挤中路！前锋必用 CHF 拉扯边中卫缝隙，双腰用 DLP + DM 保 3+2 余防。',
  },
  'wcb-jump': {
    id: 'wcb-jump',
    code: 'P5',
    shortLabel: '中卫跳防',
    name: '外侧边中卫跨线紧跟跳防（亚特兰大式人盯人）',
    family: 'back5',
    masters: '加斯佩里尼（亚特兰大）/ 尤里奇',
    mechanism:
      '比翼卫跳防更极端：只要我方 10 号位（AP）或中锋回撤要球，对手外侧边中卫（SWCB）直接跨过中线死跟贴防，全场用 1v1 身体对抗绞杀传控。',
    vulnerability:
      '一旦外侧边中卫被带过中线，对方五后卫的禁区肋部直接出现巨大门洞，且失去横向补防层次。',
    prestonCounterTitle: '反向牵制诱出 SWCB，SS + CHF 直插空门走廊',
    prestonCounterDetail:
      '绝不在背身区域与对方肌肉中卫缠斗！让 AP 主动回撤中圈把对方 SWCB 诱离防线，瞬间由 SS 与 CHF 同步高速反插其留下的肋部真空，配「鼓励盘带」与「多传空当」惩罚人盯人！',
    buildupTag: '诱 SWCB 离位打肋部空门',
    fm26ReplicateTip:
      'FM26 实机遇到贴身人盯人强队，开启「盘带：鼓励」+「接球：多传空当」+「节奏：加快」，靠 1v1 过人与无球反跑打穿兑子。',
  },
  'inzaghi-rotate': {
    id: 'inzaghi-rotate',
    code: 'P6',
    shortLabel: '中场轮转',
    name: '5-3-2 双锋影子封腰 + 三中场区域轮转压迫',
    family: 'back5',
    masters: '小因扎吉（国际米兰）',
    mechanism:
      '双前锋站位卡死我方双后腰传球线，三中场中的强侧 8 号斜扑我方边中卫，拖后单腰横移护肋，同侧翼卫顶死我方翼卫，中路极厚且阵型极紧凑。',
    vulnerability:
      '三中场虽厚但横向覆盖有极限，一旦球权连续两次完成强弱侧大范围转移，对手弱侧单翼卫立刻陷入 1v2 绝境。',
    prestonCounterTitle: '双 AWB 极限宽度 + 两翼大范围转移撕扯三中场',
    prestonCounterDetail:
      '绝不在中路和三中场硬碰硬！双翼卫全部升级 AWB、宽度拉到「大幅拉开」、推进切「两翼」；由 BGK + DLP + WCB 连续大范围换边拉爆对方三中场横移体能，强吃弱侧单翼卫！',
    buildupTag: '绕开中路轮转转移两翼',
    fm26ReplicateTip:
      'FM26 实机切「宽度：大幅拉开」+「推进：两翼」+「双 AWB」+「两侧套边」，让 DLP 用斜长传把对方 5-3-2 扯成碎片。',
  },
};

export const BACK4_OPPONENTS = new Set<OpponentFormationId>([
  '4-2-3-1',
  '4-3-3',
  '4-4-2',
  '4-4-2-diamond',
  '4-1-4-1',
  '4-2-2-2',
]);

export function isBackFiveOpponent(id: OpponentFormationId): boolean {
  return !BACK4_OPPONENTS.has(id);
}

export function getSchemesForOpponent(id: OpponentFormationId): HighPressSchemeMeta[] {
  const ids: HighPressSchemeId[] = isBackFiveOpponent(id)
    ? ['wb-jump', 'wcb-jump', 'inzaghi-rotate']
    : ['box-shadow', 'm2m-6', 'fb-jump'];
  return ids.map((k) => HIGH_PRESS_SCHEMES[k]);
}

export function getDefaultBlockForOpponent(id: OpponentFormationId): OpponentBlockHeight {
  switch (id) {
    case '4-2-3-1':
    case '4-3-3':
    case '4-2-2-2':
    case '3-4-2-1':
    case '5-2-3':
    case '4-4-2-diamond':
      return 'high';
    case '4-4-2':
    case '3-5-2':
    case '5-2-2-1':
      return 'mid';
    case '4-1-4-1':
    case '5-3-2':
    case '5-4-1':
      return 'low';
  }
}

export function getDefaultSchemeForOpponent(id: OpponentFormationId): HighPressSchemeId {
  switch (id) {
    case '4-2-3-1':
    case '4-1-4-1':
      return 'box-shadow';
    case '4-3-3':
      return 'fb-jump';
    case '4-4-2':
    case '4-2-2-2':
    case '4-4-2-diamond':
      return 'm2m-6';
    case '5-2-3':
    case '3-4-2-1':
    case '5-2-2-1':
      return 'wb-jump';
    case '5-3-2':
    case '3-5-2':
    case '5-4-1':
      return 'inzaghi-rotate';
  }
}

export const BLOCK_HEIGHT_META: Record<
  OpponentBlockHeight,
  { label: string; short: string; desc: string }
> = {
  high: {
    label: '高位逼抢',
    short: '高位',
    desc: '对手压至我方后场 35 米展开现代压迫，我方优先保 3-2-4-1 双腰出球与反打身后空间',
  },
  mid: {
    label: '中位封锁',
    short: '中位',
    desc: '对手收在中圈至 30 米区之间，我方可择机放出 BBM 演化 3-1-5-1 制造中路过载',
  },
  low: {
    label: '低位收缩',
    short: '低位',
    desc: '对手全员深缩禁区铁桶大巴，我方切 2-2-5-1（OCB+IWB+DM）配无球 5-2-3 高位反抢围城',
  },
};

/**
 * Authentic FM26 Opposition Instructions (针对性指令 — 对应游戏内四列:
 * 贴身防守 | 触发紧逼 | 铲抢 | 迫使使用弱势脚/特定脚) for all 12 opponent formations.
 */
const BASE_OI_BY_FORMATION: Record<OpponentFormationId, Fm26OppositionInstruction[]> = {
  '4-2-3-1': [
    {
      targetPos: 'AM(C) 前腰',
      tightMarking: '始终',
      triggerPress: '始终',
      tackling: '凶狠',
      showOntoFoot: '弱势脚',
      reason: '切断对手 10 号转身接球与给双边锋送直塞的枢纽',
    },
    {
      targetPos: 'AM(L/R) 双边锋',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '逆足边锋逼向外线/弱势脚，消除内切弧线射门威胁',
    },
    {
      targetPos: 'DM 拖后发牌腰',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '限制其从容抬头长传转移，配合我方高位压迫制造失误',
    },
  ],
  '4-3-3': [
    {
      targetPos: 'DM 单后腰',
      tightMarking: '始终',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '4-3-3 出球总开关！掐死单后腰即可让前后场彻底脱节',
    },
    {
      targetPos: 'AM(L/R) 内锋三叉戟',
      tightMarking: '从不',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '禁紧贴防被速度生吃，逼向边线弱势脚配合 CWCB 协防',
    },
    {
      targetPos: 'CM 组织型中前卫',
      triggerPress: '始终',
      tackling: '凶狠',
      reason: '打乱其肋部撞墙节奏，削弱强队中场控球稳定性',
    },
  ],
  '4-4-2': [
    {
      targetPos: 'M(L/R) 双边前卫',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '封堵 45° 传中起球点，切断给双前锋喂高空球的生命线',
    },
    {
      targetPos: 'CM 主力出球中场',
      triggerPress: '始终',
      tackling: '凶狠',
      reason: '向平行双中场施压，迫使其仓促回传或盲目开大脚',
    },
    {
      targetPos: 'ST 支点/站桩锋',
      tightMarking: '始终',
      showOntoFoot: '弱势脚',
      reason: '干扰其背身停球摆渡，由居中 SCB 贴身对抗限制做墙',
    },
  ],
  '4-4-2-diamond': [
    {
      targetPos: 'AM(C) 菱形顶端前腰',
      tightMarking: '始终',
      triggerPress: '始终',
      tackling: '凶狠',
      reason: '菱形唯一进攻大脑，死锁后对手双前锋立刻断粮',
    },
    {
      targetPos: 'D(L/R) 双助攻边后卫',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '菱形唯一宽度来源，逼其回传中路落入我方中场包围圈',
    },
    {
      targetPos: 'DM 菱形底端后腰',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '干扰第一脚向前出球，阻断中路撞墙推进',
    },
  ],
  '4-1-4-1': [
    {
      targetPos: 'DM 屏障单后腰',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '逼迫对手在低位由防反发起点出现出球失误',
    },
    {
      targetPos: 'M(L/R) 反击边前卫',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '限制丢球后沿边线带球推反击的速度通道',
    },
    {
      targetPos: 'ST(C) 孤立单箭头',
      tightMarking: '始终',
      showOntoFoot: '弱势脚',
      reason: '阻止其背身护球等队友压上，第一时间回收二次球',
    },
  ],
  '4-2-2-2': [
    {
      targetPos: 'AM(CL/CR) 双肋前腰',
      tightMarking: '始终',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '红牛系 4-2-2-2 核心传球节点，封死转身即可拆解中路撞墙',
    },
    {
      targetPos: 'ST(L/R) 快马双锋',
      tightMarking: '从不',
      showOntoFoot: '弱势脚',
      reason: '低位防反切忌紧贴快马被一脚过，保持身位防直塞身后',
    },
    {
      targetPos: 'D(L/R) 套上边后卫',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '限制其外线套上提供宽度支援',
    },
  ],
  '3-4-2-1': [
    {
      targetPos: 'WB(L/R) 双边翼卫',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '镜像局决胜边路！压迫对手翼卫起球与推进线路',
    },
    {
      targetPos: 'AM(CL/CR) 双 10 号',
      tightMarking: '始终',
      triggerPress: '始终',
      tackling: '凶狠',
      reason: '不给对方肋部双前腰在夹缝中轻松转身直塞的时间',
    },
    {
      targetPos: 'DM 拖后节拍器',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '破坏对手横向调度，打乱其 3-2 出球节奏',
    },
  ],
  '3-5-2': [
    {
      targetPos: 'WB(L/R) 双边翼卫',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '3-5-2 全队唯一边路起球点，必须持续紧逼防传中',
    },
    {
      targetPos: 'DM 拖后单后腰',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '切断三中场向两翼转移的大范围斜长传源头',
    },
    {
      targetPos: 'ST 双锋组合',
      tightMarking: '始终',
      showOntoFoot: '弱势脚',
      reason: '限制双锋互相做墙二过一，阻止背身护球',
    },
  ],
  '5-2-3': [
    {
      targetPos: 'AM(L/R) 逆足双边锋',
      tightMarking: '从不',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '切忌紧贴快马边锋被转身抹过，始终压迫并逼走弱势脚防内切',
    },
    {
      targetPos: 'WB(L/R) 助攻边翼卫',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '阻止翼卫与边锋在边路形成叠瓦 2v1 下底传中',
    },
    {
      targetPos: 'DM 拖后出球后腰',
      triggerPress: '始终',
      tackling: '凶狠',
      reason: '5-2-3 中路仅双腰，重压其出球点极易夺回前场球权',
    },
  ],
  '5-2-2-1': [
    {
      targetPos: 'AM(CL/CR) 双内收前腰',
      tightMarking: '始终',
      triggerPress: '始终',
      tackling: '凶狠',
      reason: '5-2-2-1 反击生命线全在双 10 号转身直塞，必须贴身锁死',
    },
    {
      targetPos: 'WB(L/R) 边翼卫',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '防止其低位解围后沿边线带球突进缓解压力',
    },
    {
      targetPos: 'DM 双后腰出球手',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '配合无球 5-2-3 高位反抢把对手死死按在禁区 30 米内',
    },
  ],
  '5-3-2': [
    {
      targetPos: 'WB(L/R) 双翼卫',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '掐断铁桶 5-3-2 由守转攻的边路出球通道',
    },
    {
      targetPos: 'ST(L/R) 反击双前锋',
      tightMarking: '始终',
      showOntoFoot: '弱势脚',
      reason: '贴身干扰其争顶摆渡，防止对手大脚长传打成双锋快反',
    },
    {
      targetPos: 'DM 居中拖后腰',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '破坏对手抢断后第一脚斜长传找前锋的调度',
    },
  ],
  '5-4-1': [
    {
      targetPos: 'ST(C) 唯一反击单锋',
      tightMarking: '始终',
      tackling: '凶狠',
      showOntoFoot: '弱势脚',
      reason: '全场唯一反击支点，死缠烂打彻底断绝对手长传偷鸡',
    },
    {
      targetPos: 'M(L/R) 边中场',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '封堵其抢断后第一时间沿边线带球反击的通道',
    },
    {
      targetPos: 'D(C) 出球中卫',
      triggerPress: '始终',
      showOntoFoot: '弱势脚',
      reason: '配合无球 5-2-3 高位围抢逼其仓促盲目解围，回收球权继续围城',
    },
  ],
};

export function getOppositionInstructions(
  opponentId: OpponentFormationId,
  blockHeight: OpponentBlockHeight,
  scheme: HighPressSchemeId
): Fm26OppositionInstruction[] {
  const base = BASE_OI_BY_FORMATION[opponentId].map((item) => ({ ...item }));
  if (blockHeight === 'high') {
    if (scheme === 'fb-jump' || scheme === 'wb-jump') {
      base.push({
        targetPos: isBackFiveOpponent(opponentId) ? 'D(CL/CR) 侧滑边中卫' : 'D(L/R) 跳防边后卫',
        triggerPress: '始终',
        showOntoFoot: '弱势脚',
        reason: '一旦我方抢回球权立刻向刚压上的边卫施压，防止其快速落位',
      });
    } else if (scheme === 'm2m-6' || scheme === 'wcb-jump') {
      base.push({
        targetPos: 'GK 对手门将',
        triggerPress: '始终',
        showOntoFoot: '弱势脚',
        reason: '对高位人盯人球队同步压迫门将出球，逼其仓促开大脚送回球权',
      });
    }
  }
  return base;
}

export interface DynamicMatchupBrief {
  headline: string;
  midfieldBattle: string;
  buildupBattle: string;
  flankRisk: '低' | '中' | '高';
  counterThreat: '低' | '中' | '高';
  keyPoints: {
    title: string;
    detail: string;
    tag: '进攻破局' | '防守要点' | '破逼抢';
  }[];
  prestonTip: string;
  fm26ReplicateNote: string;
  oppositionInstructions: Fm26OppositionInstruction[];
}

/**
 * Resolves the exact zero-conflict FM26 TacticConfig for ANY combination of:
 *   12 opponent formations × 3 defensive block heights (high / mid / low) × 6 modern high-press schemes.
 */
export function resolveDynamicMatchupTactic(
  opponentId: OpponentFormationId,
  blockHeight: OpponentBlockHeight,
  highPressScheme: HighPressSchemeId
): { nextPresetId: TacticPresetId; nextTactic: TacticConfig } {
  const isBack5 = isBackFiveOpponent(opponentId);
  const guide = MATCHUP_GUIDES[opponentId];

  // ==================== CASE 1: LOW BLOCK (铁桶大巴 → 统一升级破大巴 2-2-5-1 + 无球 5-2-3 高位反抢) ====================
  if (blockHeight === 'low') {
    const nextTactic = cloneTactic(PRESTON_TACTICS['pne-breaker']);
    const ip = nextTactic.instructions.inPossession;
    const oop = nextTactic.instructions.outOfPossession;

    // Right flank: OCB + IWB + DM (guaranteed 5 rest defenders, zero overlap!)
    nextTactic.slots[3].ipRole = 'OCB';
    nextTactic.slots[4].ipRole = 'DLP';
    nextTactic.slots[5].ipRole = 'DM';
    nextTactic.slots[6].ipRole = 'AWB';
    nextTactic.slots[9].ipRole = 'IWB';

    if (opponentId === '5-4-1') {
      // 9-man cement wall: Target Forward + whipped crosses + standard patience
      nextTactic.slots[10].ipRole = 'TF';
      ip.patience = 'standard';
      ip.crossingStyle = 'whipped';
      ip.supportingRuns = 'overlap-l';
      ip.passReception = 'balanced';
    } else if (
      opponentId === '5-2-2-1' ||
      opponentId === '4-4-2-diamond' ||
      opponentId === '3-5-2'
    ) {
      // Packed middle low block: CHF + wide flank switches + low crosses
      nextTactic.slots[10].ipRole = 'CHF';
      ip.progressThrough = 'flanks';
      ip.attackingWidth = 5;
      ip.supportingRuns = 'overlap-l';
      ip.patience = 'standard';
      ip.crossingStyle = 'low';
      ip.passReception = 'balanced';
    } else {
      // Standard low block (5-3-2, 4-1-4-1, low 4-4-2 / 4-2-3-1 / 5-2-3): Poacher pins CBs
      nextTactic.slots[10].ipRole = 'P';
      ip.patience = 'work-box';
      ip.crossingStyle = 'low';
      ip.passReception = 'balanced';
      ip.supportingRuns = 'balanced';
    }

    oop.lineOfEngagement = 'high';
    oop.defensiveLine = 4;
    oop.defensiveTransition = 'counter-press';
    oop.preventShortGk = true;

    return { nextPresetId: 'pne-breaker', nextTactic };
  }

  // ==================== CASE 2: HIGH PRESS (现代高压 → 坚守 3-2-4-1 / 3-2-5 双腰出球底座，绝不盲目留单腰!) ====================
  if (blockHeight === 'high') {
    // Against manic 4-2-2-2 red-bull press, pragmatic counter 5-4-1 bypass is optimal
    if (opponentId === '4-2-2-2') {
      const nextTactic = cloneTactic(PRESTON_TACTICS['pne-counter']);
      nextTactic.slots[1].ipRole = 'WCB';
      nextTactic.slots[3].ipRole = 'WCB';
      nextTactic.slots[1].oopRole = 'CB';
      nextTactic.slots[3].oopRole = 'CB';
      nextTactic.slots[4].ipRole = 'DLP';
      nextTactic.slots[5].ipRole = 'DM';
      nextTactic.slots[10].ipRole = 'CHF';
      return { nextPresetId: 'pne-counter', nextTactic };
    }

    // Against strong high-pressing 4-3-3, pragmatic 5-2-2-1 OOP + 3-2-5 IP protects against front-3 transitions
    if (opponentId === '4-3-3') {
      const nextTactic = cloneTactic(PRESTON_TACTICS['pne-pragmatic']);
      const ip = nextTactic.instructions.inPossession;
      ip.buildUpStrategy = 'play-through';
      ip.progressThrough = 'middle';
      ip.passingDirectness = 3;
      ip.attackingWidth = 4;
      if (highPressScheme === 'm2m-6' || highPressScheme === 'fb-jump') {
        ip.passReception = 'space';
        ip.tempo = 4;
      } else {
        ip.passReception = 'balanced';
        ip.tempo = 3;
      }
      return { nextPresetId: 'pne-pragmatic', nextTactic };
    }

    // All other high-press opponents: PURE 3-2-4-1 (DLP + DM 5-man rest defence + 6-man buildup with BGK!)
    const nextTactic = cloneTactic(PRESTON_TACTICS['pne-possession']);
    const ip = nextTactic.instructions.inPossession;
    const oop = nextTactic.instructions.outOfPossession;

    nextTactic.mentality = 5;
    nextTactic.slots[4].ipRole = 'DLP';
    nextTactic.slots[5].ipRole = 'DM'; // CRITICAL: Always keep double pivot against High Press!

    if (opponentId === '5-2-3') {
      nextTactic.slots[9].oopRole = 'HFB';
      oop.crossEngagement = 'stop';
    }

    if (highPressScheme === 'box-shadow') {
      // P2: Beat cover shadow via 3-2-4-1 third-man bounce (DLF vs back-4, CHF vs back-3)
      nextTactic.slots[10].ipRole = isBack5 ? 'CHF' : 'DLF';
      ip.passingDirectness = 2;
      ip.tempo = 3;
      ip.passReception = 'balanced';
      ip.attackingWidth = 4;
      ip.progressThrough = 'middle';
      ip.buildUpStrategy = 'play-through';
    } else if (highPressScheme === 'm2m-6') {
      // P1: Punish 40m space behind 6-man man-to-man press
      nextTactic.slots[10].ipRole = 'CHF';
      ip.passingDirectness = 3;
      ip.tempo = 4;
      ip.passReception = 'space';
      ip.attackingWidth = opponentId === '4-4-2-diamond' ? 5 : 4;
      ip.progressThrough = opponentId === '4-4-2-diamond' ? 'flanks' : 'balanced';
      if (opponentId === '4-4-2-diamond') {
        nextTactic.slots[1].ipRole = 'WCB';
        nextTactic.slots[9].ipRole = 'AWB';
        ip.supportingRuns = 'overlap-both';
      }
      ip.buildUpStrategy = 'play-through';
    } else if (highPressScheme === 'fb-jump') {
      // P3: Exploit space behind jumping full-back
      nextTactic.slots[10].ipRole = 'CHF';
      ip.passingDirectness = 2;
      ip.tempo = 4;
      ip.passReception = 'space';
      ip.attackingWidth = 4;
      ip.progressThrough = 'balanced';
      ip.buildUpStrategy = 'play-through';
    } else if (highPressScheme === 'wb-jump') {
      // P4: Back-5 wing-back jumping -> attack sliding half-space & weak-side switch
      nextTactic.slots[10].ipRole = 'CHF';
      ip.passingDirectness = 2;
      ip.tempo = 3;
      ip.passReception = 'space';
      ip.attackingWidth = 4;
      ip.progressThrough = 'middle';
      ip.buildUpStrategy = 'play-through';
    } else if (highPressScheme === 'wcb-jump') {
      // P5: Gasperini WCB jumping -> dribble & spin behind jumping SWCB
      nextTactic.slots[10].ipRole = 'CHF';
      ip.passingDirectness = 2;
      ip.tempo = 4;
      ip.dribbling = 'encourage';
      ip.passReception = 'space';
      ip.attackingWidth = 4;
      ip.buildUpStrategy = 'play-through';
    } else if (highPressScheme === 'inzaghi-rotate') {
      // P6: Inzaghi 5-3-2 / 3-5-2 compact midfield -> stretch with Dual AWB + Flank switches
      nextTactic.slots[1].ipRole = 'WCB';
      nextTactic.slots[6].ipRole = 'AWB';
      nextTactic.slots[9].ipRole = 'AWB';
      nextTactic.slots[10].ipRole = 'CHF';
      ip.passingDirectness = 3;
      ip.tempo = 3;
      ip.attackingWidth = 5;
      ip.progressThrough = 'flanks';
      ip.supportingRuns = 'overlap-both';
      ip.passReception = 'balanced';
      oop.crossEngagement = 'stop';
    }

    return { nextPresetId: 'pne-possession', nextTactic };
  }

  // ==================== CASE 3: MID BLOCK (中位封锁 → 对双中场/双腰阵容放出 BBM 演化 3-1-5-1!) ====================
  const adj = guide.quickAdjustments;
  const presetId: TacticPresetId =
    opponentId === '4-2-2-2'
      ? 'pne-pragmatic'
      : adj.oopFormationOverride ?? 'pne-possession';
  const nextTactic = cloneTactic(PRESTON_TACTICS[presetId]);

  if (opponentId === '4-2-2-2') {
    // Mid-block 4-2-2-2: pragmatic 3-2-5 without dropping into deep 5-4-1
    nextTactic.mentality = 4;
    nextTactic.slots[10].ipRole = 'CHF';
    return { nextPresetId: 'pne-pragmatic', nextTactic };
  }

  if (adj.mentality) nextTactic.mentality = adj.mentality;
  if (adj.roleOverrides) {
    nextTactic.slots = nextTactic.slots.map((slot) => {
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
    nextTactic.instructions = {
      inPossession: {
        ...nextTactic.instructions.inPossession,
        ...(adj.instructionPatch.inPossession ?? {}),
      } as InPossessionInstructions,
      outOfPossession: {
        ...nextTactic.instructions.outOfPossession,
        ...(adj.instructionPatch.outOfPossession ?? {}),
      } as OutOfPossessionInstructions,
    };
  }

  // Against mid-block 4-2-3-1 / 4-4-2 / 5-2-3 / 3-4-2-1, BBM is safe & devastating (3-1-5-1!)
  if (
    opponentId === '4-2-3-1' ||
    opponentId === '4-4-2' ||
    opponentId === '5-2-3' ||
    opponentId === '3-4-2-1'
  ) {
    nextTactic.slots[5].ipRole = 'BBM';
    nextTactic.slots[10].ipRole = isBack5 ? 'CHF' : 'DLF';
  }

  return { nextPresetId: presetId, nextTactic };
}

/**
 * Generates accurate, situation-specific tactical breakdown + FM26 Opposition Instructions
 * tailored to the live (opponentId × blockHeight × highPressScheme) state.
 */
export function buildDynamicMatchupBrief(
  opponentId: OpponentFormationId,
  blockHeight: OpponentBlockHeight,
  highPressScheme: HighPressSchemeId
): DynamicMatchupBrief {
  const opp = OPPONENT_FORMATIONS[opponentId];
  const baseGuide = MATCHUP_GUIDES[opponentId];
  const oi = getOppositionInstructions(opponentId, blockHeight, highPressScheme);

  if (blockHeight === 'high') {
    const scheme = HIGH_PRESS_SCHEMES[highPressScheme];
    const is4222 = opponentId === '4-2-2-2';
    const is433 = opponentId === '4-3-3';
    return {
      headline: is4222
        ? `应对 ${opp.label} 极限高位疯抢：拒绝后场送礼，低位 5-4-1 + 边路快反直击 40 米身后`
        : is433
          ? `化解 ${opp.label} 高位逼抢（${scheme.shortLabel}）：稳守 3-2-5 双腰底座，反打单后腰两侧与边卫身后`
          : `破解 ${opp.label}「${scheme.shortLabel}」：${scheme.prestonCounterTitle}`,
      midfieldBattle: is4222
        ? '绕开中路 6 人绞杀'
        : is433
          ? '双 10 号夹击单后腰'
          : scheme.id === 'inzaghi-rotate'
            ? '双 AWB 强吃弱侧 1v2'
            : '3-2-4-1 双腰稳控出球',
      buildupBattle: is4222 ? '长传/边路跳过压迫' : scheme.buildupTag,
      flankRisk: baseGuide.flankRisk,
      counterThreat: '高',
      keyPoints: [
        {
          tag: '破逼抢',
          title: `对手机制（${scheme.masters}）：${scheme.shortLabel}`,
          detail: `${scheme.mechanism} 破局核心：${scheme.prestonCounterDetail}`,
        },
        {
          tag: '进攻破局',
          title: is4222
            ? baseGuide.keyPoints[0].title
            : scheme.id === 'box-shadow'
              ? '保留 DLP + DM 双后腰不留单腰，破压后无缝切入五走廊打击'
              : '破除第一道压迫瞬间制造「人造转换」，高速攻击防线身后',
          detail: is4222
            ? baseGuide.keyPoints[0].detail
            : scheme.id === 'box-shadow'
              ? '面对高位逼抢绝不提前抽走右腰上 BBM！先用 3-2-4-1 魔方底座通过第三人配合或 BGK 换边击穿对手单侧倾轧，随后 AWB + WB 压满宽度发起五走廊打击。'
              : `${scheme.vulnerability} 一旦球越过对手前场逼抢线，全队立刻提速，由 CHF、SS 与双翼卫趁对方防线回追不及直接完成终结。`,
        },
        {
          tag: '防守要点',
          title: baseGuide.keyPoints[2]?.title ?? '扎紧五后卫防线，严防就地二次反击',
          detail:
            baseGuide.keyPoints[2]?.detail ??
            '高位逼抢对手极擅就地二次进攻，丢球后双翼卫迅速落回五后卫，两侧 CWCB 封死直塞通道。',
        },
      ],
      prestonTip: `当前对手处于「高位逼抢」姿态，系统已自动锁住双后腰（DLP+DM）确保出球安全；若比赛中发现对手退回中圈不再疯抢，切到上方「中位封锁」即可解锁 BBM（3-1-5-1）超载！`,
      fm26ReplicateNote: scheme.fm26ReplicateTip,
      oppositionInstructions: oi,
    };
  }

  if (blockHeight === 'low') {
    const is541 = opponentId === '5-4-1';
    const isWideFocus =
      opponentId === '5-2-2-1' || opponentId === '4-4-2-diamond' || opponentId === '3-5-2';
    return {
      headline: is541
        ? `攻坚 ${opp.label} 九人低位铁桶：OCB + IWB 错位围城 + TF 高空轰炸`
        : `撬开 ${opp.label} 低位铁桶大巴：2-2-5-1 五走廊满编围城 + 无球 5-2-3 窒息反抢`,
      midfieldBattle: is541 ? '全线压入 30 米立体轰炸' : '2-2-5-1 五走廊满编围攻',
      buildupBattle: '双中卫+三腰牢控解围二点',
      flankRisk: '低',
      counterThreat: is541 ? '低' : '中',
      keyPoints: [
        {
          tag: '进攻破局',
          title: '右中卫 OCB 套边 + 右翼卫 IWB 内收，满编进攻且留足 5 人余防',
          detail:
            '对手全员退守 30 米区时中后卫毫无出球压力！右中卫 OCB 压过中线独占右边线制造 2v1，右翼卫改 IWB 内收后腰位协同 DLP + DM 控制每一脚解围二点球，防反滴水不漏。',
        },
        {
          tag: '进攻破局',
          title: is541
            ? '站桩中锋 TF + 弧线传中 + 标准耐心，高空立体破水泥墙'
            : isWideFocus
              ? '肋部前锋 CHF + 大幅拉开两翼转移，撕扯低位防线横向间距'
              : '抢点中锋 P 钉死低位中卫，AP 左肋发牌 + SS 右肋吃低平球倒三角',
          detail: is541
            ? '九人缩壳防线地面穿透空间极窄，起用 TF 争顶摆渡配合「弧线传中」与「标准耐心」，让左路 AWB 与右路 OCB 持续轰炸禁区。'
            : isWideFocus
              ? '避开拥挤中路，由 DLP 反复调动弱侧 AWB/OCB 横扫门前，CHF 扯开中卫与边卫缝隙让 SS 迎球推射。'
              : '低位大巴绝不再用回撤中锋挤占弧顶！抢点型前锋 P 把防线死死钉在小禁区线，为 AP 渗透直塞与 SS 后排插上清空禁区前沿。',
        },
        {
          tag: '防守要点',
          title: '无球 5-2-3 高位反抢 + 干扰门将短传，把铁桶按死在半场',
          detail:
            '丢球瞬间前场 TW + TCF + W 三人一线直接封锁对手后卫与门将出球，居中 CCB 兜底看死对方唯一反击单锋，绝不给对手喘息机会。',
        },
      ],
      prestonTip: `面对低位死守的 ${opp.label}，耐心把球倒向弱侧拉动五后卫横移是关键；若 70 分钟仍未破门，可把右后腰 DM 手动提为 BBM 极限搏命。`,
      fm26ReplicateNote: is541
        ? 'FM26 实机配 TF 时务必关闭「尝试把球做入禁区」，设为「耐心：标准」+「传中：弧线传中」+ 无球「干扰门将短传」。'
        : 'FM26 实机设「心态：进攻」+「大幅拉开」+「接球：平衡」+「做入禁区」+ 无球「5-2-3 高位反抢 + 干扰门将短传」。',
      oppositionInstructions: oi,
    };
  }

  // Mid Block: use formation-specific guide with updated FM26 replication summary
  return {
    headline: baseGuide.headline,
    midfieldBattle: baseGuide.midfieldBattle,
    buildupBattle: baseGuide.buildupBattle,
    flankRisk: baseGuide.flankRisk,
    counterThreat: baseGuide.counterThreat,
    keyPoints: baseGuide.keyPoints.map((kp) => ({
      title: kp.title,
      detail: kp.detail,
      tag: kp.tag === '角色微调' ? '破逼抢' : kp.tag,
    })),
    prestonTip: baseGuide.prestonTip,
    fm26ReplicateNote:
      opponentId === '4-2-3-1' ||
      opponentId === '4-4-2' ||
      opponentId === '5-2-3' ||
      opponentId === '3-4-2-1'
        ? '对手中位封锁不留高位反击线，FM26 实机可将右后腰从基准 DM 切为 BBM 演化 3-1-5-1，制造中路 4v2 压制！'
        : '对手中位防线紧凑且反击隐患犹存，FM26 实机保持 3-2 底座或错位翼卫架构，稳控转换后再加速渗透。',
    oppositionInstructions: oi,
  };
}
