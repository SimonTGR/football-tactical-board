import type {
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
      '三叉戟 3v3 贴防我方三中卫（右边锋斜压 BGK 封死一侧边中卫、中锋盯居中 CB、左边锋盯另一侧边中卫），双中前卫顶防双后腰，单后腰拖后保护中卫身前——门将 BGK 是后场唯一自由人。',
    escapePlan:
      '既然 10 名外场球员已被 1v1 贴死，不要强行在腰位贴防圈里缠斗！由自由门将 BGK 控球吸住压上的右边锋，直接越过第一道紧逼长传/直传找前场拉开的 CHF 脱困。对方退回 4-3-3/4-5-1 落位后，重点转为阵地战用双 10 号夹击孤立单后腰。',
    buildupTag: 'BGK 越线 → 直找 CHF',
    fm26Note: '保持双留守（DLP+DM）+ 务实 5-2-2-1 防三叉戟快反；破第一道线后看阵地如何夹击单腰。',
  },
  '4-4-2': {
    model: 'front-m2m',
    shortLabel: '双锋+边卫10v10贴逼',
    title: '4-4-2 完整 10v10 高位贴逼（WM 顶 BCB + 双锋锁 CB/WCB）',
    mechanism:
      '边前卫 WM 前顶贴住左中卫 BCB，右前锋 CFD 斜压门将 BGK 并影子封死居中前提的 CB，左前锋 TF 直盯右中卫 WCB；平行双中场紧跟双后腰，边后卫压住翼卫——全场只有门将 BGK 无人看防。',
    escapePlan:
      '10 名外场球员已被 1v1 贴死（三中卫和双后腰全被跟住），不要强行横导或硬塞双腰！由自由门将 BGK 持球吸住压上的 CFD，直接越过第一道线长传/直传找前场回撤拉开的 DLF 接应脱困。对方边前卫与双中场回撤很快，破线后重点进入阵地战打穿平行双中场。',
    buildupTag: 'BGK 越线 → 直找 DLF',
    fm26Note: '高位保双腰 DLP+DM 防双锋直塞反击；进攻启动遇 10v10 紧逼可切「跳过逼抢」或让 BGK 直找 DLF，对手退入中位再考虑把右腰提为 BBM。',
  },
  '4-4-2-diamond': {
    model: 'front-m2m',
    shortLabel: '窄菱形中路合围',
    title: '4-4-2 菱形高位（中路重兵合围、两翼放空）',
    mechanism:
      '双锋加前腰三人死锁我方三中卫与双后腰，两名中前卫内收护肋；整条边线完全依赖边后卫独守。',
    escapePlan:
      '绝不在中路合围圈里短传冒险！门将 BGK 控球吸住压上的右前锋后，直接分边找空旷走廊里的左翼卫 AWB 安全推过中线，进入阵地战持续打击对方弱侧单边后卫。',
    buildupTag: 'BGK 分边 → 直找 AWB',
    fm26Note: '直接切「大幅拉开 + 推进：两翼 + 双 AWB」，用宽度化解窄菱形高压与阵地防线。',
  },
  '4-1-4-1': {
    model: 'box-shadow',
    shortLabel: '单锋引流·8号扑中卫',
    title: '4-1-4-1 单锋引流 + 强侧 8 号扑 BCB 遮挡 DLP',
    mechanism:
      '单中锋斜压门将 BGK 并影子封死右中卫 WCB，诱球发向左中卫 BCB 后，强侧 8 号（RCM）弧线扑上并遮挡后腰 DLP；边前卫盯紧翼卫出口，单后腰保护中卫身前。',
    escapePlan:
      '球到 BCB 后不硬传被遮死的 DLP，而是贴地直塞回撤到盲区的 AP，再由 AP 一脚回敲给正面解套的 DLP（第三人脱困），安全推过半场进入阵地战围攻五中场。',
    buildupTag: '直塞 AP → 回做 DLP',
    fm26Note: '切忌急躁长传瞎打，耐心用「穿透压迫 + 平衡接球」把球送到线间 AP 脚下。',
  },
  '4-4-1-1': {
    model: 'box-shadow',
    shortLabel: '单锋引流·前腰扑中卫',
    title: '4-4-1-1 2后腰单锋引流 + 前腰 AM 扑 BCB 遮挡 DLP',
    mechanism:
      '单中锋斜压门将 BGK 并影子封死右中卫 WCB，诱球发向左中卫 BCB 后，前腰 AM 弧线扑上并遮挡后腰 DLP；双边前卫顶防翼卫，双后腰沉在双中卫身前护住弧顶。',
    escapePlan:
      '球到 BCB 后不硬传被遮死的 DLP，而是贴地直塞回撤到盲区的 AP，再由 AP 一脚回敲给正面解套的 DLP（第三人脱困），安全通过前腰与单锋第一道线，直指前腰与双后腰之间的空层。',
    buildupTag: '直塞 AP → 回做 DLP',
    fm26Note: '进攻启动设「穿透压迫」+ 球门球「短传找中后卫」，利用双腰沉后留出的中场空层稳定推进。',
  },
  '4-2-2-2': {
    model: 'front-m2m',
    shortLabel: '四人前场疯抢',
    title: '4-2-2-2 双锋双前腰高位疯抢（中路四人绞杀）',
    mechanism:
      '右前腰 RAM 顶住左中卫 BCB、左前腰 LAM 盯右翼卫 WB，右前锋 TCF 斜压门将影子封死居中中卫、左前锋直盯 WCB，双后腰紧跟双腰——压迫极凶但边线与四后卫身后空当极大。',
    escapePlan:
      '绝不跟四人疯抢圈在禁区前硬拼脚下！直接「跳过逼抢」，由门将 GK 控球诱压后直接长传越过第一道线找前插 CHF 推进至对方半场；即使对方回追落位，也已安全把战场推离自家禁区。',
    buildupTag: 'GK 跳过逼抢 → 长传 CHF',
    fm26Note: '对高位 4-2-2-2 切务实低位 5-4-1 + 「跳过逼抢 + 推进两翼 + 多传空当」，大幅降低后场丢球。',
  },
  '5-2-3': {
    model: 'mirror-m2m',
    shortLabel: '10v10 镜像人盯人',
    title: '5-2-3 镜像 10v10 人盯人高位逼抢（BGK 唯一自由人）',
    mechanism:
      'FM26 里 5-2-3 对我方 3-4-2-1 天然是完全镜像对位：前场三叉戟 3v3 盯三中卫、双翼卫 2v2 顶双翼卫、双后腰 2v2 锁双腰、三中卫 3v3 看两前腰与中锋——全场只有门将 BGK 无人看防。',
    escapePlan:
      '不要在 1v1 贴死时强行短传中路！由自由门将 BGK 持球吸住压上的右边锋，直接绕线/长传越过第一道紧逼找前插 CHF 推进至对方半场。因为对方双翼卫回防极快，破线后通常会落入 5-2-3 阵地战，真正破局点在下半篇的阵地结构弱点。',
    buildupTag: 'BGK 越线 → 直找 CHF',
    fm26Note: '面对高位 5-2-3 先稳守 DLP+DM 双腰抗三叉戟反击，前锋必切 CHF 拉扯三中卫结合部。',
  },
  '3-4-2-1': {
    model: 'mirror-m2m',
    shortLabel: '10v10 镜像人盯人',
    title: '3-4-2-1 镜像 10v10 人盯人高位逼抢（BGK 唯一自由人）',
    mechanism:
      '同阵型完全对位兑子：每名外场球员都有直接对位者，差异只在于对方将无球角色设得更激进（SWCB/PDM/PWB）还是偏保守（CWCB/SDM/HWB）。',
    escapePlan:
      '唯一稳定多出的人数是门将 BGK。通过 BGK 控球诱压右前腰，直接绕线/长传越过第一道紧逼找前场跑空当的 CHF 推进至对方半场；进入中前场阵地战后，靠盘带突破、跑位换位与节奏变化打破 1v1 兑子。',
    buildupTag: 'BGK 越线 → 直找 CHF',
    fm26Note: '启用「鼓励盘带 + 加快节奏 + CHF」制造 1v1 过人与纵深错位，打乱对手盯人链条。',
  },
  '5-2-2-1': {
    model: 'box-shadow',
    shortLabel: '单锋引流·前腰扑中卫',
    title: '5-2-2-1 单锋引流 + 强侧前腰扑 BCB 遮挡 DLP',
    mechanism:
      '单锋斜压门将 BGK 并影子封死右中卫 WCB，诱球发向左中卫 BCB 后，强侧前腰弧线扑上并遮挡后腰 DLP；双翼卫顶防边线，双后腰盯住中路。',
    escapePlan:
      '球到 BCB 后不硬传被遮死的 DLP，而是贴地直塞回撤到盲区的 AP，再由 AP 一脚回敲给正面解套的 DLP（第三人脱困），安全通过第一道线后转入阵地战拉扯五后卫两翼间距。',
    buildupTag: '直塞 AP → 回做 DLP',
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
      '5-4-1 极少全员疯抢，我方从容由 BGK→BCB→左翼卫 AWB 向左吸引倾斜，再经 DLP 大范围斜长传转移至弱侧右翼卫 WB，轻松推进进入 30 米区阵地攻坚。',
    buildupTag: '左引倾斜 → DLP 转 WB',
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
  '4-4-1-1',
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
    case '4-4-1-1': return '前腰与双腰脱节';
    case '4-2-2-2': return '中路疯抢身后空';
    case '3-4-2-1': return '镜像 1v1 靠错位';
    case '3-5-2': return '三中场厚·单翼卫弱';
    case '5-2-3': return '双腰偏少·结合部宽';
    case '5-2-2-1': return '中路拥挤·两翼可拉';
    case '5-3-2': return '三中场厚·单翼卫弱';
    case '5-4-1': return '九人缩壳怕高空';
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
    desc: '对手深缩禁区铁桶大巴，按对手锋线人数自动选用 2-2-5-1（单锋五卫）/ 3-1-5-1（单锋四卫）/ 3-2-5（双锋或三叉戟）破密防',
  },
};

