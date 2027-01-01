import type {
  Fm26OppositionInstruction,
  HighPressModelId,
  InPossessionInstructions,
  OpponentBlockHeight,
  OpponentFormationId,
  OutOfPossessionInstructions,
  TacticConfig,
  TacticPresetId,
} from '../types/fm26';
import { MATCHUP_GUIDES, OPPONENT_FORMATIONS } from './opponents';
import { cloneTactic, PRESTON_TACTICS } from './prestonTactics';

/**
 * One canonical FM26-realistic high-press profile per opponent formation.
 * In FM26's match engine, high pressing is driven by the opponent's OOP formation,
 * OOP roles (PDM/PWB/SWCB/TCF) and OOP team instructions—not bespoke choreographed
 * multi-scheme traps—so each formation maps to its single most common FM26 press.
 */
export interface Fm26HighPressProfile {
  model: HighPressModelId;
  shortLabel: string;
  title: string;
  mechanism: string;
  escapePlan: string;
  buildupTag: string;
  fm26Note: string;
}

export const FM26_HIGH_PRESS_PROFILES: Record<OpponentFormationId, Fm26HighPressProfile> = {
  '4-2-3-1': {
    model: 'box-shadow',
    shortLabel: '前腰压中卫·双腰错位',
    title: '4-2-3-1 常规前场逼抢（ST 引流 + AM 压边中卫 + 双腰一上一下）',
    mechanism:
      '中锋斜压门将并封死一侧边中卫；球去另一侧 BCB 时，AM 弧线扑上并遮挡 DLP，边锋盯边路出口；双后腰一上一下，弱侧 DM 守弧顶。',
    escapePlan:
      '保住 DLP+DM 双腰底座，不硬传被遮死的 DLP，而是直塞回撤到盲区的 AP 再一脚回做给解套的 DLP。破出第一道线后对方通常会快速回落 4-2-3-1/4-4-2 站位，随后转入阵地攻坚。',
    buildupTag: '直塞 AP → 回做 DLP',
    fm26Note: '进攻启动设「穿透压迫」+ 球门球「短传找中后卫」+ 接球「平衡」，稳定通过第一道线后再打阵地战。',
  },
  '4-3-3': {
    model: 'front-m2m',
    shortLabel: '三叉戟对位紧逼',
    title: '4-3-3 前场三叉戟高压 + 双中前卫前顶',
    mechanism:
      '三叉戟 3v3 贴防我方三中卫，双中前卫顶防双后腰，单后腰拖后保护中卫身前——门将 BGK 是后场唯一自由人。',
    escapePlan:
      '不强行在腰位贴防圈里缠斗，由 BGK 与外扩边中卫拉宽吸住前场三人，分球安全通过第一道线。对方退回 4-3-3/4-5-1 落位后，重点转为利用双 10 号夹击孤立单后腰。',
    buildupTag: 'BGK 脱困 → 找单腰两侧',
    fm26Note: '保持双留守（DLP+DM）+ 务实 5-2-2-1 防三叉戟快反；破第一道线后看阵地如何夹击单腰。',
  },
  '4-4-2': {
    model: 'front-m2m',
    shortLabel: '双锋封线·边卫前顶',
    title: '4-4-2 双锋前压 + 平行中场整体前提',
    mechanism:
      '双锋一压门将一盯中卫，边前卫顶压我方边翼卫，平行双中场紧跟双后腰，整体队形紧凑扁平。',
    escapePlan:
      '依靠 BGK 充当自由人与三中卫横向转移绕开双锋，把球稳稳送到中场线前。对方边前卫与双中场回撤很快，脱困后重点进入阵地战用人数优势打穿平行双中场。',
    buildupTag: 'BGK 横导 → 绕开双锋',
    fm26Note: '高位保双腰 DLP+DM 防双锋直塞反击；对手一旦退入中位即可考虑把右腰提为 BBM。',
  },
  '4-4-2-diamond': {
    model: 'front-m2m',
    shortLabel: '窄菱形中路合围',
    title: '4-4-2 菱形高位（中路重兵合围、两翼放空）',
    mechanism:
      '双锋加前腰三人死锁我方三中卫与双后腰，两名中前卫内收护肋；整条边线完全依赖边后卫独守。',
    escapePlan:
      '绝不在中路合围圈里短传冒险！门将与双 WCB 直接分边找空旷走廊里的 AWB 安全推过中线，进入阵地战持续打击对方弱侧单边后卫。',
    buildupTag: 'BGK/WCB 分边绕开中路',
    fm26Note: '直接切「大幅拉开 + 推进：两翼 + 双 AWB」，用宽度化解窄菱形高压与阵地防线。',
  },
  '4-1-4-1': {
    model: 'box-shadow',
    shortLabel: '单锋引流·两8号扑腰',
    title: '4-1-4-1 单锋引流 + 五中场前提压迫',
    mechanism:
      '单中锋左右移动封堵中路回传，两名 8 号前扑压迫双后腰，边前卫盯边翼卫，单后腰留守防线前。',
    escapePlan:
      '用三中卫三角横倒拉扯两 8 号，跳过被跟住的腰位找回撤的 AP 再弹回解套的 DLP，安全推过半场进入阵地战围攻五中场。',
    buildupTag: '横倒拉扯 → 第三人脱困',
    fm26Note: '切忌急躁长传瞎打，耐心用「穿透压迫 + 平衡接球」把球送到线间 AP 脚下。',
  },
  '4-2-2-2': {
    model: 'front-m2m',
    shortLabel: '四人前场疯抢',
    title: '4-2-2-2 双锋双前腰高位疯抢（中路四人绞杀）',
    mechanism:
      '双锋压三中卫、双前腰封死双后腰与边肋出球线，双后腰紧随前压，压迫强度极高但边线与四后卫身后空当极大。',
    escapePlan:
      '不跟四人疯抢圈在禁区前硬拼脚下！直接「跳过逼抢」经由边翼卫或斜长传找前插 CHF 越过第一道线；即使对方回追落位，也已成功把战场推到对方半场。',
    buildupTag: '跳过逼抢 → 长传/分边',
    fm26Note: '对高位 4-2-2-2 切务实低位 5-4-1 + 「跳过逼抢 + 推进两翼 + 多传空当」，大幅降低后场丢球。',
  },
  '5-2-3': {
    model: 'mirror-m2m',
    shortLabel: '10v10 镜像人盯人',
    title: '5-2-3 镜像 10v10 人盯人高位逼抢（BGK 唯一自由人）',
    mechanism:
      'FM26 里 5-2-3 对我方 3-4-2-1 天然是完全镜像对位：前场三叉戟 3v3 盯三中卫、双翼卫 2v2 顶双翼卫、双后腰 2v2 锁双腰、三中卫 3v3 看两前腰与中锋——全场只有门将 BGK 无人看防。',
    escapePlan:
      '不要在 1v1 贴死时强行短传中路！由自由门将 BGK 持球拉动三叉戟倾斜，安全分球给摆脱出来的边中卫/前插 CHF 越过第一道线。因为对方双翼卫回防极快，破线后通常会落入 5-2-3 阵地战，真正破局点在下半篇的阵地结构弱点。',
    buildupTag: 'BGK +1 破镜像 → 转入阵地',
    fm26Note: '面对高位 5-2-3 先稳守 DLP+DM 双腰抗三叉戟反击，前锋必切 CHF 拉扯三中卫结合部。',
  },
  '3-4-2-1': {
    model: 'mirror-m2m',
    shortLabel: '10v10 镜像人盯人',
    title: '3-4-2-1 镜像 10v10 人盯人高位逼抢（BGK 唯一自由人）',
    mechanism:
      '同阵型完全对位兑子：每名外场球员都有直接对位者，差异只在于对方将无球角色设得更激进（SWCB/PDM/PWB）还是偏保守（CWCB/SDM/HWB）。',
    escapePlan:
      '唯一稳定多出的人数是门将 BGK。通过 BGK 控球诱压 + 前场 CHF 跑空当先安全度过第一道盯防线；进入中前场阵地战后，靠盘带突破、跑位换位与节奏变化打破 1v1 兑子。',
    buildupTag: 'BGK +1 破镜像 → 跑位错位',
    fm26Note: '启用「鼓励盘带 + 加快节奏 + CHF」制造 1v1 过人与纵深错位，打乱对手盯人链条。',
  },
  '5-2-2-1': {
    model: 'box-shadow',
    shortLabel: '双前腰封腰·翼卫前顶',
    title: '5-2-2-1 单锋引流 + 双内收前腰封死双腰',
    mechanism:
      '单锋压迫门将或中路中卫，双内收前腰站死我方双后腰传球通道并伺机扑边中卫，双翼卫在边线就位准备顶防。',
    escapePlan:
      '用三中卫拉宽配合 BGK 横导绕开双前腰的中路阴影，或经由回撤接应的 AP 第三人回敲安全通过第一道线；随后进入阵地战拉扯五后卫两翼间距。',
    buildupTag: '绕开双前腰 → 转入阵地',
    fm26Note: '双翼卫/中卫把宽度拉开（大幅拉开 + 推进两翼），避免一头扎进对方双前腰+双腰中路口袋。',
  },
  '5-3-2': {
    model: 'midfield-screen',
    shortLabel: '双锋封腰·三中场挤压',
    title: '5-3-2 双锋影子封腰 + 三中场区域挤压',
    mechanism:
      '双前锋站位遮挡我方双后腰接球线路，三中场向强侧整体倾斜施压，但弱侧边线仅有一名翼卫覆盖，横向面积很大。',
    escapePlan:
      '不与三中场在中路硬碰硬，由左路吸引倾斜后迅速回敲 DLP/BGK 换边到弱侧翼卫，安全推进进入阵地战持续强吃单翼卫。',
    buildupTag: '经 DLP 换边 → 找弱侧',
    fm26Note: '切「双 AWB + 大幅拉开 + 推进：两翼 + 两侧套边」，用大范围转移拉扯三中场。',
  },
  '3-5-2': {
    model: 'midfield-screen',
    shortLabel: '双锋封腰·三中场挤压',
    title: '3-5-2 双锋封腰 + 三中场挤压（翼卫站位更靠前）',
    mechanism:
      '压迫逻辑与 5-3-2 相似，但双翼卫前提更猛，强侧压迫紧、弱侧边翼卫身后更容易露空。',
    escapePlan:
      '先稳控球权向左/强侧引动对方三中场横移，再由 DLP 顺足换边至弱侧边翼卫安全推进过半场，随后转入两翼阵地进攻。',
    buildupTag: '经 DLP 换边 → 找弱侧',
    fm26Note: '保持 DLP+DM 防双锋反击，配双 AWB + 大幅拉开 + 两翼推进击打单翼卫。',
  },
  '5-4-1': {
    model: 'midfield-screen',
    shortLabel: '单锋遮挡·两线快缩',
    title: '5-4-1 单锋干扰出球 + 两道人墙随时回缩',
    mechanism:
      'FM26 里 5-4-1 极少全员疯抢，多由单锋象征性干扰门将和中卫，其余九人维持紧凑站位并随时准备退回本方半场。',
    escapePlan:
      '双边中卫从容横移带球压过中线即可轻松通过第一道干扰线，比赛绝大多数时间都会直接进入 30 米区阵地攻坚。',
    buildupTag: '从容压上 → 半场阵地',
    fm26Note: '把重心放在阵地攻坚破九人墙（两翼宽度、二点球控制与高空/传中手段）。',
  },
};

