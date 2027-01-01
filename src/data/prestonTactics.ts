import type { TacticConfig, TacticPresetId } from '../types/fm26';

/**
 * Preston North End FM26 3-4-2-1 Tactical Suite (5-Strata Layout)
 * Stratum 1 (后卫线): 3 CBs (y ~ 0.19-0.21)
 * Stratum 2 (后腰/翼卫线): WB(L) - DM(L) - DM(R) - WB(R) (y ~ 0.35-0.39)
 * Stratum 3 (中场线): Open vertical runway for AWB/WB & BBM/BBP surges
 * Stratum 4 (前腰线): AM(CL) - AM(CR) (y ~ 0.58-0.60)
 * Stratum 5 (前锋线): ST(C) (y ~ 0.74)
 */
export const PRESTON_TACTICS: Record<TacticPresetId, TacticConfig> = {
  'pne-possession': {
    id: 'pne-possession',
    name: '3-4-2-1 · 美丽传控',
    shortName: '美丽传控',
    badge: '主战术',
    tagline: '正统 3-2-4-1 魔方底座（DLP+DM 余防 3+2），依对手姿态切换 3-1-5-1 / 2-2-5-1',
    ipFormationName: '3-4-2-1',
    oopFormationName: '5-2-3 高位压迫',
    mentality: 5, // 积极进取
    philosophy:
      '普雷斯顿默认传控基底：持球以三中卫（BCB+CB+WCB）与双后腰（DLP+DM）构筑正统 3-2-4-1 魔方底座（5 人余防稳抗高压与反击），双翼卫（AWB/WB）撑满两翼宽度、DLF 回撤牵制喂 SS 直插点球点；遇中位双中场对手可再把右腰切 BBM 演化 3-1-5-1 超载，失球原位落回 5-2-3 高位压迫。',
    whenToUse: '英冠 38 轮默认常规基底：从容破解对手高位逼抢，兼顾五走廊流畅传控与 3+2 余防安全。',
    instructions: {
      inPossession: {
        passingDirectness: 2, // 尽量短传
        tempo: 3, // 标准（跟随积极进取心态，兼顾节奏与低失误率）
        timeWasting: 'standard',
        attackingTransition: 'counter', // 防守反击
        attackingWidth: 4, // 相对拉开
        playForSetPieces: 'keep',
        creativeFreedom: 'balanced',
        buildUpStrategy: 'play-through', // 穿透压迫
        goalKicks: 'short', // 短传
        gkDistribution: 'cb', // 中后卫
        supportingRuns: 'balanced', // 平衡（让 AWB 全速下底，SS 自主直插禁区，不强行拖慢边翼卫持球等套上）
        dribbling: 'balanced',
        progressThrough: 'middle', // 中路
        passReception: 'balanced', // 平衡（DLF 接脚下，SS 吃空当）
        patience: 'standard',
        shotsFromDistance: 'balanced',
        crossingStyle: 'low', // 低平球传中
        gkDistributionSpeed: 'balanced',
      },
      outOfPossession: {
        lineOfEngagement: 'high', // 高位逼抢
        defensiveLine: 4, // 更加压上
        triggerPress: 4, // 更多紧逼
        defensiveTransition: 'counter-press', // 立刻反抢
        tackling: 'standard',
        crossEngagement: 'balanced',
        pressingTrap: 'outside', // 逼走边路
        preventShortGk: false,
        defensiveLineBehaviour: 'balanced',
      },
    },
    slots: [
      {
        id: 'gk', slotIndex: 0, slotLabel: '门将', lineGroup: 'GK',
        ipPosGroup: 'GK', ipPosLabel: 'GK', ipRole: 'BGK', ipPos: { x: 0.50, y: 0.065 },
        oopPosGroup: 'GK', oopPosLabel: 'GK', oopRole: 'SK', oopPos: { x: 0.50, y: 0.075 },
      },
      {
        id: 'lcb', slotIndex: 1, slotLabel: '左中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(CL)', ipRole: 'BCB', ipPos: { x: 0.27, y: 0.205 },
        oopPosGroup: 'DC', oopPosLabel: 'D(CL)', oopRole: 'CWCB', oopPos: { x: 0.31, y: 0.205 },
      },
      {
        id: 'ccb', slotIndex: 2, slotLabel: '中路中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(C)', ipRole: 'CB', ipPos: { x: 0.50, y: 0.185 },
        oopPosGroup: 'DC', oopPosLabel: 'D(C)', oopRole: 'SCB', oopPos: { x: 0.50, y: 0.23 },
      },
      {
        id: 'rcb', slotIndex: 3, slotLabel: '右中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(CR)', ipRole: 'WCB', ipPos: { x: 0.73, y: 0.205 },
        oopPosGroup: 'DC', oopPosLabel: 'D(CR)', oopRole: 'CWCB', oopPos: { x: 0.69, y: 0.205 },
      },
      {
        id: 'ldm', slotIndex: 4, slotLabel: '左后腰', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(L)', ipRole: 'DLP', ipPos: { x: 0.38, y: 0.355 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(L)', oopRole: 'SDM', oopPos: { x: 0.39, y: 0.365 },
      },
      {
        id: 'rdm', slotIndex: 5, slotLabel: '右后腰', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(R)', ipRole: 'DM', ipPos: { x: 0.62, y: 0.355 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(R)', oopRole: 'PDM', oopPos: { x: 0.61, y: 0.37 },
      },
      {
        id: 'lwb', slotIndex: 6, slotLabel: '左边翼卫', lineGroup: 'MID',
        ipPosGroup: 'WB', ipPosLabel: 'WB(L)', ipRole: 'AWB', ipPos: { x: 0.12, y: 0.38 },
        oopPosGroup: 'FB', oopPosLabel: 'D(L)', oopRole: 'HFB', oopPos: { x: 0.13, y: 0.225 },
      },
      {
        id: 'lam', slotIndex: 7, slotLabel: '左肋前腰', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CL)', ipRole: 'SS', ipPos: { x: 0.35, y: 0.59 },
        oopPosGroup: 'AMLR', oopPosLabel: 'AM(L)', oopRole: 'TW', oopPos: { x: 0.20, y: 0.49 },
      },
      {
        id: 'ram', slotIndex: 8, slotLabel: '右肋前腰', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CR)', ipRole: 'AP', ipPos: { x: 0.65, y: 0.58 },
        oopPosGroup: 'AMLR', oopPosLabel: 'AM(R)', oopRole: 'W', oopPos: { x: 0.80, y: 0.51 },
      },
      {
        id: 'rwb', slotIndex: 9, slotLabel: '右边翼卫', lineGroup: 'MID',
        ipPosGroup: 'WB', ipPosLabel: 'WB(R)', ipRole: 'WB', ipPos: { x: 0.88, y: 0.365 },
        oopPosGroup: 'FB', oopPosLabel: 'D(R)', oopRole: 'PFB', oopPos: { x: 0.87, y: 0.255 },
      },
      {
        id: 'st', slotIndex: 10, slotLabel: '中锋', lineGroup: 'ATT',
        ipPosGroup: 'ST', ipPosLabel: 'ST(C)', ipRole: 'DLF', ipPos: { x: 0.50, y: 0.74 },
        oopPosGroup: 'ST', oopPosLabel: 'ST(C)', oopRole: 'CFD', oopPos: { x: 0.50, y: 0.62 },
      },
    ],
  },

  'pne-pragmatic': {
    id: 'pne-pragmatic',
    name: '3-4-2-1 · 务实抗强',
    shortName: '务实抗强',
    badge: '打强队',
    tagline: '双留守后腰稳控 3-4-2-1 ↔ 无球 5-2-2-1 边补锁肋',
    ipFormationName: '3-4-2-1',
    oopFormationName: '5-2-2-1 中位锁肋',
    mentality: 4, // 攻守平衡
    philosophy:
      '客战冲超强队的务实版 3-4-2-1：后腰线右腰降回留守 DM 搭档 DLP 构成铁血底座，双翼卫改均衡 WB，锋线用 CHF 抓对手身后；无球双 CWCB + 双 HWB + WCDM 补边后腰锁死强队两翼与肋部。',
    whenToUse: '客战英冠前六、强强对话或领先后需要稳固局面防对手反扑。',
    instructions: {
      inPossession: {
        passingDirectness: 3,
        tempo: 3,
        timeWasting: 'standard',
        attackingTransition: 'counter',
        attackingWidth: 3,
        playForSetPieces: 'keep',
        creativeFreedom: 'balanced',
        buildUpStrategy: 'play-through',
        goalKicks: 'short',
        gkDistribution: 'cb',
        supportingRuns: 'balanced',
        dribbling: 'balanced',
        progressThrough: 'balanced',
        passReception: 'space',
        patience: 'standard',
        shotsFromDistance: 'balanced',
        crossingStyle: 'low',
        gkDistributionSpeed: 'balanced',
      },
      outOfPossession: {
        lineOfEngagement: 'mid',
        defensiveLine: 3,
        triggerPress: 3,
        defensiveTransition: 'regroup',
        tackling: 'standard',
        crossEngagement: 'stop',
        pressingTrap: 'outside',
        preventShortGk: false,
        defensiveLineBehaviour: 'drop-off',
      },
    },
    slots: [
      {
        id: 'gk', slotIndex: 0, slotLabel: '门将', lineGroup: 'GK',
        ipPosGroup: 'GK', ipPosLabel: 'GK', ipRole: 'BGK', ipPos: { x: 0.50, y: 0.065 },
        oopPosGroup: 'GK', oopPosLabel: 'GK', oopRole: 'SK', oopPos: { x: 0.50, y: 0.075 },
      },
      {
        id: 'lcb', slotIndex: 1, slotLabel: '左中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(CL)', ipRole: 'WCB', ipPos: { x: 0.27, y: 0.20 },
        oopPosGroup: 'DC', oopPosLabel: 'D(CL)', oopRole: 'CWCB', oopPos: { x: 0.31, y: 0.20 },
      },
      {
        id: 'ccb', slotIndex: 2, slotLabel: '中路中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(C)', ipRole: 'BCB', ipPos: { x: 0.50, y: 0.18 },
        oopPosGroup: 'DC', oopPosLabel: 'D(C)', oopRole: 'CB', oopPos: { x: 0.50, y: 0.195 },
      },
      {
        id: 'rcb', slotIndex: 3, slotLabel: '右中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(CR)', ipRole: 'WCB', ipPos: { x: 0.73, y: 0.20 },
        oopPosGroup: 'DC', oopPosLabel: 'D(CR)', oopRole: 'CWCB', oopPos: { x: 0.69, y: 0.20 },
      },
      {
        id: 'ldm', slotIndex: 4, slotLabel: '左后腰', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(L)', ipRole: 'DLP', ipPos: { x: 0.38, y: 0.345 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(L)', oopRole: 'WCDM', oopPos: { x: 0.39, y: 0.345 },
      },
      {
        id: 'rdm', slotIndex: 5, slotLabel: '右后腰', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(R)', ipRole: 'DM', ipPos: { x: 0.62, y: 0.345 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(R)', oopRole: 'SDM', oopPos: { x: 0.61, y: 0.335 },
      },
      {
        id: 'lwb', slotIndex: 6, slotLabel: '左边翼卫', lineGroup: 'MID',
        ipPosGroup: 'WB', ipPosLabel: 'WB(L)', ipRole: 'WB', ipPos: { x: 0.12, y: 0.36 },
        oopPosGroup: 'WB', oopPosLabel: 'WB(L)', oopRole: 'HWB', oopPos: { x: 0.13, y: 0.24 },
      },
      {
        id: 'lam', slotIndex: 7, slotLabel: '左肋前腰', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CL)', ipRole: 'AP', ipPos: { x: 0.35, y: 0.56 },
        oopPosGroup: 'AMC', oopPosLabel: 'AM(CL)', oopRole: 'TAM', oopPos: { x: 0.34, y: 0.45 },
      },
      {
        id: 'ram', slotIndex: 8, slotLabel: '右肋前腰', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CR)', ipRole: 'CHM', ipPos: { x: 0.65, y: 0.57 },
        oopPosGroup: 'AMC', oopPosLabel: 'AM(CR)', oopRole: 'COAM', oopPos: { x: 0.65, y: 0.51 },
      },
      {
        id: 'rwb', slotIndex: 9, slotLabel: '右边翼卫', lineGroup: 'MID',
        ipPosGroup: 'WB', ipPosLabel: 'WB(R)', ipRole: 'WB', ipPos: { x: 0.88, y: 0.36 },
        oopPosGroup: 'WB', oopPosLabel: 'WB(R)', oopRole: 'HWB', oopPos: { x: 0.87, y: 0.24 },
      },
      {
        id: 'st', slotIndex: 10, slotLabel: '中锋', lineGroup: 'ATT',
        ipPosGroup: 'ST', ipPosLabel: 'ST(C)', ipRole: 'CHF', ipPos: { x: 0.50, y: 0.72 },
        oopPosGroup: 'ST', oopPosLabel: 'ST(C)', oopRole: 'TCF', oopPos: { x: 0.50, y: 0.58 },
      },
    ],
  },

  'pne-counter': {
    id: 'pne-counter',
    name: '3-4-2-1 · 低位防反',
    shortName: '低位防反',
    badge: '抗豪门',
    tagline: '低位 5-4-1 铁桶门线防守 + COCF 单箭头极速反击',
    ipFormationName: '3-4-2-1 快速纵深',
    oopFormationName: '5-4-1 低位铁桶',
    mentality: 3, // 小心谨慎
    philosophy:
      '足总杯踢英超 Big6 或客场守 1-0 救命套路！无球彻底收回 5-4-1 双层低位大巴，门将切 LGK 专注门线扑救，双翼卫落回 HFB 固守边线，双前腰回撤边前卫线；前场单留 COCF 中路支点中锋等待一脚长传反击！',
    whenToUse: '客战英超豪门、杯赛以弱胜强，或最后 20 分钟守住领先优势。',
    instructions: {
      inPossession: {
        passingDirectness: 4,
        tempo: 4,
        timeWasting: 'standard',
        attackingTransition: 'counter',
        attackingWidth: 3,
        playForSetPieces: 'set-pieces',
        creativeFreedom: 'disciplined',
        buildUpStrategy: 'bypass',
        goalKicks: 'long',
        gkDistribution: 'flanks',
        supportingRuns: 'balanced',
        dribbling: 'balanced',
        progressThrough: 'flanks',
        passReception: 'space',
        patience: 'early-crosses',
        shotsFromDistance: 'balanced',
        crossingStyle: 'balanced',
        gkDistributionSpeed: 'quick',
      },
      outOfPossession: {
        lineOfEngagement: 'low',
        defensiveLine: 2,
        triggerPress: 2,
        defensiveTransition: 'regroup',
        tackling: 'stay-on-feet',
        crossEngagement: 'invite',
        pressingTrap: 'outside',
        preventShortGk: false,
        defensiveLineBehaviour: 'drop-off',
      },
    },
    slots: [
      {
        id: 'gk', slotIndex: 0, slotLabel: '门线门将', lineGroup: 'GK',
        ipPosGroup: 'GK', ipPosLabel: 'GK', ipRole: 'GK', ipPos: { x: 0.50, y: 0.06 },
        oopPosGroup: 'GK', oopPosLabel: 'GK', oopRole: 'LGK', oopPos: { x: 0.50, y: 0.055 },
      },
      {
        id: 'lcb', slotIndex: 1, slotLabel: '左中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(CL)', ipRole: 'CB', ipPos: { x: 0.28, y: 0.18 },
        oopPosGroup: 'DC', oopPosLabel: 'D(CL)', oopRole: 'CB', oopPos: { x: 0.31, y: 0.175 },
      },
      {
        id: 'ccb', slotIndex: 2, slotLabel: '中路清道夫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(C)', ipRole: 'BCB', ipPos: { x: 0.50, y: 0.165 },
        oopPosGroup: 'DC', oopPosLabel: 'D(C)', oopRole: 'CCB', oopPos: { x: 0.50, y: 0.155 },
      },
      {
        id: 'rcb', slotIndex: 3, slotLabel: '右中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(CR)', ipRole: 'CB', ipPos: { x: 0.72, y: 0.18 },
        oopPosGroup: 'DC', oopPosLabel: 'D(CR)', oopRole: 'CB', oopPos: { x: 0.69, y: 0.175 },
      },
      {
        id: 'ldm', slotIndex: 4, slotLabel: '左后腰', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(L)', ipRole: 'DLP', ipPos: { x: 0.38, y: 0.33 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(L)', oopRole: 'SDM', oopPos: { x: 0.39, y: 0.31 },
      },
      {
        id: 'rdm', slotIndex: 5, slotLabel: '右后腰', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(R)', ipRole: 'DM', ipPos: { x: 0.62, y: 0.33 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(R)', oopRole: 'PDM', oopPos: { x: 0.61, y: 0.325 },
      },
      {
        id: 'lwb', slotIndex: 6, slotLabel: '左边翼卫', lineGroup: 'MID',
        ipPosGroup: 'WB', ipPosLabel: 'WB(L)', ipRole: 'WB', ipPos: { x: 0.13, y: 0.345 },
        oopPosGroup: 'FB', oopPosLabel: 'D(L)', oopRole: 'HFB', oopPos: { x: 0.14, y: 0.19 },
      },
      {
        id: 'lam', slotIndex: 7, slotLabel: '左肋前腰', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CL)', ipRole: 'CHM', ipPos: { x: 0.35, y: 0.54 },
        oopPosGroup: 'MLR', oopPosLabel: 'M(L)', oopRole: 'TWM', oopPos: { x: 0.19, y: 0.35 },
      },
      {
        id: 'ram', slotIndex: 8, slotLabel: '右肋前腰', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CR)', ipRole: 'SS', ipPos: { x: 0.65, y: 0.56 },
        oopPosGroup: 'MLR', oopPosLabel: 'M(R)', oopRole: 'WOWM', oopPos: { x: 0.81, y: 0.39 },
      },
      {
        id: 'rwb', slotIndex: 9, slotLabel: '右边翼卫', lineGroup: 'MID',
        ipPosGroup: 'WB', ipPosLabel: 'WB(R)', ipRole: 'WB', ipPos: { x: 0.87, y: 0.345 },
        oopPosGroup: 'FB', oopPosLabel: 'D(R)', oopRole: 'HFB', oopPos: { x: 0.86, y: 0.19 },
      },
      {
        id: 'st', slotIndex: 10, slotLabel: '反击单刀中锋', lineGroup: 'ATT',
        ipPosGroup: 'ST', ipPosLabel: 'ST(C)', ipRole: 'CHF', ipPos: { x: 0.50, y: 0.72 },
        oopPosGroup: 'ST', oopPosLabel: 'ST(C)', oopRole: 'COCF', oopPos: { x: 0.50, y: 0.53 },
      },
    ],
  },

  'pne-breaker': {
    id: 'pne-breaker',
    name: '3-4-2-1 · 破大巴攻坚',
    shortName: '破大巴',
    badge: '攻坚战',
    tagline: '左 AWB + 右 OCB 套边 / IWB 内收 + DM 兜底 + P 钉死铁桶禁区',
    ipFormationName: '3-4-2-1 攻坚态',
    oopFormationName: '5-2-3 高位反抢',
    mentality: 6, // 进攻
    philosophy:
      '专治五后卫密集大巴的正统位置足球：左路 AWB 拉满边线，右路 D(CR) OCB 套边独占右边线 + 右翼卫 IWB 内收腰位补防，右后腰留守 DM 构成稳固余防；无球直接落位 5-2-3 高位反抢，前场三叉戟（TW + TCF + W）3v3 贴死对手三中卫并干扰门将短传，将铁桶阵彻底按死在禁区 30 米内。',
    whenToUse: '主场面对深度铁桶阵久攻不下，或下半场比分落后全力反扑。',
    instructions: {
      inPossession: {
        passingDirectness: 2, // 尽量短传（比极短传更敢向禁区送穿透球）
        tempo: 3, // 标准（耐心撕扯大巴，不盲目仓促）
        timeWasting: 'less',
        attackingTransition: 'standard',
        attackingWidth: 5,
        playForSetPieces: 'keep',
        creativeFreedom: 'expressive',
        buildUpStrategy: 'play-through',
        goalKicks: 'short',
        gkDistribution: 'cb',
        supportingRuns: 'balanced', // 不对称套边/内收靠角色自然触发，避免双侧拥堵
        dribbling: 'encourage',
        progressThrough: 'balanced',
        passReception: 'balanced', // 平衡：AP 接脚下发牌，同时允许给 P / SS / OCB 送禁区内空当直塞
        patience: 'work-box',
        shotsFromDistance: 'discourage',
        crossingStyle: 'low',
        gkDistributionSpeed: 'quick',
      },
      outOfPossession: {
        lineOfEngagement: 'high',
        defensiveLine: 4, // 压上但与高位遭遇线严密衔接
        triggerPress: 5,
        defensiveTransition: 'counter-press',
        tackling: 'standard',
        crossEngagement: 'stop',
        pressingTrap: 'outside',
        preventShortGk: true,
        defensiveLineBehaviour: 'step-up',
      },
    },
    slots: [
      {
        id: 'gk', slotIndex: 0, slotLabel: '门将', lineGroup: 'GK',
        ipPosGroup: 'GK', ipPosLabel: 'GK', ipRole: 'BGK', ipPos: { x: 0.50, y: 0.08 },
        oopPosGroup: 'GK', oopPosLabel: 'GK', oopRole: 'SK', oopPos: { x: 0.50, y: 0.11 },
      },
      {
        id: 'lcb', slotIndex: 1, slotLabel: '左中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(CL)', ipRole: 'WCB', ipPos: { x: 0.25, y: 0.23 },
        oopPosGroup: 'DC', oopPosLabel: 'D(CL)', oopRole: 'SWCB', oopPos: { x: 0.29, y: 0.30 },
      },
      {
        id: 'ccb', slotIndex: 2, slotLabel: '拖后核心中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(C)', ipRole: 'BCB', ipPos: { x: 0.50, y: 0.21 },
        oopPosGroup: 'DC', oopPosLabel: 'D(C)', oopRole: 'CCB', oopPos: { x: 0.50, y: 0.27 },
      },
      {
        id: 'rcb', slotIndex: 3, slotLabel: '右套边中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(CR)', ipRole: 'OCB', ipPos: { x: 0.77, y: 0.26 },
        oopPosGroup: 'DC', oopPosLabel: 'D(CR)', oopRole: 'CWCB', oopPos: { x: 0.71, y: 0.29 },
      },
      {
        id: 'ldm', slotIndex: 4, slotLabel: '左后腰', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(L)', ipRole: 'DLP', ipPos: { x: 0.39, y: 0.38 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(L)', oopRole: 'SDM', oopPos: { x: 0.40, y: 0.42 },
      },
      {
        id: 'rdm', slotIndex: 5, slotLabel: '右后腰', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(R)', ipRole: 'DM', ipPos: { x: 0.62, y: 0.37 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(R)', oopRole: 'PDM', oopPos: { x: 0.60, y: 0.43 },
      },
      {
        id: 'lwb', slotIndex: 6, slotLabel: '左边翼卫', lineGroup: 'MID',
        ipPosGroup: 'WB', ipPosLabel: 'WB(L)', ipRole: 'AWB', ipPos: { x: 0.11, y: 0.42 },
        oopPosGroup: 'WB', oopPosLabel: 'WB(L)', oopRole: 'PWB', oopPos: { x: 0.13, y: 0.34 },
      },
      {
        id: 'lam', slotIndex: 7, slotLabel: '左肋前腰', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CL)', ipRole: 'AP', ipPos: { x: 0.34, y: 0.60 },
        oopPosGroup: 'AMLR', oopPosLabel: 'AM(L)', oopRole: 'TW', oopPos: { x: 0.21, y: 0.56 },
      },
      {
        id: 'ram', slotIndex: 8, slotLabel: '右肋前腰', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CR)', ipRole: 'SS', ipPos: { x: 0.66, y: 0.63 },
        oopPosGroup: 'AMLR', oopPosLabel: 'AM(R)', oopRole: 'W', oopPos: { x: 0.79, y: 0.58 },
      },
      {
        id: 'rwb', slotIndex: 9, slotLabel: '右边翼卫', lineGroup: 'MID',
        ipPosGroup: 'WB', ipPosLabel: 'WB(R)', ipRole: 'IWB', ipPos: { x: 0.80, y: 0.38 },
        oopPosGroup: 'WB', oopPosLabel: 'WB(R)', oopRole: 'HWB', oopPos: { x: 0.87, y: 0.30 },
      },
      {
        id: 'st', slotIndex: 10, slotLabel: '抢点中锋', lineGroup: 'ATT',
        ipPosGroup: 'ST', ipPosLabel: 'ST(C)', ipRole: 'P', ipPos: { x: 0.50, y: 0.77 },
        oopPosGroup: 'ST', oopPosLabel: 'ST(C)', oopRole: 'TCF', oopPos: { x: 0.50, y: 0.68 },
      },
    ],
  },
};

/**
 * Top-bar manual gameplan presets.
 * Note: `pne-breaker` is kept internally in `PRESTON_TACTICS` as the low-block template
 * automatically selected when switching an opponent to 「低位收缩」.
 */
export const TACTIC_PRESET_LIST: TacticConfig[] = [
  PRESTON_TACTICS['pne-possession'],
  PRESTON_TACTICS['pne-pragmatic'],
  PRESTON_TACTICS['pne-counter'],
];

export function cloneTactic(t: TacticConfig): TacticConfig {
  return {
    ...t,
    instructions: {
      inPossession: { ...t.instructions.inPossession },
      outOfPossession: { ...t.instructions.outOfPossession },
    },
    slots: t.slots.map((s) => ({
      ...s,
      ipPos: { ...s.ipPos },
      oopPos: { ...s.oopPos },
      ipCustomPIs: s.ipCustomPIs ? { ...s.ipCustomPIs } : undefined,
      oopCustomPIs: s.oopCustomPIs ? { ...s.oopCustomPIs } : undefined,
    })),
  };
}