export interface SuggestedPiTip {
  slotIndex: number;
  targetLabel: string;
  phase: 'ip' | 'oop';
  instruction: string;
  reason: string;
}

export type LowBlockAttackMode = '2-2-5-1' | '3-1-5-1' | '3-2-5';

/**
 * Splits low-block setups realistically by opponent striker count & back line:
 *   - 5-4-1 / 5-2-2-1 (1-striker back-5 cement wall) -> 2-2-5-1 (OCB + IWB + DLP + DM)
 *   - 4-1-4-1 / 4-2-3-1 / 4-3-3 (1-striker back-4 shell) -> 3-1-5-1 (3 CB + DLP + BBM)
 *   - 5-3-2 / 3-5-2 / 4-4-2 / 4-2-2-2 / 4-4-2-diamond / 5-2-3 / 3-4-2-1 -> 3-2-5 (3 CB + DLP + DM + Dual AWB)
 */
export function getLowBlockAttackMode(id: OpponentFormationId): LowBlockAttackMode {
  if (id === '5-4-1' || id === '5-2-2-1') return '2-2-5-1';
  if (
    id === '4-1-4-1' ||
    id === '4-4-1-1' ||
    id === '4-2-3-1' ||
    id === '4-3-3'
  ) {
    return '3-1-5-1';
  }
  return '3-2-5';
}

function buildSuggestedPIs(
  opponentId: OpponentFormationId,
  blockHeight: OpponentBlockHeight
): SuggestedPiTip[] {
  if (blockHeight === 'low') {
    const mode = getLowBlockAttackMode(opponentId);
    if (opponentId === '5-4-1') {
      return [
        {
          slotIndex: 6,
          targetLabel: 'WB(L) AWB',
          phase: 'ip',
          instruction: '传中策略：找站桩中锋',
          reason: '配 TF 立体轰炸九人水泥墙，传中优先砸向中锋头顶争顶摆渡',
        },
        {
          slotIndex: 3,
          targetLabel: 'D(CR) OCB',
          phase: 'ip',
          instruction: '传中策略：找站桩中锋',
          reason: '右中卫套边起球同样瞄准 TF，最大化禁区高空对抗优势',
        },
        {
          slotIndex: 4,
          targetLabel: 'DM(L) DLP',
          phase: 'ip',
          instruction: '射门：减少射门',
          reason: '避免破铁桶时在 30 米外盲目浪射丢掉围攻球权',
        },
      ];
    }
    if (mode === '2-2-5-1') {
      return [
        {
          slotIndex: 4,
          targetLabel: 'DM(L) DLP',
          phase: 'ip',
          instruction: '射门：减少射门',
          reason: '稳住围城二点球权分配，不打无把握远射',
        },
        {
          slotIndex: 7,
          targetLabel: 'AM(CL) AP',
          phase: 'ip',
          instruction: '进攻宽度：跑肋部空间接球',
          reason: '拉扯五后卫中肋结合部，帮两翼套边撕开传球角度',
        },
        {
          slotIndex: 6,
          targetLabel: 'WB(L) AWB',
          phase: 'ip',
          instruction: '传中点：下底传中',
          reason: '低位密集防线提前传中易被顶出，下底倒三角更致命',
        },
      ];
    }
    if (mode === '3-1-5-1') {
      return [
        {
          slotIndex: 4,
          targetLabel: 'DM(L) DLP',
          phase: 'ip',
          instruction: '射门：减少射门',
          reason: '单枢轴坐镇弧顶外梳理球权，把终结权交给前插 BBM 与 SS',
        },
        {
          slotIndex: 8,
          targetLabel: 'AM(CR) AP',
          phase: 'ip',
          instruction: '进攻宽度：跑肋部空间接球',
          reason: '与前插 BBM 错开纵深走廊，避免在弧顶挤成一团',
        },
        {
          slotIndex: 5,
          targetLabel: 'DM(R) BBM',
          phase: 'ip',
          instruction: '向前插上：增加插上',
          reason: '体能充足时加强冲禁区频率，多点抢点打破单锋四卫铁桶',
        },
      ];
    }
    return [
      {
        slotIndex: 6,
        targetLabel: 'WB(L/R) AWB',
        phase: 'ip',
        instruction: '传中点：下底传中',
        reason: '双 AWB 拉满边线后压到底线起低平球，避开对方中卫正面高空球',
      },
      {
        slotIndex: 4,
        targetLabel: 'DM(L) DLP',
        phase: 'ip',
        instruction: '射门：减少射门',
        reason: '耐心调度双边换位拉扯低位防线，少打远射送回反击机会',
      },
      {
        slotIndex: 7,
        targetLabel: 'AM(CL) SS',
        phase: 'ip',
        instruction: '进攻宽度：跑肋部空间接球',
        reason: '斜插对手边卫与中卫结合部接倒三角推射',
      },
    ];
  }

  if (opponentId === '4-4-2-diamond' || opponentId === '3-5-2' || opponentId === '5-3-2') {
    return [
      {
        slotIndex: 6,
        targetLabel: 'WB(L/R) AWB',
        phase: 'ip',
        instruction: '进攻宽度：抱紧边路',
        reason: '把对方单边卫/翼卫拉到极限边线，扩大强弱侧换边收益',
      },
      {
        slotIndex: 4,
        targetLabel: 'DM(L) DLP',
        phase: 'ip',
        instruction: '射门：减少射门',
        reason: '优先通过大范围转移调度两翼，而非强行中路起脚',
      },
    ];
  }

  if (opponentId === '5-2-3' || opponentId === '3-4-2-1') {
    return [
      {
        slotIndex: 10,
        targetLabel: 'ST(C) CHF',
        phase: 'ip',
        instruction: '盘带频率：增加盘带',
        reason: '球员盘带/爆发力过关时，靠 1v1 突破更容易打乱镜像人盯人',
      },
      {
        slotIndex: 7,
        targetLabel: 'AM(CL) SS',
        phase: 'ip',
        instruction: '进攻宽度：跑肋部空间接球',
        reason: '斜插三中卫结合部制造换防错位，避免被中卫原位盯死',
      },
      {
        slotIndex: 1,
        targetLabel: 'D(CL/CR) 中卫',
        phase: 'oop',
        instruction: '抢断：谨慎抢断',
        reason: '若边中卫速度偏慢或已背黄牌，改谨慎防被对手快马反击造牌',
      },
    ];
  }

  return [
    {
      slotIndex: 4,
      targetLabel: 'DM(L) DLP',
      phase: 'ip',
      instruction: '射门：减少射门',
      reason: '减少低收益远射，保持耐心把球渗透进对手线间与肋部',
    },
    {
      slotIndex: 7,
      targetLabel: 'AM(CL) SS',
      phase: 'ip',
      instruction: '进攻宽度：跑肋部空间接球',
      reason: '主动寻找对手边卫与中卫之间的空当接应直塞或倒三角',
    },
    {
      slotIndex: 1,
      targetLabel: 'D(CL/CR) 中卫',
      phase: 'oop',
      instruction: '抢断：谨慎抢断',
      reason: '视临场黄牌与球员防守属性按需开启，避免禁区前送定位球',
    },
  ];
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
  suggestedPIs: SuggestedPiTip[];
}

export interface DualPhaseCombo {
  ip: OpponentFormationId;
  oop: OpponentFormationId;
  label: string;
  desc: string;
}

/** Most common FM26 real-matchup dual-phase opponent pairings (IP attacking vs OOP defending). */
export const COMMON_DUAL_PHASE_COMBOS: DualPhaseCombo[] = [
  { ip: '4-2-3-1', oop: '4-4-2', label: '攻4231/防442', desc: '有球前腰组织，无球双锋平行压迫' },
  { ip: '4-3-3', oop: '4-1-4-1', label: '攻433/防4141', desc: '有球三叉戟控压，无球边锋回撤五中场' },
  { ip: '4-2-3-1', oop: '4-4-1-1', label: '攻4231/防4411', desc: 'FM26 常见：有球 4-2-3-1 拉边，无球双腰后撤 4-4-1-1 2后腰' },
  { ip: '3-4-2-1', oop: '5-2-3', label: '攻3421/防523', desc: '有球双10号压肋，无球五后卫镜像逼抢' },
  { ip: '3-4-2-1', oop: '5-2-2-1', label: '攻3421/防5221', desc: '有球双10号压肋，无球收缩双腰盒形防线' },
];

/**
 * Applies the OOP defensive structure matching the opponent's IP attacking shape
 * without touching our IP attacking roles or shape.
 */
function applyHighPress5221Oop(nextTactic: TacticConfig): void {
  const src = PRESTON_TACTICS['pne-pragmatic'];
  const highOop = PRESTON_TACTICS['pne-possession'].instructions.outOfPossession;
  nextTactic.oopFormationName = '5-2-2-1 高位锁肋';
  nextTactic.instructions.outOfPossession = {
    ...highOop,
    lineOfEngagement: 'high',
    defensiveLine: 4,
    triggerPress: 4,
    defensiveTransition: 'counter-press',
    defensiveLineBehaviour: 'balanced',
    crossEngagement: 'stop',
    pressingTrap: 'outside',
    preventShortGk: true,
  };
  nextTactic.slots = nextTactic.slots.map((slot, idx) => ({
    ...slot,
    oopPosGroup: src.slots[idx].oopPosGroup,
    oopPosLabel: src.slots[idx].oopPosLabel,
    oopRole: src.slots[idx].oopRole,
    oopPos: { ...src.slots[idx].oopPos },
  }));
}