export function getHighPressProfile(id: OpponentFormationId): Fm26HighPressProfile {
  return FM26_HIGH_PRESS_PROFILES[id];
}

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

export function getBackLineLabel(id: OpponentFormationId): string {
  return isBackFiveOpponent(id) ? '三/五后卫' : '四后卫';
}

export function getOpponentWeaknessTag(id: OpponentFormationId): string {
  switch (id) {
    case '4-2-3-1': return '双后腰线间可渗透';
    case '4-3-3': return '单后腰两侧孤立';
    case '4-4-2': return '平行双中场偏薄';
    case '4-4-2-diamond': return '两翼绝对空虚';
    case '4-1-4-1': return '五中场怕拉宽钉深';
    case '4-2-2-2': return '中路疯抢身后空';
    case '3-4-2-1': return '镜像 1v1 靠错位';
    case '3-5-2': return '三中场厚·单翼卫弱';
    case '5-2-3': return '双腰偏少·结合部宽';
    case '5-2-2-1': return '中路拥挤·两翼可拉';
    case '5-3-2': return '三中场厚·单翼卫弱';
    case '5-4-1': return '九人缩壳怕高空';
  }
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
  blockHeight: OpponentBlockHeight
): Fm26OppositionInstruction[] {
  const base = BASE_OI_BY_FORMATION[opponentId].map((item) => ({ ...item }));
  if (blockHeight === 'high') {
    const profile = FM26_HIGH_PRESS_PROFILES[opponentId];
    if (profile.model === 'mirror-m2m' || opponentId === '4-3-3' || opponentId === '4-2-2-2') {
      base.push({
        targetPos: 'GK 对手门将',
        triggerPress: '始终',
        showOntoFoot: '弱势脚',
        reason: '面对高位紧逼球队同步压迫对方门将出球，逼其仓促长传交回球权',
      });
    } else if (opponentId === '4-2-3-1') {
      base.push({
        targetPos: 'AM(C) 前场压迫手',
        triggerPress: '始终',
        showOntoFoot: '弱势脚',
        reason: '抢断转换瞬间立刻压迫对手前腰，阻止其就地反抢切断我方出球节奏',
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
  adaptFactors: {
    blockLabel: string;
    backLineLabel: string;
    weaknessLabel: string;
    highPressLabel?: string;
  };
  keyPoints: {
    title: string;
    detail: string;
    tag: '破逼抢' | '阵地破局' | '防守要点';
  }[];
  prestonTip: string;
  fm26ReplicateNote: string;
  oppositionInstructions: Fm26OppositionInstruction[];
}

/**
 * Resolves the exact zero-conflict FM26 TacticConfig holistically from THREE axes:
 *   1. Opponent defensive block / pressing intensity (high / mid / low)
 *   2. Opponent back-line structure (back-4 dual CB vs back-3/5 triple CB)
 *   3. Opponent formation structural weakness (midfield / flanks / single pivot / packed shell / mirror)
 */
export function resolveDynamicMatchupTactic(
  opponentId: OpponentFormationId,
  blockHeight: OpponentBlockHeight
): { nextPresetId: TacticPresetId; nextTactic: TacticConfig } {
  const isBack5 = isBackFiveOpponent(opponentId);
  const guide = MATCHUP_GUIDES[opponentId];

  // ==================== CASE 1: LOW BLOCK (低位收缩 → 2-2-5-1 围城 + 无球 5-2-3 高位反抢) ====================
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
      // Standard low block (5-3-2, 4-1-4-1, low 4-4-2 / 4-2-3-1 / 5-2-3 / 3-4-2-1): Poacher pins CBs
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

  // ==================== CASE 2: HIGH PRESS (高位逼抢 → 逼抢强度×后防线×阵型弱点综合适配) ====================
  if (blockHeight === 'high') {
    // Against manic 4-2-2-2 front-4 press, pragmatic 5-4-1 bypass avoids gifting goals behind our own box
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

    // Against high-pressing 4-3-3, pragmatic 3-2-5 + OOP 5-2-2-1 defends front-3 transitions while double-10s hit single DM
    if (opponentId === '4-3-3') {
      const nextTactic = cloneTactic(PRESTON_TACTICS['pne-pragmatic']);
      const ip = nextTactic.instructions.inPossession;
      ip.buildUpStrategy = 'play-through';
      ip.progressThrough = 'middle';
      ip.passingDirectness = 3;
      ip.attackingWidth = 4;
      ip.passReception = 'balanced';
      ip.tempo = 3;
      return { nextPresetId: 'pne-pragmatic', nextTactic };
    }

    // All other high-press opponents: PURE 3-2-4-1 base (DLP + DM 5-man rest defence + BGK +1 buildup)
    // Tuned strictly by back-line (dual CB -> DLF vs triple CB -> CHF) & formation weakness!
    const nextTactic = cloneTactic(PRESTON_TACTICS['pne-possession']);
    const ip = nextTactic.instructions.inPossession;
    const oop = nextTactic.instructions.outOfPossession;

    nextTactic.mentality = 5;
    nextTactic.slots[4].ipRole = 'DLP';
    nextTactic.slots[5].ipRole = 'DM'; // Keep double pivot against High Press!
    nextTactic.slots[10].ipRole = isBack5 ? 'CHF' : 'DLF'; // Back-line rule!
    ip.buildUpStrategy = 'play-through';

    if (opponentId === '4-4-2-diamond' || opponentId === '3-5-2' || opponentId === '5-3-2') {
      // Narrow midfield / exposed single wing-back -> stretch both touchlines with dual AWB!
      nextTactic.slots[1].ipRole = 'WCB';
      nextTactic.slots[6].ipRole = 'AWB';
      nextTactic.slots[9].ipRole = 'AWB';
      nextTactic.slots[10].ipRole = 'CHF';
      ip.attackingWidth = 5;
      ip.progressThrough = 'flanks';
      ip.supportingRuns = 'overlap-both';
      ip.passingDirectness = 3;
      ip.tempo = 3;
      ip.passReception = 'balanced';
      ip.crossingStyle = 'low';
      oop.pressingTrap = 'outside';
      if (isBack5) {
        nextTactic.slots[9].oopRole = 'PFB';
        oop.crossEngagement = 'stop';
      }
    } else if (opponentId === '5-2-3') {
      // Mirror 10v10 + dangerous front-3 overlap counters -> CHF splits back-3 + HFB/CWCB lock flanks
      nextTactic.slots[9].oopRole = 'HFB';
      oop.crossEngagement = 'stop';
      ip.passingDirectness = 2;
      ip.tempo = 3;
      ip.attackingWidth = 4;
      ip.progressThrough = 'middle';
      ip.passReception = 'balanced';
      ip.crossingStyle = 'low';
    } else if (opponentId === '3-4-2-1') {
      // Mirror 10v10 same formation -> CHF + dribble + tempo to break 1v1 marking in positional play
      nextTactic.slots[10].ipRole = 'CHF';
      ip.passingDirectness = 2;
      ip.tempo = 4;
      ip.dribbling = 'encourage';
      ip.passReception = 'space';
      ip.attackingWidth = 4;
      ip.progressThrough = 'middle';
    } else if (opponentId === '5-2-2-1') {
      // Packed middle with dual 10s -> CHF + wide flank switches
      ip.passingDirectness = 2;
      ip.tempo = 3;
      ip.attackingWidth = 5;
      ip.progressThrough = 'flanks';
      ip.supportingRuns = 'overlap-l';
      ip.passReception = 'balanced';
    } else {
      // 4-2-3-1 / 4-4-2 / 4-1-4-1: attack between-the-lines through middle with balanced reception
      ip.passingDirectness = 2;
      ip.tempo = 3;
      ip.attackingWidth = 4;
      ip.progressThrough = 'middle';
      ip.passReception = 'balanced';
      ip.crossingStyle = 'low';
    }

    return { nextPresetId: 'pne-possession', nextTactic };
  }

  // ==================== CASE 3: MID BLOCK (中位封锁 → 对可控双中场放出 BBM 演化 3-1-5-1!) ====================
  const adj = guide.quickAdjustments;
  const presetId: TacticPresetId =
    opponentId === '4-2-2-2'
      ? 'pne-pragmatic'
      : adj.oopFormationOverride ?? 'pne-possession';
  const nextTactic = cloneTactic(PRESTON_TACTICS[presetId]);

  if (opponentId === '4-2-2-2') {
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

  // Against mid-block 4-2-3-1 / 4-4-2 / 5-2-3 / 3-4-2-1, BBM safely creates 3-1-5-1 midfield overload!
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
 * Generates an honest, positional-play-first tactical breakdown + FM26 Opposition Instructions
 * strictly synthesized from (opponentId × blockHeight) — never pretending every press break
 * turns into an instant counterattack goal.
 */
export function buildDynamicMatchupBrief(
  opponentId: OpponentFormationId,
  blockHeight: OpponentBlockHeight
): DynamicMatchupBrief {
  const opp = OPPONENT_FORMATIONS[opponentId];
  const baseGuide = MATCHUP_GUIDES[opponentId];
  const oi = getOppositionInstructions(opponentId, blockHeight);
  const backLineLabel = getBackLineLabel(opponentId);
  const weaknessLabel = getOpponentWeaknessTag(opponentId);
  const isBack5 = isBackFiveOpponent(opponentId);

  if (blockHeight === 'high') {
    const profile = FM26_HIGH_PRESS_PROFILES[opponentId];
    const is4222 = opponentId === '4-2-2-2';
    const is433 = opponentId === '4-3-3';
    const is523 = opponentId === '5-2-3';
    const isNarrow =
      opponentId === '4-4-2-diamond' || opponentId === '3-5-2' || opponentId === '5-3-2';
    const is3421 = opponentId === '3-4-2-1';

    const settledAttackTitle = is4222
      ? '先避疯抢推进过半场，阵地再打四后卫边肋身后'
      : is433
        ? '对手落位 4-3-3 后：双 10 号左右夹击孤立单后腰'
        : is523
          ? '对手回落五后卫后：打破镜像对位，撕开双腰两侧与结合部'
          : isNarrow
            ? '对手落位后中路仍厚：双 AWB 拉满宽度打爆单边卫/翼卫'
            : is3421
              ? '镜像 1v1 落位阵地战：靠盘带、CHF 斜插与换位破兑子'
              : isBack5
                ? '对手落位五后卫后：拉宽两翼 + CHF 斜插三中卫结合部'
                : '对手回落阵地后：利用 DLF 牵制双中卫 + SS 攻击线间';

    const settledAttackDetail = is4222
      ? '4-2-2-2 即使第一道疯抢被越过，双后腰与双中卫仍会快速回追；把球稳稳送向边路或 CHF 身后，阵地战里优先拉开两边利用边翼卫与前锋连线寻找机会。'
      : is433
        ? '破开三叉戟第一道逼抢并不意味着直接单刀，4-3-3 边锋与中场回撤很快。真正决定阵地战的是利用 AP + CHM 持续占据单后腰两侧盲区，前锋 CHF 牵扯中卫-边卫结合部。'
        : is523
          ? '破出镜像第一道贴防后，对手双翼卫通常迅速落回五后卫形成 5-2-3/5-4-1 阵地壳。此时不要只盼反击，而是用 CHF 反复斜插边中卫与翼卫结合部、AP/SS 错位接应消耗双腰（若反击压力可控，也可手动将右腰 DM 提为 BBM 演化 3-1-5-1 施压双腰）。'
          : isNarrow
            ? '这类阵型即便被破第一道线，中路退防依然极其厚实。阵地战核心是保持「大幅拉开 + 推进两翼 + 双 AWB」，反复强弱侧大范围转移拉断对方横向补防链，强吃弱侧孤立的边路防守人。'
            : is3421
              ? '同阵型回防后依然处处 1v1 盯人。高位下先用 DLP+DM 稳住余防，阵地战开启「鼓励盘带 + 加快节奏 + CHF」用个人突破与斜向跑位制造换防错位。'
              : isBack5
                ? `面对${backLineLabel}回防落位，禁用 DLF 回撤挤占弧顶！改用 CHF 斜插拉开三中卫横向间距，再经由两翼转移撕开防线结合部。`
                : `面对${backLineLabel}回防落位，DLF 回撤可吸出一名中卫、让另一名中卫单独面对 SS 冲击；配「中路推进 + 低平球传中」持续打透双中场与双中卫之间的线间空当。`;

    return {
      headline: is4222
        ? `应对 ${opp.label} 四人疯抢：先「跳过逼抢」稳健脱困，再针对边肋打阵地`
        : is433
          ? `对阵 ${opp.label} 高位：3-2-5 稳过第一道线，阵地战双 10 号围剿单后腰`
          : is523
            ? `对阵 ${opp.label} 高位：BGK 破镜像人盯人脱困，阵地战 CHF 扯动五后卫结合部`
            : `对阵 ${opp.label} 高位：3-2-4-1 稳健脱困 → 阵地战直指「${weaknessLabel}」`,
      midfieldBattle: baseGuide.midfieldBattle.replace('3-1-5-1', '3-2-4-1'),
      buildupBattle: profile.buildupTag,
      flankRisk: baseGuide.flankRisk,
      counterThreat: is523 || is433 || is4222 || opponentId === '4-4-2-diamond' ? '高' : '中',
      adaptFactors: {
        blockLabel: '高位逼抢',
        backLineLabel,
        weaknessLabel,
        highPressLabel: profile.shortLabel,
      },
      keyPoints: [
        {
          tag: '破逼抢',
          title: profile.title,
          detail: `对手机制：${profile.mechanism}\n脱困要点：${profile.escapePlan}`,
        },
        {
          tag: '阵地破局',
          title: settledAttackTitle,
          detail: settledAttackDetail,
        },
        {
          tag: '防守要点',
          title:
            baseGuide.keyPoints.find((k) => k.tag === '防守要点')?.title ??
            '扎紧五后卫防线，严防对手二次转换反击',
          detail:
            baseGuide.keyPoints.find((k) => k.tag === '防守要点')?.detail ??
            '丢球后双翼卫迅速落回五后卫，两侧 CWCB 封死直塞通道，防对手高位抢断后的就地反击。',
        },
      ],
      prestonTip: `当前按「高位逼抢 × ${backLineLabel} × ${weaknessLabel}」自动锁住双后腰（DLP+DM）确保出球与余防；若比赛中发现对手不再压上而退守中圈，切到上方「中位封锁」即可评估解锁 BBM（3-1-5-1）。`,
      fm26ReplicateNote: profile.fm26Note,
      oppositionInstructions: oi,
    };
  }

  if (blockHeight === 'low') {
    const is541 = opponentId === '5-4-1';
    const isWideFocus =
      opponentId === '5-2-2-1' || opponentId === '4-4-2-diamond' || opponentId === '3-5-2';
    return {
      headline: is541
        ? `攻坚 ${opp.label} 九人低位铁桶：OCB + IWB 围城 + TF 高空轰炸`
        : `撬开 ${opp.label} 低位大巴：2-2-5-1 五走廊围攻 + 无球 5-2-3 高位反抢`,
      midfieldBattle: is541 ? '30 米区高空立体轰炸' : '2-2-5-1 五走廊满编围攻',
      buildupBattle: '零压推进·三腰控二点',
      flankRisk: '低',
      counterThreat: is541 ? '低' : '中',
      adaptFactors: {
        blockLabel: '低位收缩',
        backLineLabel,
        weaknessLabel,
      },
      keyPoints: [
        {
          tag: '破逼抢',
          title: '对手全员退守 30 米区：零压推进直接进入阵地围城',
          detail:
            '对手几乎不施压第一道出球线，三中卫直接带球过中线！右中卫 OCB 压上独占右边线，右翼卫改 IWB 内收后腰位协同 DLP + DM 牢控解围二点球。',
        },
        {
          tag: '阵地破局',
          title: is541
            ? '站桩中锋 TF + 弧线传中 + 标准耐心，立体破水泥墙'
            : isWideFocus
              ? '肋部前锋 CHF + 大幅拉开两翼转移，撕扯密集防线横向间距'
              : '抢点中锋 P 钉死低位防线，AP 左肋发牌 + SS 吃低平球倒三角',
          detail: is541
            ? '九人缩壳防线地面穿透空间极窄，起用 TF 争顶摆渡配合「弧线传中」与「标准耐心」，让左路 AWB 与右路 OCB 持续轰炸禁区。'
            : isWideFocus
              ? '避开拥挤中路，由 DLP 反复调动弱侧 AWB/OCB 横扫门前，CHF 扯开中卫与边卫缝隙让 SS 迎球推射。'
              : `低位大巴绝不再用回撤中锋挤占弧顶！抢点型前锋 P 把${backLineLabel}死死钉在小禁区线，为 AP 渗透直塞与 SS 后排插上清空禁区前沿。`,
        },
        {
          tag: '防守要点',
          title: '无球 5-2-3 高位反抢 + 干扰门将短传，把铁桶按死半场',
          detail:
            '丢球瞬间前场 TW + TCF + W 三人一线直接封锁对手后卫与门将出球，居中 CCB 兜底看死对方唯一反击单锋，不给对手喘息机会。',
        },
      ],
      prestonTip: `当前按「低位收缩 × ${backLineLabel} × ${weaknessLabel}」启用 2-2-5-1 围城态；若 70 分钟仍未破门，可手动把右腰 DM 提为 BBM 增加禁区抢点人数。`,
      fm26ReplicateNote: is541
        ? 'FM26 实机配 TF 时务必关闭「尝试把球做入禁区」，设为「耐心：标准」+「传中：弧线传中」+ 无球「干扰门将短传」。'
        : 'FM26 实机设「心态：进攻」+「大幅拉开」+「接球：平衡」+「做入禁区」+ 无球「5-2-3 高位反抢 + 干扰门将短传」。',
      oppositionInstructions: oi,
    };
  }

  // Mid Block: formation-specific positional breakdown is primary!
  const midFirstDefend = baseGuide.keyPoints.find((k) => k.tag === '防守要点');
  const midFirstAttack = baseGuide.keyPoints.find((k) => k.tag === '进攻破局');
  const unlocksBbm =
    opponentId === '4-2-3-1' ||
    opponentId === '4-4-2' ||
    opponentId === '5-2-3' ||
    opponentId === '3-4-2-1';

  return {
    headline: baseGuide.headline,
    midfieldBattle: baseGuide.midfieldBattle,
    buildupBattle: '中圈诱出 → 安全送至线间',
    flankRisk: baseGuide.flankRisk,
    counterThreat: baseGuide.counterThreat,
    adaptFactors: {
      blockLabel: '中位封锁',
      backLineLabel,
      weaknessLabel,
    },
    keyPoints: [
      {
        tag: '破逼抢',
        title: `中位封锁脱困：不急于长传，诱出对方中场再送线间`,
        detail: `对手退守中圈附近维持紧凑队形，三中卫稳步带球前推吸出第一道拦截线，再将球交给正面接应的 DLP 或回撤 AP，平稳把球推进到阵地战关键区域。`,
      },
      {
        tag: '阵地破局',
        title: midFirstAttack?.title ?? `针对「${weaknessLabel}」展开阵地攻坚`,
        detail: midFirstAttack?.detail ?? baseGuide.headline,
      },
      {
        tag: '防守要点',
        title: midFirstDefend?.title ?? '平衡余防与两翼保护，遏制对手中位反击',
        detail: midFirstDefend?.detail ?? '确保转换瞬间五后卫及时回位，封堵中路直塞与边路起球。',
      },
    ],
    prestonTip: baseGuide.prestonTip,
    fm26ReplicateNote: unlocksBbm
      ? `当前按「中位封锁 × ${backLineLabel} × ${weaknessLabel}」已解锁右腰 BBM 演化 3-1-5-1，制造中路人数压制。`
      : `当前按「中位封锁 × ${backLineLabel} × ${weaknessLabel}」保持 DLP+DM 双腰稳固余防，优先用宽度与角色错位攻破防线。`,
    oppositionInstructions: oi,
  };
}

// ==================== FM26 OI MECHANICS GUIDE & OOP SOLIDITY AUDIT ====================

export interface OiMechanicEntry {
  key: 'tightMarking' | 'triggerPress' | 'tackling' | 'showOntoFoot';
  label: string;
  effect: string;
  caution: string;
}

export const OI_MECHANICS_GUIDE: OiMechanicEntry[] = [
  {
    key: 'tightMarking',
    label: '贴身防守',
    effect: '对方无球时就提前贴住其接球肩位，限制前腰/单后腰/支点中锋轻松转身接球。',
    caution: '切忌对速度型边锋或快马前锋开「始终」，否则容易被反跑一脚生吃。',
  },
  {
    key: 'triggerPress',
    label: '触发紧逼',
    effect: '球一旦传向该位置球员就立刻发动扑抢，是我方高位逼抢的「点火开关」。',
    caution: '对多名对手同时拉满容易拉散阵型，建议只点出球枢纽与边线陷阱位。',
  },
  {
    key: 'tackling',
    label: '铲抢强度',
    effect: '「凶狠」提升五五开球权断球率与对抗压迫感，打乱对手节拍器出球节奏。',
    caution: '对手强队过人王多时易吃牌送定位球，领先阶段可改回正常。',
  },
  {
    key: 'showOntoFoot',
    label: '迫使使用',
    effect: '强行调整防守站位角度封死惯用脚，把对手赶进弱势脚与我方边线「压迫陷阱」。',
    caution: '逆足内锋逼向弱势脚（外线）可消内切射门，单后腰逼弱脚可封转移斜传。',
  },
];

export interface OopSolidityReport {
  formationCode: string;
  score10: number; // e.g. 8.0
  level: '极稳' | '稳固' | '需警戒' | '偏薄';
  strengthSummary: string;
  weakSpot: string;
  upgradeTip: string;
}

/**
 * Honest FM26 Match-Engine & Real-World Solidity Audit of Preston's ACTIVE OOP configuration
 * against the selected opponent formation (no sugar-coating!).
 */
export function computeOopSolidity(
  tactic: TacticConfig,
  opponentId: OpponentFormationId
): OopSolidityReport {
  const fName = tactic.oopFormationName.split(' ')[0]; // '5-2-3' | '5-2-2-1' | '5-4-1'
  const oop = tactic.instructions.outOfPossession;
  const ro = tactic.slots.map((s) => s.oopRole);

  const oppHas3Mid =
    opponentId === '4-3-3' ||
    opponentId === '4-4-2-diamond' ||
    opponentId === '3-5-2' ||
    opponentId === '5-3-2';
  const oppHasDual10s =
    opponentId === '3-4-2-1' || opponentId === '5-2-2-1' || opponentId === '4-2-2-2';
  const oppHasStrongWings =
    opponentId === '4-2-3-1' || opponentId === '4-3-3' || opponentId === '5-2-3';
  const rightUnprotected = ro[8] === 'W' && (ro[9] === 'PFB' || ro[9] === 'PWB');
  const leftUnprotected = ro[7] === 'W' && (ro[6] === 'PFB' || ro[6] === 'PWB');
  const hasDoubleCwcb = ro[1] === 'CWCB' && ro[3] === 'CWCB';
  const hasHoldDm = ro[4] === 'SDM' || ro[5] === 'SDM';

  let score = fName === '5-4-1' ? 8.8 : fName === '5-2-2-1' ? 8.2 : 7.3;
  const weakSpots: string[] = [];
  const strengths: string[] = [];

  if (hasDoubleCwcb || (ro[1] === 'CB' && ro[3] === 'CB')) {
    strengths.push('三中卫五人防线底盘完整，两侧边肋有人兜底');
    score += 0.3;
  }
  if (hasHoldDm) {
    strengths.push('保留 SDM 屏障腰护住弧顶直塞通道');
    score += 0.2;
  }
  if (oop.pressingTrap === 'outside') {
    strengths.push('「逼走边路」陷阱把对手赶向边线夹击');
  }

  if (fName === '5-2-3' && oppHas3Mid) {
    score -= 1.2;
    weakSpots.push(`5-2-3 中路双腰直面 ${opponentId} 三中场（天然 2v3 少 1 人），高位第一线被穿透后弧顶容易漏人`);
  }
  if (fName === '5-2-3' && rightUnprotected) {
    score -= oppHasStrongWings ? 0.8 : 0.4;
    weakSpots.push('右路配置是 W（较少回防）+ PFB（主动上抢），一旦被对手左路打穿身后，需右 CWCB 单人横移补位');
  }
  if (fName === '5-2-3' && leftUnprotected) {
    score -= 0.5;
    weakSpots.push('左路 W + 压迫型边卫组合回防偏慢，弱侧大范围转移有隐患');
  }
  if (fName === '5-2-3' && oppHasDual10s) {
    score -= 0.5;
    weakSpots.push(`对手 ${opponentId} 双前腰常驻双肋，易与我方双腰形成 2v2 紧绷局，需要 CWCB 适时前顶`);
  }
  if (fName === '5-2-2-1' && oppHasDual10s) {
    score += 0.4;
    strengths.push('5-2-2-1 双内收前腰 + 双腰构成中路 4 人盒子，正好锁死双 10 号');
  }
  if (fName === '5-4-1' && (opponentId === '4-3-3' || opponentId === '4-2-2-2' || opponentId === '4-2-3-1')) {
    score += 0.4;
    strengths.push('双层 5+4 水泥墙把禁区正面与两翼肋部全部填满，容错率最高');
  }
  if (oop.lineOfEngagement === 'high' && oop.defensiveLine >= 4) {
    if (opponentId === '4-2-2-2' || opponentId === '4-3-3') {
      score -= 0.4;
      weakSpots.push('高位遭遇线 + 压上防线，遇到快马反击直线打身后时门将 SK 出击容错偏低');
    }
  }
  if (fName === '5-4-1' && weakSpots.length === 0) {
    weakSpots.push('阵地极稳但前场仅留 COCF 单锋，长时间挨打会降低持球反压能力');
  }
  if (fName === '5-2-2-1' && weakSpots.length === 0) {
    weakSpots.push('边路走廊靠双 HWB + 边腰横补，遇到对手连续叠瓦强吃时需配合「逼走弱脚」OI');
  }
  if (weakSpots.length === 0) {
    weakSpots.push('高位三叉戟一旦体能下降或回防脱节，中场纵深会被对手长传直塞拉长');
  }

  const clamped = Math.max(4.5, Math.min(9.5, Math.round(score * 10) / 10));
  const level: OopSolidityReport['level'] =
    clamped >= 8.5 ? '极稳' : clamped >= 7.5 ? '稳固' : clamped >= 6.4 ? '需警戒' : '偏薄';

  const upgradeTip =
    fName === '5-2-3' && oppHas3Mid
      ? `踢 ${opponentId} 打阵地防守时建议切「务实抗强（5-2-2-1）」或将右路 W 改为 TW、PFB 改为 HFB，补强回防稳定性。`
      : fName === '5-2-3' && rightUnprotected
        ? '若对手左边锋连续造险，把右前腰无球角色从 W 改为 TW（回追型边锋），或把右边卫 PFB 降为 HFB 即可大幅提升阵地稳固度。'
        : fName === '5-2-3'
          ? '当前双翼已配妥防守保护；5-2-3 偏重主动压迫抢开局，体能下降或领先阶段建议切 5-2-2-1 / 5-4-1 锁胜。'
          : fName === '5-2-2-1'
            ? '阵地平衡度最佳；如需反抢抢开局可切 5-2-3 高位逼抢，守领先直接切 5-4-1。'
            : '5-4-1 阵地铁桶非常牢固，配合对核心出球手的「迫使弱势脚」OI 即可稳守反击。';

  return {
    formationCode: fName,
    score10: clamped,
    level,
    strengthSummary: strengths[0] ?? '五后卫防线基础人数充足，禁区正面防空稳健',
    weakSpot: weakSpots[0],
    upgradeTip,
  };
}

/**
 * Maps concise OI pitch badges directly onto exact opponent player indices
 * so the user sees opposition instructions working LIVE on the 2D board!
 */
export function resolveOpponentOiBadges(
  opponentId: OpponentFormationId
): { awayIdx: number; text: string }[] {
  switch (opponentId) {
    case '4-2-3-1':
      return [
        { awayIdx: 8, text: '贴·逼·弱' }, // AM
        { awayIdx: 5, text: '紧逼·弱' },  // RDM
        { awayIdx: 7, text: '逼·弱脚' },  // RW
        { awayIdx: 9, text: '逼·弱脚' },  // LW
      ];
    case '4-3-3':
      return [
        { awayIdx: 5, text: '贴·逼·弱' }, // single DM
        { awayIdx: 6, text: '紧逼·凶' },  // RCM
        { awayIdx: 8, text: '禁贴·逼弱' }, // RW
        { awayIdx: 9, text: '禁贴·逼弱' }, // LW
      ];
    case '4-4-2':
      return [
        { awayIdx: 5, text: '紧逼·弱' },  // RM
        { awayIdx: 6, text: '紧逼·凶' },  // RCM
        { awayIdx: 10, text: '贴防·弱' }, // TF
      ];
    case '4-4-2-diamond':
      return [
        { awayIdx: 8, text: '贴·逼·凶' }, // AM tip
        { awayIdx: 5, text: '紧逼·弱' },  // single DM
        { awayIdx: 1, text: '紧逼·弱' },  // RB
        { awayIdx: 4, text: '紧逼·弱' },  // LB
      ];
    case '4-1-4-1':
      return [
        { awayIdx: 5, text: '紧逼·弱' },  // SDM
        { awayIdx: 6, text: '逼·弱脚' },  // RM
        { awayIdx: 10, text: '贴防·弱' }, // CFD
      ];
    case '4-2-2-2':
      return [
        { awayIdx: 7, text: '贴·逼·弱' }, // RAM
        { awayIdx: 8, text: '贴·逼·弱' }, // LAM
        { awayIdx: 9, text: '禁贴·弱' },  // RST
      ];
    case '3-4-2-1':
      return [
        { awayIdx: 4, text: '紧逼·弱' },  // RWB
        { awayIdx: 7, text: '紧逼·弱' },  // LWB
        { awayIdx: 8, text: '贴·逼·凶' }, // RAM
        { awayIdx: 9, text: '贴·逼·凶' }, // LAM
      ];
    case '3-5-2':
      return [
        { awayIdx: 4, text: '紧逼·弱' },  // RWB
        { awayIdx: 8, text: '紧逼·弱' },  // LWB
        { awayIdx: 5, text: '紧逼·弱' },  // DM
      ];
    case '5-2-3':
      return [
        { awayIdx: 6, text: '紧逼·凶' },  // RDM
        { awayIdx: 8, text: '禁贴·逼弱' }, // RW
        { awayIdx: 9, text: '禁贴·逼弱' }, // LW
        { awayIdx: 1, text: '紧逼·弱' },  // RWB
      ];
    case '5-2-2-1':
      return [
        { awayIdx: 8, text: '贴·逼·凶' }, // RAM
        { awayIdx: 9, text: '贴·逼·凶' }, // LAM
        { awayIdx: 6, text: '紧逼·弱' },  // RDM
      ];
    case '5-3-2':
      return [
        { awayIdx: 1, text: '紧逼·弱' },  // RWB
        { awayIdx: 7, text: '紧逼·弱' },  // DM
        { awayIdx: 9, text: '贴防·弱' },  // RST
      ];
    case '5-4-1':
      return [
        { awayIdx: 10, text: '贴·凶·弱' }, // lone ST
        { awayIdx: 6, text: '紧逼·弱' },   // RM
        { awayIdx: 3, text: '紧逼·弱' },   // CCB
      ];
  }
}