function syncOopForOpponentIp(
  nextTactic: TacticConfig,
  opponentIpId: OpponentFormationId,
  blockHeight: OpponentBlockHeight
): void {
  const copyOopFrom = (presetId: TacticPresetId) => {
    const src = PRESTON_TACTICS[presetId];
    nextTactic.oopFormationName = src.oopFormationName;
    nextTactic.instructions.outOfPossession = { ...src.instructions.outOfPossession };
    nextTactic.slots = nextTactic.slots.map((slot, idx) => ({
      ...slot,
      oopPosGroup: src.slots[idx].oopPosGroup,
      oopPosLabel: src.slots[idx].oopPosLabel,
      oopRole: src.slots[idx].oopRole,
      oopPos: { ...src.slots[idx].oopPos },
    }));
  };

  if (blockHeight === 'low') {
    if (opponentIpId === '5-2-3') {
      nextTactic.slots[9].oopRole = 'HFB';
      nextTactic.instructions.outOfPossession.crossEngagement = 'stop';
    }
    return;
  }

  if (
    opponentIpId === '4-3-3' ||
    opponentIpId === '4-4-2-diamond' ||
    opponentIpId === '3-5-2' ||
    opponentIpId === '5-3-2'
  ) {
    // Keep proactive high press & initiative, only switch OOP shape to 5-2-2-1 to close 2v3 midfield gap!
    // Users facing a much stronger side can manually click top-bar「务实抗强」to drop into mid-block regroup.
    applyHighPress5221Oop(nextTactic);
  } else if (opponentIpId === '4-2-2-2') {
    copyOopFrom(blockHeight === 'high' ? 'pne-counter' : 'pne-pragmatic');
  } else if (opponentIpId === '5-2-3') {
    nextTactic.slots[9].oopRole = 'HFB';
    nextTactic.instructions.outOfPossession.crossEngagement = 'stop';
  }
}

/**
 * Resolves the exact zero-conflict FM26 TacticConfig holistically from:
 *   1. Opponent OOP defensive block / pressing intensity (high / mid / low) & OOP formation
 *   2. Opponent OOP back-line structure (back-4 dual CB vs back-3/5 triple CB)
 *   3. Opponent OOP formation structural weakness (midfield / flanks / single pivot / packed shell / mirror)
 *   4. Always syncs our OOP defense (single-phase OR dual-phase) to counter opponentIpId's attacking shape!
 */
export function resolveDynamicMatchupTactic(
  opponentIpId: OpponentFormationId,
  blockHeight: OpponentBlockHeight,
  opponentOopId: OpponentFormationId = opponentIpId
): { nextPresetId: TacticPresetId; nextTactic: TacticConfig } {
  const opponentId = opponentOopId;
  const isBack5 = isBackFiveOpponent(opponentId);
  const guide = MATCHUP_GUIDES[opponentId];

  const finalize = (nextPresetId: TacticPresetId, nextTactic: TacticConfig) => {
    syncOopForOpponentIp(nextTactic, opponentIpId, blockHeight);
    return { nextPresetId, nextTactic };
  };

  // ==================== CASE 1: LOW BLOCK (按对手锋线与后防线细分 2-2-5-1 / 3-1-5-1 / 3-2-5 + 无球 5-2-3 反抢) ====================
  if (blockHeight === 'low') {
    const nextTactic = cloneTactic(PRESTON_TACTICS['pne-breaker']);
    const ip = nextTactic.instructions.inPossession;
    const oop = nextTactic.instructions.outOfPossession;
    const mode = getLowBlockAttackMode(opponentId);

    if (mode === '2-2-5-1') {
      // Single-striker back-5 cement wall (5-4-1 / 5-2-2-1): OCB + IWB + DM (5 rest defenders)
      nextTactic.slots[1].ipRole = 'WCB';
      nextTactic.slots[2].ipRole = 'BCB';
      nextTactic.slots[3].ipRole = 'OCB';
      nextTactic.slots[4].ipRole = 'DLP';
      nextTactic.slots[5].ipRole = 'DM';
      nextTactic.slots[6].ipRole = 'AWB';
      nextTactic.slots[9].ipRole = 'IWB';

      if (opponentId === '5-4-1') {
        nextTactic.slots[10].ipRole = 'TF';
        ip.patience = 'standard';
        ip.crossingStyle = 'whipped';
        ip.supportingRuns = 'overlap-l';
        ip.passReception = 'balanced';
      } else {
        // 5-2-2-1 packed middle
        nextTactic.slots[10].ipRole = 'CHF';
        ip.progressThrough = 'flanks';
        ip.attackingWidth = 5;
        ip.supportingRuns = 'overlap-l';
        ip.patience = 'standard';
        ip.crossingStyle = 'low';
        ip.passReception = 'balanced';
      }
    } else if (mode === '3-1-5-1') {
      // Single-striker back-4 shell (4-1-4-1 / 4-2-3-1 / 4-3-3): keep 3 CBs + BBM box crasher!
      nextTactic.slots[1].ipRole = 'BCB';
      nextTactic.slots[2].ipRole = 'CB';
      nextTactic.slots[3].ipRole = 'WCB';
      nextTactic.slots[4].ipRole = 'DLP';
      nextTactic.slots[5].ipRole = 'BBM';
      nextTactic.slots[6].ipRole = 'AWB';
      nextTactic.slots[9].ipRole = 'WB';
      nextTactic.slots[10].ipRole = opponentId === '4-3-3' ? 'CHF' : 'P';
      ip.progressThrough = 'middle';
      ip.attackingWidth = 4;
      ip.patience = 'work-box';
      ip.crossingStyle = 'low';
      ip.passReception = 'balanced';
      ip.supportingRuns = 'balanced';
    } else {
      // Dual-striker / front-3 counter low blocks (5-3-2 / 3-5-2 / 4-4-2 / 4-2-2-2 / 4-4-2-diamond / 5-2-3 / 3-4-2-1)
      // Keep 3 CBs + double pivot DLP + DM (3+2 rest defence!) + dual AWB width
      nextTactic.slots[1].ipRole = 'BCB';
      nextTactic.slots[2].ipRole = 'CB';
      nextTactic.slots[3].ipRole = 'WCB';
      nextTactic.slots[4].ipRole = 'DLP';
      nextTactic.slots[5].ipRole = 'DM';
      nextTactic.slots[6].ipRole = 'AWB';
      nextTactic.slots[9].ipRole = 'AWB';

      if (opponentId === '3-5-2' || opponentId === '4-4-2-diamond') {
        nextTactic.slots[1].ipRole = 'WCB';
        nextTactic.slots[10].ipRole = 'CHF';
        ip.progressThrough = 'flanks';
        ip.attackingWidth = 5;
        ip.supportingRuns = 'overlap-both';
        ip.patience = 'standard';
        ip.crossingStyle = 'low';
        ip.passReception = 'balanced';
      } else if (opponentId === '5-2-3' || opponentId === '3-4-2-1') {
        nextTactic.slots[10].ipRole = 'CHF';
        ip.progressThrough = 'middle';
        ip.attackingWidth = 4;
        ip.supportingRuns = 'balanced';
        ip.patience = 'work-box';
        ip.crossingStyle = 'low';
        ip.passReception = 'balanced';
        if (opponentId === '5-2-3') {
          nextTactic.slots[9].oopRole = 'HFB';
          oop.crossEngagement = 'stop';
        }
      } else {
        // 5-3-2 / 4-4-2 / 4-2-2-2
        nextTactic.slots[10].ipRole = 'P';
        ip.progressThrough = opponentId === '5-3-2' ? 'flanks' : 'middle';
        ip.attackingWidth = opponentId === '5-3-2' ? 5 : 4;
        ip.supportingRuns = opponentId === '5-3-2' ? 'overlap-both' : 'balanced';
        ip.patience = 'work-box';
        ip.crossingStyle = 'low';
        ip.passReception = 'balanced';
      }
    }

    oop.lineOfEngagement = 'high';
    oop.defensiveLine = 4;
    oop.defensiveTransition = 'counter-press';
    oop.preventShortGk = true;

    return finalize('pne-breaker', nextTactic);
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
      return finalize('pne-counter', nextTactic);
    }

    // Against high-pressing 4-3-3, keep proactive initiative (积极进取 + 高位 5-2-2-1 反抢) while double-10s hit single DM.
    // Users facing a much stronger 4-3-3 can manually click top-bar「务实抗强」to retreat to mid-block regroup.
    if (opponentId === '4-3-3') {
      const nextTactic = cloneTactic(PRESTON_TACTICS['pne-possession']);
      const ip = nextTactic.instructions.inPossession;
      nextTactic.mentality = 5;
      nextTactic.slots[1].ipRole = 'WCB';
      nextTactic.slots[2].ipRole = 'BCB';
      nextTactic.slots[3].ipRole = 'WCB';
      nextTactic.slots[4].ipRole = 'DLP';
      nextTactic.slots[5].ipRole = 'DM';
      nextTactic.slots[6].ipRole = 'WB';
      nextTactic.slots[7].ipRole = 'AP';
      nextTactic.slots[8].ipRole = 'CHM';
      nextTactic.slots[9].ipRole = 'WB';
      nextTactic.slots[10].ipRole = 'CHF';
      ip.buildUpStrategy = 'play-through';
      ip.progressThrough = 'middle';
      ip.passingDirectness = 3;
      ip.attackingWidth = 4;
      ip.passReception = 'balanced';
      ip.tempo = 3;
      return finalize('pne-possession', nextTactic);
    }

    // All other high-press opponents: PURE 3-2-4-1 base (DLP + DM 5-man rest defence + BGK +1 buildup)
    // Tuned strictly by back-line (dual CB -> DLF vs triple CB -> CHF) & formation weakness!
    const nextTactic = cloneTactic(PRESTON_TACTICS['pne-possession']);
    const ip = nextTactic.instructions.inPossession;
    const oop = nextTactic.instructions.outOfPossession;

    nextTactic.mentality = 5;
    nextTactic.slots[4].ipRole = 'DLP';
    nextTactic.slots[5].ipRole = 'DM'; // Keep double pivot against High Press!
    nextTactic.slots[10].ipRole =
      isBack5 || opponentId === '4-1-4-1' || opponentId === '4-4-1-1' ? 'CHF' : 'DLF';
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
      // Packed middle with dual 10s -> CHF + wide flank switches (balanced runs so SS stays sharp)
      ip.passingDirectness = 2;
      ip.tempo = 3;
      ip.attackingWidth = 5;
      ip.progressThrough = 'flanks';
      ip.supportingRuns = 'balanced';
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

    return finalize('pne-possession', nextTactic);
  }

  // ==================== CASE 3: MID BLOCK (中位封锁 → 对可控双中场放出 BBM 演化 3-1-5-1!) ====================
  if (opponentId === '4-3-3') {
    const nextTactic = cloneTactic(PRESTON_TACTICS['pne-possession']);
    const ip = nextTactic.instructions.inPossession;
    nextTactic.mentality = 5;
    nextTactic.slots[1].ipRole = 'WCB';
    nextTactic.slots[2].ipRole = 'BCB';
    nextTactic.slots[3].ipRole = 'WCB';
    nextTactic.slots[4].ipRole = 'DLP';
    nextTactic.slots[5].ipRole = 'DM';
    nextTactic.slots[6].ipRole = 'WB';
    nextTactic.slots[7].ipRole = 'AP';
    nextTactic.slots[8].ipRole = 'CHM';
    nextTactic.slots[9].ipRole = 'WB';
    nextTactic.slots[10].ipRole = 'CHF';
    ip.buildUpStrategy = 'play-through';
    ip.progressThrough = 'middle';
    ip.passingDirectness = 3;
    ip.attackingWidth = 4;
    ip.passReception = 'balanced';
    ip.tempo = 3;
    return finalize('pne-possession', nextTactic);
  }

  const adj = guide.quickAdjustments;
  const presetId: TacticPresetId =
    opponentId === '4-2-2-2'
      ? 'pne-pragmatic'
      : adj.oopFormationOverride ?? 'pne-possession';
  const nextTactic = cloneTactic(PRESTON_TACTICS[presetId]);

  if (opponentId === '4-2-2-2') {
    nextTactic.mentality = 4;
    nextTactic.slots[10].ipRole = 'CHF';
    return finalize('pne-pragmatic', nextTactic);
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

  // Against mid-block single-striker / flat-double-CM shapes (4-2-3-1 / 4-4-2 / 4-1-4-1 / 3-4-2-1),
  // BBM creates a 3-1-5-1 overload; ALWAYS pair with pinning CHF (never dropping DLF) so AP/SS/BBM don't crowd!
  // Against mid-block 5-2-3 (front-3 counters), keep double pivot DM + DLP (3-2-5).
  // Against mid-block 5-3-2 (2 strikers), keep 3 CBs + DLP + DM (3-2-5), never strip a CB to 2-2-5-1!
  if (
    opponentId === '4-2-3-1' ||
    opponentId === '4-4-2' ||
    opponentId === '4-1-4-1' ||
    opponentId === '4-4-1-1' ||
    opponentId === '3-4-2-1'
  ) {
    nextTactic.slots[5].ipRole = 'BBM';
    nextTactic.slots[10].ipRole = 'CHF';
  } else if (opponentId === '5-2-3' || opponentId === '5-3-2') {
    nextTactic.slots[5].ipRole = 'DM';
    nextTactic.slots[10].ipRole = 'CHF';
  }

  return finalize(presetId, nextTactic);
}

/**
 * Always links the user's manually chosen base style (美丽传控 / 务实抗强 / 低位防反)
 * with the selected opponent IP/OOP formation and manually chosen block height:
 *   - 'pne-possession': proactive FM26 counter-adaptations (5-2-3 / high 5-2-2-1 / 3-1-5-1 / 3-2-5 / 2-2-5-1)
 *   - 'pne-pragmatic':  preserves 攻守平衡 + 5-2-2-1 中位锁肋 + DLP/DM while adapting IP attacking roles & width
 *   - 'pne-counter':    preserves 小心谨慎 + 5-4-1 低位铁桶 while adapting striker & flank escape nuances
 */
export function resolveStyleMatchupTactic(
  baseStyleId: TacticPresetId,
  opponentIpId: OpponentFormationId,
  blockHeight: OpponentBlockHeight,
  opponentOopId: OpponentFormationId = opponentIpId
): { nextPresetId: TacticPresetId; nextTactic: TacticConfig } {
  if (baseStyleId === 'pne-possession' || baseStyleId === 'pne-breaker') {
    const res = resolveDynamicMatchupTactic(opponentIpId, blockHeight, opponentOopId);
    return { nextPresetId: 'pne-possession', nextTactic: res.nextTactic };
  }

  const isBack5 = isBackFiveOpponent(opponentOopId);
  const isNarrow =
    opponentOopId === '4-4-2-diamond' ||
    opponentOopId === '3-5-2' ||
    opponentOopId === '5-3-2';

  if (baseStyleId === 'pne-pragmatic') {
    const nextTactic = cloneTactic(PRESTON_TACTICS['pne-pragmatic']);
    const ip = nextTactic.instructions.inPossession;
    const oop = nextTactic.instructions.outOfPossession;

    if (blockHeight === 'low') {
      if (opponentOopId === '5-4-1') {
        nextTactic.slots[6].ipRole = 'AWB';
        nextTactic.slots[10].ipRole = 'TF';
        ip.crossingStyle = 'whipped';
        ip.patience = 'standard';
        ip.attackingWidth = 5;
        ip.progressThrough = 'flanks';
      } else if (isBack5 || isNarrow) {
        nextTactic.slots[6].ipRole = 'AWB';
        nextTactic.slots[9].ipRole = 'AWB';
        nextTactic.slots[10].ipRole = 'CHF';
        ip.attackingWidth = 5;
        ip.progressThrough = 'flanks';
        ip.patience = 'work-box';
        ip.crossingStyle = 'low';
      } else {
        nextTactic.slots[10].ipRole = opponentOopId === '4-3-3' ? 'CHF' : 'P';
        ip.attackingWidth = 4;
        ip.progressThrough = 'middle';
        ip.patience = 'work-box';
        ip.crossingStyle = 'low';
      }
    } else {
      nextTactic.slots[10].ipRole =
        isBack5 ||
        opponentOopId === '4-1-4-1' ||
        opponentOopId === '4-4-1-1' ||
        opponentOopId === '4-3-3' ||
        opponentOopId === '4-2-2-2'
          ? 'CHF'
          : 'DLF';

      if (isNarrow) {
        nextTactic.slots[6].ipRole = 'AWB';
        nextTactic.slots[9].ipRole = 'AWB';
        ip.attackingWidth = 5;
        ip.progressThrough = 'flanks';
        ip.supportingRuns = 'overlap-both';
      } else if (opponentOopId === '5-2-2-1') {
        ip.attackingWidth = 5;
        ip.progressThrough = 'flanks';
        ip.supportingRuns = 'overlap-l';
      } else if (blockHeight === 'high' && opponentOopId === '4-2-2-2') {
        ip.buildUpStrategy = 'bypass';
        ip.passingDirectness = 4;
        ip.passReception = 'space';
        ip.progressThrough = 'flanks';
      } else {
        ip.progressThrough = 'middle';
        ip.attackingWidth = 4;
        ip.buildUpStrategy = 'play-through';
      }

      if (blockHeight === 'high' && opponentIpId === '5-2-3') {
        nextTactic.slots[9].oopRole = 'HFB';
        oop.crossEngagement = 'stop';
      }
    }

    return { nextPresetId: 'pne-pragmatic', nextTactic };
  }

  // 'pne-counter': preserve 小心谨慎 + 5-4-1 低位铁桶 while linking key IP nuances
  const nextTactic = cloneTactic(PRESTON_TACTICS['pne-counter']);
  const ip = nextTactic.instructions.inPossession;
  nextTactic.slots[10].ipRole =
    blockHeight === 'low' && opponentOopId === '5-4-1' ? 'TF' : 'CHF';
  if (isNarrow || opponentOopId === '5-2-2-1') {
    ip.attackingWidth = 4;
    ip.progressThrough = 'flanks';
  }
  if (blockHeight === 'low' && opponentOopId === '5-4-1') {
    ip.crossingStyle = 'whipped';
    ip.patience = 'standard';
  }
  return { nextPresetId: 'pne-counter', nextTactic };
}

/**
 * Builds crisp, FM26-accurate「02 · 阵地破局」copy for ALL 12 formations × 3 block heights
 * using the exact three-part formula:
 *   对手弱点（数字算账：几人堵哪、哪条线薄）
 *   我方改法（因果拆解：怎么拉散/转移、为何选此角色与指令）
 *   实机提醒（临场切换/人员微调）
 */
function buildSettledAttackCopy(
  opponentId: OpponentFormationId,
  blockHeight: OpponentBlockHeight,
  backLineLabel: string,
  weaknessLabel: string
): { title: string; detail: string } {
  const mode = getLowBlockAttackMode(opponentId);

  if (opponentId === '5-2-2-1') {
    if (blockHeight === 'high') {
      return {
        title: '绕开中路 4+3 铁盒：走两翼拉散七人墙，再打结合部',
        detail:
          '对手弱点：双前腰 AM + 双后腰 SDM/PDM 组成 4 人中场盒，身后紧贴 3 中卫——总共 7 人堵死中路（硬走中路只是 3v7 / 4v7 撞墙）；但每条边线只有 1 名翼卫独守，没有边锋兜底。\n我方改法：启用「大幅拉开 + 推进：两翼 + 低平球传中」绕开中路 7 人墙。AWB/WB 贴边逼迫对方 WCB 或后腰横移协防，把中路铁盒扯裂；强侧吸引后经 DLP 快速横转弱侧打 1v1，CHF 斜插被拉散的 WCB–SCB 结合部，SS/AP 正面迎倒三角终结。\n实机提醒：走两翼不是为了盲目高空起球，而是把中路 7 人墙拉散再从边肋打回去；双腰保持 DLP+DM 稳防双前腰反击。',
      };
    }
    return {
      title: '2-2-5-1 压扁单翼卫：OCB 套边 2v1 扯裂中路七人墙',
      detail:
        '对手弱点：双前腰 + 双后腰 + 三中卫共 7 人缩在中路，强行直塞几乎没有转身空间；但前场只留 1 名前锋，边路每侧仅 1 名翼卫独守。\n我方改法：切 2-2-5-1（2 中卫防 1 锋够用），右中卫 OCB 套边直接与对手翼卫打 2v1、左路 AWB 撑满边线，IWB 内收配合 DLP+DM 控二点；对手中路一横移补位，CHF 立刻斜插结合部接低平球。\n实机提醒：宽度务必保持「大幅拉开」+「推进：两翼」，别一头扎进对方中路四人盒。',
    };
  }

  if (opponentId === '4-4-2-diamond') {
    return {
      title: '避开中路 6 人窄菱形：双 AWB 连续换边打爆单边后卫',
      detail:
        `对手弱点：4 人窄菱形中场 + 双前锋在中路堆了 6 个人，硬走中路就是送进绞肉机；但完全没有边前卫保护，整条边线全靠 1 名边后卫独守。\n我方改法：双翼卫全升 AWB、启用「大幅拉开 + 推进：两翼 + 两侧套边」，彻底绕开中路 6 人区。强侧吸引窄菱形横移后，由 DLP 连续大范围转移打弱侧单边卫；CHF 斜插拉扯中卫，低平球横扫禁区由 SS 抢点。\n实机提醒：${blockHeight === 'low' ? '双锋反击不能抽中卫变 2 中卫，保持 3-2-5（3+2 余防）靠双 AWB 扯开防线。' : '无论对方压得多凶，绝不在中路短传撞墙，两翼换边就是最解渴的杀招。'}`,
    };
  }

  if (opponentId === '3-5-2' || opponentId === '5-3-2') {
    const is352 = opponentId === '3-5-2';
    return {
      title: `绕开中路 3+3 六人墙：双 AWB 拉满边线强吃弱侧单翼卫`,
      detail:
        `对手弱点：三中场 + 三中卫在中路与禁区正面堆了 6 个人，正面渗透只有 3v6 / 4v6；但每条边线只有 1 名翼卫覆盖整条走廊${is352 ? '（且前提较猛，身后空当更大）' : ''}。\n我方改法：双翼卫全升 AWB、宽度拉满「大幅拉开 + 推进：两翼 + 两侧套边」，把对手单翼卫钉死在底线，逼三中场或 WCB 横移补位撕开肋部；DLP 迅速强弱侧转移制造 1v1，CHF 斜插被拉散的 WCB–SCB 结合部迎球推射。\n实机提醒：对手前场常留双锋抓反击，${blockHeight === 'low' ? '绝不抽中卫变 2-2-5-1，保持 3-2-5（3 中卫 + DLP/DM）' : '高位/中位均保持 DLP+DM 双腰'}稳住 3+2 余防。`,
    };
  }

  if (opponentId === '5-4-1') {
    if (blockHeight === 'high') {
      return {
        title: '拉宽九人双层人墙：逼防线横移后再打边肋与结合部',
        detail:
          '对手弱点：五后卫 + 四中场共 9 人堵在自家半场，正面与肋部几乎零转身空间；但前场仅 1 名前锋，两翼传中与转移空间相对充裕。\n我方改法：保持 DLP+DM 控二点，CHF 斜插牵扯三中卫结合部避免站死，依靠两翼持续横移把对手 9 人人墙拉扯出横向间距，再找边路起球或低平球回做机会。\n实机提醒：若对手彻底退死 30 米铁桶，手动切到「低位收缩」启用 2-2-5-1 + TF 高空轰炸。',
      };
    }
    return {
      title: '2-2-5-1 + 站桩 TF + 弧线传中：立体轰炸九人水泥墙',
      detail:
        '对手弱点：九人缩在禁区前两堵人墙，地面渗透几乎没有转身缝隙；但只留 1 名前锋毫无压迫，两翼边路起球几乎无人干扰。\n我方改法：切 2-2-5-1（2 中卫守 1 锋够用），起用站桩中锋 TF 配合「弧线传中 + 标准耐心」（关闭做入禁区），由左 AWB 与右 OCB 轮番砸向 TF 头顶争顶摆渡，IWB 内收配合 DLP+DM 稳控二点。\n实机提醒：可按 PI 建议给 AWB/OCB 设「传中策略：找站桩中锋」，最大化禁区高空压制。',
    };
  }

  if (opponentId === '4-1-4-1') {
    if (blockHeight === 'high') {
      return {
        title: '对手落位 4-1-4-1 后：CHF 钉深防线，双 10 号夹击单后腰两侧',
        detail:
          '对手弱点：单后腰 SDM + 四名平行中场组成 5 人中场墙，硬撞正面只有 3v5；真正空隙在单后腰 SDM 左右两侧夹缝与边中卫结合部。\n我方改法：ST 禁用回撤型 DLF（以免撞进 SDM 怀里），改 CHF 斜插钉退双中卫把 SDM 与防线拉开纵深；两翼 AWB/WB 牵制边前卫不让内收，释放 SS 与 AP 占据单后腰两侧接直塞转身；双腰留 DLP+DM 稳守转换。\n实机提醒：高位逼抢下不提前放 BBM，对手一旦退回中圈再切「中位封锁」解锁 3-1-5-1。',
      };
    }
    if (blockHeight === 'mid') {
      return {
        title: '3-1-5-1 稳守单锋解放 BBM：CHF 钉深防线撕开五中场',
        detail:
          '对手弱点：4-1-4-1 中位仍只留 1 名前锋，防线与中场虽密但单后腰 SDM 左右两侧怕后排纵深插上。\n我方改法：保留三中卫 + DLP（4v1 余防极稳），无需抽中卫变 2-2-5-1；将右腰升级 BBM 从后腰线冲入右肋撕开平行四中场，CHF 钉退双中卫避免与 AP/BBM 在弧顶扎堆，两翼撑开牵制边前卫。\n实机提醒：若对手完全退死 30 米铁桶，切至「低位收缩」会自动把 CHF 换为抢点前锋 P。',
      };
    }
    return {
      title: '低位 3-1-5-1：抢点 P 钉死四后卫，BBM + SS 交替冲禁区',
      detail:
        '对手弱点：单箭头四后卫铁桶反击兵力极弱，禁区前空间狭窄，但后排无球插上最难盯防。\n我方改法：保持三中卫 + DLP（4v1 守单锋），抢点中锋 P 死死钉在四后卫线上，释放 BBM 配合 SS 从不同通道交替冲进禁区抢点，配「做入禁区 + 低平球传中」连续围攻。\n实机提醒：相比强行抽中卫套边，3-1-5-1 的中路后插上人数直接打在禁区最痛处。',
    };
  }

  if (opponentId === '4-4-1-1') {
    if (blockHeight === 'high') {
      return {
        title: '对手落位 4-4-1-1 2后腰后：CHF 钉深四卫，打透前腰与双腰之间空层',
        detail:
          '对手弱点：4-4-1-1 2后腰把双 DM 沉在双中卫身前（2DM+2CB = 4 人堵正面），但边前卫 WM 站位稍高、中路没有专职 CM——前腰 AM 与双后腰之间天然留出一整片无压空层！硬用 DLF 回撤反而会撞进双腰人堆。\n我方改法：ST 禁用 DLF，改 CHF 斜插钉退双中卫与双腰；两翼 AWB/WB 撑开牵制边前卫不让内收，SS 与 AP 自由占据双腰身前的无 CM 空层接球转身；双腰留 DLP+DM 稳守转换。\n实机提醒：FM26 里大量 4-2-3-1 球队无球切 4-4-1-1 2后腰，记得顶栏配成「有球 4-2-3-1 / 无球 4-4-1-1」；对方退守中圈即可切「中位封锁」解锁 BBM。',
      };
    }
    if (blockHeight === 'mid') {
      return {
        title: '3-1-5-1 稳守单锋解放 BBM：直插前腰与双后腰之间的无 CM 空层',
        detail:
          '对手弱点：双后腰深沉保护双中卫，中路缺少专职 CM 衔接前腰 AM；前场仅留 1 名前锋（单箭头反击兵力有限），中场纵深断层极大。\n我方改法：保留三中卫 + DLP（4v1 余防极稳），将右腰升级 BBM 面向球门直接冲入双腰身前空层（逼对方后腰上抢还是后撤二选一）；ST 切 CHF 钉退双中卫防止弧顶扎堆，两翼 AWB/WB 拉宽牵制边前卫。\n实机提醒：如若对手完全缩死 30 米铁桶，切至「低位收缩」会自动把 CHF 换为抢点前锋 P。',
      };
    }
    return {
      title: '低位 3-1-5-1：抢点 P 钉死四后卫，BBM + SS 冲垮双后腰防线',
      detail:
        '对手弱点：双后腰贴中卫在禁区前摆出 4+2 六人壳，正面地面渗透空间窄；但前场只留 1 名前锋，防线身前与后排无球插上难以兼顾。\n我方改法：保留三中卫 + DLP（4v1 守单锋），抢点 P 死钉四后卫线，解放 BBM 与 SS 从不同肋部交替冲禁区接低平球倒三角终结。\n实机提醒：无球保持 5-2-3 高位反抢，第一时间断下解围二点压制对方反击。',
    };
  }

  if (opponentId === '4-3-3') {
    if (blockHeight === 'low') {
      return {
        title: '低位 3-1-5-1：CHF 扯开边中卫结合部，BBM 冲击单腰两侧',
        detail:
          '对手弱点：四后卫单后腰退守后中路保护尚可，但单箭头反击兵力少、边卫与中卫结合部依然惧怕斜插与后排冲禁区。\n我方改法：保留三中卫 + DLP（4v1 守单锋），右腰放 BBM 配合 SS/AP 冲击单腰两侧盲区，前锋用 CHF 拉扯边中卫缝隙，两翼拉开送低平球倒三角。\n实机提醒：若对方有球反击锋线极快，留意无球 5-2-3 的防线保护，必要时切「务实抗强」。',
      };
    }
    return {
      title: '对手落位 4-3-3 后：CHF 钉深防线，AP + CHM 左右夹击单后腰',
      detail:
        '对手弱点：4-3-3 中场三人站成三角，拖后单后腰 DM 左右两侧各有一片天然盲区，边卫前提后身后还留有肋部缝隙；若派前锋回撤只会撞进对方三人中场口袋。\n我方改法：保留「积极进取」主动权，直传改「标准」降失误；ST 切 CHF 钉退双中卫拉大纵深，AP 与 CHM 分站单后腰左右两侧制造二选一死局（中卫出来补就漏 CHF、单腰横移就漏另一侧 10 号）；双腰留 DLP+DM 防三叉戟快反。\n实机提醒：水平相当不用交出主动权（无球自动切高位 5-2-2-1 补齐 2v3）；打强队/客场扛压再手动点顶栏「务实抗强」退回中位。',
    };
  }

  if (opponentId === '4-2-3-1') {
    if (blockHeight === 'high') {
      return {
        title: '对手回落 4-2-3-1 后：DLF 拖出中卫，SS 直插双后腰夹缝',
        detail:
          '对手弱点：双后腰 + 双中卫构成 4 人中路核心，但前腰 AM 前压后回防常慢半拍，只留 2 名后腰横向覆盖整片宽度，与防线之间存在明显接球夹缝。\n我方改法：双腰稳留 DLP+DM 保转换余防；利用 DLF 回撤背身吸出一名中卫（在中路打 3v2），SS 立刻直插被抽空的中卫身侧，AP 与双翼卫交替送出低平球打透线间。\n实机提醒：高位逼抢下先别放 BBM，等对手退守中圈再切「中位封锁」解锁 3-1-5-1。',
      };
    }
    if (blockHeight === 'mid') {
      return {
        title: '3-1-5-1 撕裂双后腰：BBM 前插超载，CHF 钉深双中卫',
        detail:
          '对手弱点：中位退守时对方前腰已少人回压，双后腰（2 人）直面我方前场 5 线压迫容易左右顾此失彼，最怕后排带速度插上。\n我方改法：右腰释放为 BBM 纵深杀入右肋（DLP 单枢轴兜底），前锋从 DLF 切为 CHF 钉退双中卫——彻底拉开纵深，把整片弧顶空间留给 AP 发牌、SS 斜插与 BBM 冲击。\n实机提醒：若对手前腰与边锋反击极凶，也可手动把 BBM 收回 DM 保 3-2-4-1。',
      };
    }
    return {
      title: '低位 3-1-5-1：抢点 P 钉死防线，BBM + SS 压垮双后腰',
      detail:
        '对手弱点：单箭头退守四后卫时禁区前空间压缩，但双后腰身后与肋部最惧怕多点后插上。\n我方改法：保持三中卫 + DLP（4v1 守单锋），抢点 P 钉退双中卫，BBM 与 SS 交替冲禁区接 AP/边翼卫低平球倒三角终结。\n实机提醒：无球保持 5-2-3 高位反抢，第一时间吃下解围二点。',
    };
  }

  if (opponentId === '4-4-2') {
    if (blockHeight === 'high') {
      return {
        title: '对手回落 4-4-2 后：DLF 拉出 3v2，撕开无后腰的平行双中场',
        detail:
          '对手弱点：4-4-2 没有专职单后腰扫荡，中路仅 2 名平行 CM 横防整片宽阔区域，两条平行 4 人线之间空隙明显。\n我方改法：AWB/WB 贴边钉住对方边前卫 WM 使其无法内收协防；DLF 回撤在中路打出 3v2 并拖出一名中卫，让另一名中卫独自面对 SS 冲击；配合「尽量短传 + 中路推进 + 低平球传中」持续打透线间。\n实机提醒：高位双锋直塞威胁大，先留 DLP+DM（5v2 余防），退回中位后再放 BBM 提速。',
      };
    }
    if (blockHeight === 'mid') {
      return {
        title: '3-1-5-1 压垮平行双中场：BBM 后插上 5v4，CHF 拉长两道线',
        detail:
          '对手弱点：平行双 CM（2 人）中路极薄且无扫荡腰，一旦有人钉退双中卫拉开两条 4 人线间距，中场与禁区前沿就会完全脱节。\n我方改法：3 中卫 + DLP 仍保持 4v2 余防面对双锋，放心释放右腰 BBM 面向球门带速度冲刺（CM 跟他就漏 AP，不跟就直冲禁区），同时 ST 切 CHF 钉退双中卫腾空弧顶，形成 CHF + SS + BBM 三点抢点。\n实机提醒：没体能好的 BBM 或想求稳防双锋反击时，也可手动切回 DM + DLF（3-2-4-1）。',
      };
    }
    return {
      title: '低位 3-2-5：保 3+2 余防盯双锋，双 AWB 拉宽低平球倒三角',
      detail:
        '对手弱点：低位 4-4-2 两道 4 人线站得很紧凑，但前场常留双锋抓长传偷鸡，硬抽中卫变两中卫很危险。\n我方改法：保持 3-2-5（3 中卫 + DLP/DM 双腰）防反底座，双 AWB 压到底线起低平球倒三角调动对方横移，抢点 P 牵制双中卫由 AP/SS 后插终结。\n实机提醒：无球保持 5-2-3 高位反抢，第一时间封锁解围长传。',
    };
  }

  if (opponentId === '4-2-2-2') {
    if (blockHeight === 'high') {
      return {
        title: '避开四人疯抢圈：跳过逼抢直击四后卫边肋身后',
        detail:
          '对手弱点：双锋 + 双前腰共 4 人全压在前场疯抢，身后只剩双后腰 + 四后卫覆盖巨大纵深，两条边线与边卫身后空当极大。\n我方改法：切务实 5-4-1 防反壳 +「跳过逼抢 / 推进两翼 / 多传空当」，不跟四人圈在禁区前拼脚下；直接把球送到对方半场，CHF 趁对手四人未回追到位时直插四后卫边肋结合部。\n实机提醒：核心原则就是「越过第一道四人绞杀圈」，降低自家禁区前失误送礼。',
      };
    }
    if (blockHeight === 'mid') {
      return {
        title: '3-2-5 稳防四人反抢：CHF 扯开四后卫，双 10 号冲击双腰',
        detail:
          '对手弱点：退回中位后四后卫身后仍有纵深，双前腰一旦未及时回撤，双后腰两侧就会暴露大片肋部空间。\n我方改法：保持 DLP+DM 双腰稳控出球与防反，CHF 牵制双中卫拉开纵深，AP 与 CHM 占据双腰两侧接直塞转身。\n实机提醒：面对反击转换极快的红牛系，宁稳勿躁，不要盲目把右腰提成 BBM。',
      };
    }
    return {
      title: '低位 3-2-5：保 3+2 底座防双锋，双 AWB 横移撕开双线',
      detail:
        '对手弱点：双锋与双前腰反击起速很快，但缩回低位后边线防守厚度不足。\n我方改法：保留 3 中卫 + DLP/DM（3+2 余防），双 AWB 压到底线低平球倒三角反复调动，抢点 P 牵制双中卫由 AP/SS 抢点。\n实机提醒：无球 5-2-3 立刻反抢压制对方出球节奏。',
    };
  }

  if (opponentId === '5-2-3') {
    return {
      title: '撕裂偏薄双后腰：拉宽两翼 + CHF 斜插三中卫结合部',
      detail:
        `对手弱点：5-2-3 中路只有 2 名后腰直面我方前场三人，加上三叉戟回防时常与翼卫脱节，边中卫 WCB 与翼卫之间的结合部非常宽大；若用 DLF 回撤反而会让三中卫站死不乱。\n我方改法：禁用 DLF，强制切 CHF 斜插 WCB–SCB 结合部；双翼卫${blockHeight === 'low' ? '全升双 AWB' : '拉开宽度'}钉住对方翼卫，AP/SS 错位接应消耗双后腰，双腰稳守 DLP+DM 防止被三叉戟反击偷袭。\n实机提醒：即使对手反击威胁不高，也优先靠两翼拉扯与 CHF 跑位撕开结合部，避免单腰硬扛 front-3 转换。`,
    };
  }

  if (opponentId === '3-4-2-1') {
    if (blockHeight === 'mid') {
      return {
        title: '中位 3-1-5-1 打破镜像兑子：BBM 后插上打乱 1v1 盯人链',
        detail:
          '对手弱点：同阵型退守中圈依然处处 1v1 对位，靠静态站位很难多出自由人；最怕后排无球前插迫使对手中场与中卫换防出错。\n我方改法：右腰释放为 BBM 冲入右肋制造局部人数优势（3 CB + DLP 仍稳守单锋），CHF 不断斜插拉扯三中卫间距，配 AP/SS 换位接应打乱对手盯人链。\n实机提醒：对手退回中位时 3-1-5-1 极有杀伤力；若对方突然前压反扑，立刻切回「高位逼抢」模式保双腰。',
      };
    }
    return {
      title: '镜像 1v1 破局：盘带 + 提速 + CHF 跑位打乱盯人链条',
      detail:
        `对手弱点：同阵型处处 10v10 镜像对位（每名外场球员都有直接盯防者），单纯横倒传控很难制造空当，必须制造换防失误。\n我方改法：保持 DLP+DM 双腰稳防，ST 切 CHF 持续斜插拉扯三中卫，配合「${blockHeight === 'high' ? '鼓励盘带 + 加快节奏 + 多传空当' : '双 AWB 拉宽 + 低平球倒三角'}」靠 1v1 突破与纵深错位撕开缺口——只要一人过掉对位者，整条盯人链条就会连锁崩塌。\n实机提醒：镜像局拼的就是突破手与前锋无球跑动，盯人松动的瞬间果断直塞打身后。`,
    };
  }

  // Fallback (unreachable with exhaustive OpponentFormationId)
  return {
    title: `针对「${weaknessLabel}」展开阵地攻坚`,
    detail: `对手弱点：${backLineLabel}阵型弱点集中在「${weaknessLabel}」。\n我方改法：按 ${mode} 保持余防并围绕薄弱走廊反复拉扯终结。\n实机提醒：结合临场对手逼抢变化灵活调整宽窄与节奏。`,
  };
}

/**
 * Generates an honest, positional-play-first tactical breakdown synthesized from
 * (opponentIpId × opponentOopId × blockHeight):
 *   - 01 破逼抢 & 02 阵地破局 read opponentOopId (the press/defense we attack)
 *   - 03 防守要点, flankRisk & counterThreat read opponentIpId (the attack we defend)
 */
export function buildDynamicMatchupBrief(
  opponentIpId: OpponentFormationId,
  blockHeight: OpponentBlockHeight,
  opponentOopId: OpponentFormationId = opponentIpId
): DynamicMatchupBrief {
  const isSplit = opponentOopId !== opponentIpId;
  const opponentId = opponentOopId;
  const opp = OPPONENT_FORMATIONS[opponentOopId];
  const oppIp = OPPONENT_FORMATIONS[opponentIpId];
  const baseGuide = MATCHUP_GUIDES[opponentOopId];
  const ipOnlyPis = buildSuggestedPIs(opponentOopId, blockHeight);
  const suggestedPIs = isSplit
    ? [
        ...ipOnlyPis.filter((t) => t.phase === 'ip'),
        ...buildSuggestedPIs(opponentIpId, blockHeight === 'low' ? 'mid' : blockHeight).filter(
          (t) => t.phase === 'oop'
        ),
      ]
    : ipOnlyPis;

  // Helper that swaps defense copy & risks to opponentIpId when IP ≠ OOP (max depth 1, non-recursive)
  const applyDualPhaseDefense = (brief: DynamicMatchupBrief): DynamicMatchupBrief => {
    if (!isSplit) return brief;
    const defRef = buildDynamicMatchupBrief(
      opponentIpId,
      blockHeight === 'low' ? 'mid' : blockHeight
    );
    const defKp = defRef.keyPoints.find((k) => k.tag === '防守要点');
    const updatedKeyPoints = brief.keyPoints.map((kp) => {
      if (kp.tag !== '防守要点') return kp;
      if (blockHeight === 'low') {
        return {
          ...kp,
          title: `${kp.title}（兼防有球 ${oppIp.label} 反击）`,
          detail: `${kp.detail}\n实机提醒：一旦对手从低位断球转攻，其有球进攻阵型是 ${oppIp.label}——${defKp ? defKp.title : '须及时退守五后卫护住中路'}。`,
        };
      }
      return defKp
        ? {
            ...defKp,
            title: `针对对手有球 ${oppIp.label}：${defKp.title}`,
          }
        : kp;
    });

    return {
      ...brief,
      headline: `攻破无球 ${opp.label}（${BLOCK_HEIGHT_META[blockHeight].short}）· 无球防对手 ${oppIp.label} 进攻`,
      flankRisk: defRef.flankRisk,
      counterThreat: defRef.counterThreat,
      keyPoints: updatedKeyPoints,
      prestonTip: `双轨对位已启用：我方持球破逼抢与阵地破局针对对手无球 ${opp.label}，我方无球防守针对对手有球 ${oppIp.label}。${brief.prestonTip}`,
      suggestedPIs,
    };
  };
  const backLineLabel = getBackLineLabel(opponentId);
  const weaknessLabel = getOpponentWeaknessTag(opponentId);
  const isBack5 = isBackFiveOpponent(opponentId);

  if (blockHeight === 'high') {
    const profile = FM26_HIGH_PRESS_PROFILES[opponentId];
    const is4222 = opponentId === '4-2-2-2';
    const is433 = opponentId === '4-3-3';
    const is4141 = opponentId === '4-1-4-1';
    const is4411 = opponentId === '4-4-1-1';
    const is523 = opponentId === '5-2-3';
    const isNarrow =
      opponentId === '4-4-2-diamond' || opponentId === '3-5-2' || opponentId === '5-3-2';

    const settledAttack = buildSettledAttackCopy(
      opponentId,
      'high',
      backLineLabel,
      weaknessLabel
    );
    const settledAttackTitle = settledAttack.title;
    const settledAttackDetail = settledAttack.detail;

    const defBasePoint = baseGuide.keyPoints.find((k) => k.tag === '防守要点');
    const settledDefTitle = is433
      ? '无球切高位 5-2-2-1：不交主动权，用 4 人盒子补齐 2v3 硬伤'
      : isNarrow
        ? `无球切高位 5-2-2-1：不交主动权，补齐对 ${opp.label} 三中场 2v3 硬伤`
        : is4222
          ? '无球切 5-4-1 压缩纵深，让四人疯抢无球可抢'
          : is523
            ? '双 CWCB + 双 HFB 扎紧两翼，扼杀三叉戟叠瓦快反'
            : defBasePoint?.title ?? '扎紧五后卫防线，严防对手二次转换反击';
    const settledDefDetail = is433
      ? '对手威胁：5-2-3 只有 2 名后腰直面 4-3-3 三中场（天然 2v3 少人，稳固度仅 5.4），一旦第一道线被过，弧顶直接漏人且双边锋反击极快。\n防守改法：只把无球阵型从 5-2-3 切到 5-2-2-1（左前腰 TAM 内收 + 左腰 WCDM/右腰 SDM 合成中路 4 人盒子，双翼卫收 HWB + CWCB 兜底），但不退回中位重整。\n指令联动：保留高位遭遇线 + 压上防线(4) + 立刻反抢 + 干扰门将短传 + 阻止传中（稳固度升至 8.3 稳固）。打强队扛压再手动点顶栏「务实抗强」退回中位。'
      : isNarrow
        ? `对手威胁：5-2-3 只有 2 名后腰直面 ${opp.label} 三中场（天然 2v3 少人），弧顶与中路直塞压力极大。\n防守改法：只把无球阵型切至 5-2-2-1（TAM + WCDM/SDM 组成中路 4 人盒子，双翼卫收 HWB + CWCB 兜底），保持主动压迫。\n指令联动：保留高位遭遇线 + 压上防线(4) + 立刻反抢 + 干扰门将短传 + 阻止传中；打强队再手动点顶栏「务实抗强」。`
        : is4222
          ? '对手威胁：红牛系四人前压极擅就地二次反抢，丢球瞬间中后场一旦脱节立刻被直塞打穿。\n防守改法：无球直接收缩至 5-4-1 双层低位墙（CB+CCB+CB + 双 HFB + TWM/WOWM），前场单留 COCF 抓反击。\n指令联动：低位遭遇线 + 更加靠后防线 + 重整阵型 + 放任边路传中，保护禁区正面空间。'
          : is523
            ? '对手威胁：5-2-3 最犀利的反击源头在双边锋内切与翼卫叠瓦 2v1。\n防守改法：双外侧中卫切补位 CWCB，双边翼卫无球统一落回固守 HFB（右路不再冒进上抢 PFB），SDM + PDM 一屏一压封死弧顶。\n指令联动：无球开启「阻止传中」+ 压迫陷阱「逼走边路」，扼杀边路起球通道。'
            : `对手威胁：${isBack5 ? '三/五后卫阵型一旦两翼被反击打穿，翼卫身后容易留出大空当。' : '高位逼抢对手极擅就地抢断发起二次反击，禁区弧顶与翼卫身后是首要风险区。'}\n防守改法：${defBasePoint?.detail ?? '丢球后双翼卫迅速落回五后卫，两侧 CWCB 封死直塞通道，SDM + PDM 一屏一压保护弧顶。'}`;

    return applyDualPhaseDefense({
      headline: is4222
        ? `应对 ${opp.label} 四人疯抢：先「跳过逼抢」稳健脱困，再针对边肋打阵地`
        : is433
          ? `对阵 ${opp.label} 高位：3-2-5 稳过第一道线，阵地战双 10 号围剿单后腰`
          : is523
            ? `对阵 ${opp.label} 高位：BGK 破镜像人盯人脱困，阵地战 CHF 扯动五后卫结合部`
            : `对阵 ${opp.label} 高位：3-2-4-1 稳健脱困 → 阵地战直指「${weaknessLabel}」`,
      midfieldBattle: is4141
        ? '3-2-4-1 夹击单后腰两侧'
        : is4411
          ? '3-2-4-1 占领双腰身前空层'
          : baseGuide.midfieldBattle.replace('3-1-5-1', '3-2-4-1'),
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
          title: settledDefTitle,
          detail: settledDefDetail,
        },
      ],
      prestonTip: `当前按「高位逼抢 × ${backLineLabel} × ${weaknessLabel}」自动锁住双后腰（DLP+DM）确保出球与余防；若比赛中发现对手不再压上而退守中圈，切到上方「中位封锁」即可评估解锁 BBM（3-1-5-1）。`,
      fm26ReplicateNote: profile.fm26Note,
      suggestedPIs,
    });
  }

  if (blockHeight === 'low') {
    const mode = getLowBlockAttackMode(opponentId);
    const is541 = opponentId === '5-4-1';
    const lowAttack = buildSettledAttackCopy(
      opponentId,
      'low',
      backLineLabel,
      weaknessLabel
    );
    const buildupTitle =
      mode === '2-2-5-1'
        ? '零压推进切 2-2-5-1：OCB 套边 + IWB 内收稳控二点'
        : mode === '3-1-5-1'
          ? '零压推进切 3-1-5-1：三中卫守单锋，解放 BBM 前插'
          : '零压推进切 3-2-5：保三中卫 + 双腰防反，双 AWB 拉满边线';
    const buildupDetail =
      mode === '2-2-5-1'
        ? '对手前场仅留 1 名前锋且深缩 30 米区！后场 2 中卫看 1 锋很从容，右中卫 OCB 套边制造 2v1，右翼卫 IWB 内收配合 DLP + DM 牢控解围二点球。'
        : mode === '3-1-5-1'
          ? '面对单箭头四后卫铁桶，保留三中卫 + DLP 单枢轴即可稳防单锋反击，无需强行抽中卫套边——直接让右后腰 BBM 冲进禁区增加抢点人数！'
          : '这类低位反击阵型前场常留双前锋或三叉戟！不要抽中卫变 2 中卫硬扛，而是保留 3 中卫 + 双后腰（3+2 余防），靠双 AWB 撑满两翼撕扯防线。';
    return applyDualPhaseDefense({
      headline: is541
        ? `攻坚 ${opp.label} 九人铁桶：2-2-5-1 围城 + TF 高空轰炸`
        : mode === '2-2-5-1'
          ? `撬开 ${opp.label} 单锋五卫低位：2-2-5-1 错位围城 + 无球 5-2-3 反抢`
          : mode === '3-1-5-1'
            ? `撬开 ${opp.label} 单锋四卫低位：3-1-5-1（BBM 冲禁区）+ 5-2-3 反抢`
            : `撬开 ${opp.label} 反击型低位：3-2-5 保三中卫 + 双 AWB 拉宽`,
      midfieldBattle:
        mode === '2-2-5-1'
          ? is541
            ? '30 米区高空立体轰炸'
            : '2-2-5-1 五走廊错位围攻'
          : mode === '3-1-5-1'
            ? '3-1-5-1 BBM 后插上超载'
            : '3-2-5 保 3+2 余防拉宽',
      buildupBattle:
        mode === '2-2-5-1'
          ? '零压推进·三腰控二点'
          : mode === '3-1-5-1'
            ? '零压推进·BBM 前插'
            : '零压推进·保三中卫防反',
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
          title: buildupTitle,
          detail: buildupDetail,
        },
        {
          tag: '阵地破局',
          title: lowAttack.title,
          detail: lowAttack.detail,
        },
        {
          tag: '防守要点',
          title: '无球 5-2-3 高位反抢 + 干扰门将短传，把铁桶按死半场',
          detail:
            '对手威胁：铁桶阵主要靠解围长传找反击前锋偷鸡，或借门将短传慢慢喘息。\n防守改法：丢球瞬间前场 TW + TCF + W 三人一线直接封锁对手后卫与门将出球，居中 CCB 兜底看死对方反击前锋。\n指令联动：高位遭遇线 + 压上防线 + 立刻反抢 + 干扰门将短传，把比赛按死在对方 30 米区。',
        },
      ],
      prestonTip: `当前按「低位收缩 × ${backLineLabel} × 对手锋线反击人数」自动选用 ${mode} 破密防；若比赛末段久攻不下，可手动微调中场/前锋角色进一步加码。`,
      fm26ReplicateNote: is541
        ? 'FM26 实机配 TF 时务必关闭「尝试把球做入禁区」，设为「耐心：标准」+「传中：弧线传中」+ 无球「干扰门将短传」。'
        : mode === '3-1-5-1'
          ? 'FM26 实机设「心态：进攻」+「DM(R) BBM」+「做入禁区」+ 无球「5-2-3 高位反抢 + 干扰门将短传」。'
          : 'FM26 实机设「心态：进攻」+「双 AWB」+「大幅拉开/相对拉开」+ 无球「5-2-3 高位反抢 + 干扰门将短传」。',
      suggestedPIs,
    });
  }

  // Mid Block: formation-specific positional breakdown is primary!
  const midFirstDefend = baseGuide.keyPoints.find((k) => k.tag === '防守要点');
  const midAttack = buildSettledAttackCopy(
    opponentId,
    'mid',
    backLineLabel,
    weaknessLabel
  );
  const unlocksBbm =
    opponentId === '4-2-3-1' ||
    opponentId === '4-4-2' ||
    opponentId === '4-1-4-1' ||
    opponentId === '4-4-1-1' ||
    opponentId === '3-4-2-1';

  const midIsThreeMid =
    opponentId === '4-3-3' ||
    opponentId === '4-4-2-diamond' ||
    opponentId === '3-5-2' ||
    opponentId === '5-3-2';

  return applyDualPhaseDefense({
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
        detail: `对手机制：对手退守中圈附近维持紧凑队形，放弃自家禁区前疯抢但严密保护腰位通道。\n脱困要点：三中卫稳步带球前推吸出第一道拦截线，再将球交给正面接应的 DLP 或回撤 AP，平稳把球推进到阵地战关键区域。`,
      },
      {
        tag: '阵地破局',
        title: midAttack.title,
        detail: midAttack.detail,
      },
      {
        tag: '防守要点',
        title: midIsThreeMid
          ? `无球切高位 5-2-2-1：不交主动权，4 人盒子补齐对 ${opp.label} 2v3 硬伤`
          : midFirstDefend?.title ?? '平衡余防与两翼保护，遏制对手中位反击',
        detail: midIsThreeMid
          ? `对手威胁：5-2-3 双腰直面 ${opp.label} 三中场存在天然 2v3 少人风险，断球反击直塞极危险。\n防守改法：无球自动切至 5-2-2-1（TAM + WCDM/SDM 组成中路 4 人盒子，双翼卫收 HWB + CWCB 兜底），同时保留主动反抢权。\n指令联动：保留高位遭遇线 + 压上防线(4) + 立刻反抢 + 干扰门将短传 + 阻止传中；打强队再手动点顶栏「务实抗强」。`
          : `对手威胁：中位封锁球队擅长断球后直接打我方翼卫身后或中路直塞反击。\n防守改法：${midFirstDefend?.detail ?? '确保转换瞬间五后卫及时回位，封堵中路直塞与边路起球。'}`,
      },
    ],
    prestonTip: baseGuide.prestonTip,
    fm26ReplicateNote: unlocksBbm
      ? `当前按「中位封锁 × ${backLineLabel} × ${weaknessLabel}」已解锁右腰 BBM 演化 3-1-5-1，同时将中锋切为 CHF 钉深防线避免弧顶扎堆。`
      : `当前按「中位封锁 × ${backLineLabel} × ${weaknessLabel}」保持 DLP+DM 双腰稳固余防，优先用宽度与角色错位攻破防线。`,
    suggestedPIs,
  });
}

// ==================== OOP SOLIDITY AUDIT ====================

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
    weakSpots.push('边路走廊靠双 HWB + 边腰横补，遇到对手连续叠瓦强吃时需注意边翼卫体能与协防间距');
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
            : '5-4-1 阵地铁桶非常牢固，稳守禁区正面与两翼通道即可等待反击。';

  return {
    formationCode: fName,
    score10: clamped,
    level,
    strengthSummary: strengths[0] ?? '五后卫防线基础人数充足，禁区正面防空稳健',
    weakSpot: weakSpots[0],
    upgradeTip,
  };
}
