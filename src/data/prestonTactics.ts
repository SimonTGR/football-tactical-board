import type { TacticConfig, TacticPresetId } from '../types/fm26';

/**
 * Preston North End FM26 Wing-Back 3-2-4-1 Tactical Suite
 * 100% authentic FM26 roles, exact in-game pills (BGK, BCB, AWB, WB, DLP, BBM, BBP, SS, AP, DLF, CHF, CFD, SK, LGK, HFB, PFB, HWB, PWB, SCB, CCB, WCB, SWCB, CWCB, SDM, PDM, WCDM, TW, TAM, TCF, COCF...)
 * and exact FM26 2-tab (18 IP + 9 OOP) Team Instructions.
 */
export const PRESTON_TACTICS: Record<TacticPresetId, TacticConfig> = {
  'pne-possession': {
    id: 'pne-possession',
    name: '翼卫版 3-2-4-1 · 美丽传控',
    shortName: '美丽传控',
    badge: '主战术',
    tagline: '有球双翼卫狂压成 3-2-4-1 五走廊 ↔ 无球原位 5-2-3 高位绞杀',
    ipFormationName: '3-2-4-1 (翼卫版)',
    oopFormationName: '5-2-3 高位压迫',
    mentality: 5, // 积极进取
    philosophy:
      '基于普雷斯顿真实三中卫+双翼卫班底：有球由 BGK + BCB/CB/WCB + DLP/BBM 稳健破逼抢，左 AWB 与右 WB 沿边线狂压与双 10 号（SS+AP）组成五走廊 3-2-4-1，DLF 回撤吸中卫喂 SS 直插禁区；丢球后双翼卫原位深撤成五后卫（HFB/PFB），搭配 SDM+PDM 与 TW/W 高位反抢！',
    whenToUse: '英冠常规主场及实力相当/占优场次，追求主动控球、流畅肋部渗透与高位二次反抢。',
    instructions: {
      inPossession: {
        passingDirectness: 2, // 尽量短传
        tempo: 4, // 加快节奏
        timeWasting: 'standard',
        attackingTransition: 'counter', // 防守反击
        attackingWidth: 4, // 相对拉开
        playForSetPieces: 'keep',
        creativeFreedom: 'balanced',
        buildUpStrategy: 'play-through', // 穿透压迫
        goalKicks: 'short', // 短传
        gkDistribution: 'cb', // 中后卫
        supportingRuns: 'underlap-both', // 两侧肋部（翼卫外扩、双10内插）
        dribbling: 'balanced',
        progressThrough: 'middle', // 中路
        passReception: 'space', // 多传空当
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
        oopPosGroup: 'GK', oopPosLabel: 'GK', oopRole: 'SK', oopPos: { x: 0.50, y: 0.08 },
      },
      {
        id: 'lcb', slotIndex: 1, slotLabel: '左中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(CL)', ipRole: 'BCB', ipPos: { x: 0.27, y: 0.21 },
        oopPosGroup: 'DC', oopPosLabel: 'D(CL)', oopRole: 'WCB', oopPos: { x: 0.31, y: 0.22 },
      },
      {
        id: 'ccb', slotIndex: 2, slotLabel: '中路中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(C)', ipRole: 'CB', ipPos: { x: 0.50, y: 0.19 },
        oopPosGroup: 'DC', oopPosLabel: 'D(C)', oopRole: 'SCB', oopPos: { x: 0.50, y: 0.24 },
      },
      {
        id: 'rcb', slotIndex: 3, slotLabel: '右中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(CR)', ipRole: 'WCB', ipPos: { x: 0.73, y: 0.21 },
        oopPosGroup: 'DC', oopPosLabel: 'D(CR)', oopRole: 'WCB', oopPos: { x: 0.69, y: 0.22 },
      },
      {
        id: 'ldm', slotIndex: 4, slotLabel: '左后腰(节拍器)', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(L)', ipRole: 'DLP', ipPos: { x: 0.38, y: 0.36 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(L)', oopRole: 'SDM', oopPos: { x: 0.39, y: 0.36 },
      },
      {
        id: 'rdm', slotIndex: 5, slotLabel: '右后腰(引擎)', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(R)', ipRole: 'BBM', ipPos: { x: 0.62, y: 0.37 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(R)', oopRole: 'PDM', oopPos: { x: 0.61, y: 0.37 },
      },
      {
        id: 'lwb', slotIndex: 6, slotLabel: '左边翼卫', lineGroup: 'DEF',
        ipPosGroup: 'WB', ipPosLabel: 'WB(L)', ipRole: 'AWB', ipPos: { x: 0.11, y: 0.54 },
        oopPosGroup: 'FB', oopPosLabel: 'D(L)', oopRole: 'HFB', oopPos: { x: 0.13, y: 0.23 },
      },
      {
        id: 'lam', slotIndex: 7, slotLabel: '左肋前腰(影锋)', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CL)', ipRole: 'SS', ipPos: { x: 0.35, y: 0.57 },
        oopPosGroup: 'AMLR', oopPosLabel: 'AM(L)', oopRole: 'TW', oopPos: { x: 0.21, y: 0.48 },
      },
      {
        id: 'ram', slotIndex: 8, slotLabel: '右肋前腰(大脑)', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CR)', ipRole: 'AP', ipPos: { x: 0.64, y: 0.56 },
        oopPosGroup: 'AMLR', oopPosLabel: 'AM(R)', oopRole: 'W', oopPos: { x: 0.79, y: 0.50 },
      },
      {
        id: 'rwb', slotIndex: 9, slotLabel: '右边翼卫', lineGroup: 'DEF',
        ipPosGroup: 'WB', ipPosLabel: 'WB(R)', ipRole: 'WB', ipPos: { x: 0.89, y: 0.52 },
        oopPosGroup: 'FB', oopPosLabel: 'D(R)', oopRole: 'PFB', oopPos: { x: 0.87, y: 0.26 },
      },
      {
        id: 'st', slotIndex: 10, slotLabel: '中锋', lineGroup: 'ATT',
        ipPosGroup: 'ST', ipPosLabel: 'ST(C)', ipRole: 'DLF', ipPos: { x: 0.50, y: 0.71 },
        oopPosGroup: 'ST', oopPosLabel: 'ST(C)', oopRole: 'CFD', oopPos: { x: 0.50, y: 0.61 },
      },
    ],
  },

  'pne-pragmatic': {
    id: 'pne-pragmatic',
    name: '翼卫版 3-2-4-1 · 务实抗强',
    shortName: '务实抗强',
    badge: '打强队',
    tagline: '有球双留守后腰稳控 3-2-4-1 ↔ 无球 5-2-2-1 边补锁肋',
    ipFormationName: '3-2-4-1 (稳固底座)',
    oopFormationName: '5-2-2-1 中位锁肋',
    mentality: 4, // 攻守平衡
    philosophy:
      '客战强队与冲超对手的务实方案：IP 右后腰改回纯留守 DM 与 DLP 组成铁血 3+2 底座，双翼卫改为更讲纪律的 WB，锋线改 CHF 斜插打强队身后；OOP 启用双 CWCB + 双 HWB + WCDM 补边后腰，彻底锁死强队两翼爆点与 10 号肋部。',
    whenToUse: '客战英冠前六、强强对话或领先后需要稳固局面防对手反扑。',
    instructions: {
      inPossession: {
        passingDirectness: 3, // 标准
        tempo: 3, // 标准
        timeWasting: 'standard',
        attackingTransition: 'counter', // 防守反击
        attackingWidth: 3, // 标准
        playForSetPieces: 'keep',
        creativeFreedom: 'balanced',
        buildUpStrategy: 'play-through', // 穿透压迫
        goalKicks: 'short',
        gkDistribution: 'cb',
        supportingRuns: 'balanced',
        dribbling: 'balanced',
        progressThrough: 'balanced',
        passReception: 'space', // 多传空当
        patience: 'standard',
        shotsFromDistance: 'balanced',
        crossingStyle: 'low',
        gkDistributionSpeed: 'balanced',
      },
      outOfPossession: {
        lineOfEngagement: 'mid', // 中位逼抢
        defensiveLine: 3, // 标准
        triggerPress: 3, // 标准
        defensiveTransition: 'regroup', // 重整阵型
        tackling: 'standard',
        crossEngagement: 'stop', // 阻止传中
        pressingTrap: 'outside', // 逼走边路
        preventShortGk: false,
        defensiveLineBehaviour: 'drop-off', // 收缩更多防身后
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
        id: 'ccb', slotIndex: 2, slotLabel: '拖后中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(C)', ipRole: 'BCB', ipPos: { x: 0.50, y: 0.18 },
        oopPosGroup: 'DC', oopPosLabel: 'D(C)', oopRole: 'CCB', oopPos: { x: 0.50, y: 0.18 },
      },
      {
        id: 'rcb', slotIndex: 3, slotLabel: '右中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(CR)', ipRole: 'WCB', ipPos: { x: 0.73, y: 0.20 },
        oopPosGroup: 'DC', oopPosLabel: 'D(CR)', oopRole: 'CWCB', oopPos: { x: 0.69, y: 0.20 },
      },
      {
        id: 'ldm', slotIndex: 4, slotLabel: '左后腰(组织)', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(L)', ipRole: 'DLP', ipPos: { x: 0.38, y: 0.34 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(L)', oopRole: 'WCDM', oopPos: { x: 0.39, y: 0.34 },
      },
      {
        id: 'rdm', slotIndex: 5, slotLabel: '右后腰(保险丝)', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(R)', ipRole: 'DM', ipPos: { x: 0.62, y: 0.34 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(R)', oopRole: 'SDM', oopPos: { x: 0.61, y: 0.33 },
      },
      {
        id: 'lwb', slotIndex: 6, slotLabel: '左边翼卫', lineGroup: 'DEF',
        ipPosGroup: 'WB', ipPosLabel: 'WB(L)', ipRole: 'WB', ipPos: { x: 0.12, y: 0.49 },
        oopPosGroup: 'WB', oopPosLabel: 'WB(L)', oopRole: 'HWB', oopPos: { x: 0.13, y: 0.24 },
      },
      {
        id: 'lam', slotIndex: 7, slotLabel: '左肋组织核', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CL)', ipRole: 'AP', ipPos: { x: 0.35, y: 0.54 },
        oopPosGroup: 'AMC', oopPosLabel: 'AM(CL)', oopRole: 'TAM', oopPos: { x: 0.34, y: 0.44 },
      },
      {
        id: 'ram', slotIndex: 8, slotLabel: '右肋突击手', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CR)', ipRole: 'CHM', ipPos: { x: 0.65, y: 0.55 },
        oopPosGroup: 'AMC', oopPosLabel: 'AM(CR)', oopRole: 'COAM', oopPos: { x: 0.64, y: 0.50 },
      },
      {
        id: 'rwb', slotIndex: 9, slotLabel: '右边翼卫', lineGroup: 'DEF',
        ipPosGroup: 'WB', ipPosLabel: 'WB(R)', ipRole: 'WB', ipPos: { x: 0.88, y: 0.49 },
        oopPosGroup: 'WB', oopPosLabel: 'WB(R)', oopRole: 'HWB', oopPos: { x: 0.87, y: 0.24 },
      },
      {
        id: 'st', slotIndex: 10, slotLabel: '肋部突击中锋', lineGroup: 'ATT',
        ipPosGroup: 'ST', ipPosLabel: 'ST(C)', ipRole: 'CHF', ipPos: { x: 0.50, y: 0.71 },
        oopPosGroup: 'ST', oopPosLabel: 'ST(C)', oopRole: 'TCF', oopPos: { x: 0.50, y: 0.56 },
      },
    ],
  },

  'pne-counter': {
    id: 'pne-counter',
    name: '翼卫版 3-2-4-1 · 低位防反',
    shortName: '低位防反',
    badge: '抗豪门',
    tagline: '低位 5-4-1 铁桶门线防守 + COCF 单箭头极速反击',
    ipFormationName: '3-2-4-1 (快速纵深)',
    oopFormationName: '5-4-1 低位铁桶',
    mentality: 3, // 小心谨慎
    philosophy:
      '足总杯踢英超 Big6 或客场守 1-0 救命套路！无球彻底收回 5-4-1 双层低位大巴，门将切 LGK 专注门线扑救，双翼卫变 HFB 固守边线，双前腰全回追成 TW 填满边前卫线；前场单留 COCF 中路支点中锋不深防，一断球立刻直塞/长传反击！',
    whenToUse: '客战英超豪门、杯赛以弱胜强，或最后 20 分钟守住领先优势。',
    instructions: {
      inPossession: {
        passingDirectness: 4, // 尽量直传
        tempo: 4, // 加快节奏
        timeWasting: 'standard',
        attackingTransition: 'counter', // 防守反击
        attackingWidth: 3,
        playForSetPieces: 'set-pieces', // 造定位球
        creativeFreedom: 'disciplined', // 严守纪律
        buildUpStrategy: 'bypass', // 越过压迫
        goalKicks: 'long', // 长传
        gkDistribution: 'flanks', // 两翼
        supportingRuns: 'balanced',
        dribbling: 'balanced',
        progressThrough: 'flanks', // 两翼
        passReception: 'space', // 多传空当
        patience: 'early-crosses', // 尽早传中
        shotsFromDistance: 'balanced',
        crossingStyle: 'low',
        gkDistributionSpeed: 'quick', // 快速分球
      },
      outOfPossession: {
        lineOfEngagement: 'low', // 低位逼抢
        defensiveLine: 2, // 更加靠后
        triggerPress: 2, // 减少紧逼
        defensiveTransition: 'regroup', // 重整阵型
        tackling: 'stay-on-feet', // 站位防守
        crossEngagement: 'invite', // 放任传中（缩禁区）
        pressingTrap: 'outside', // 逼走边路
        preventShortGk: false,
        defensiveLineBehaviour: 'drop-off', // 收缩更多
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
        oopPosGroup: 'DC', oopPosLabel: 'D(CL)', oopRole: 'CWCB', oopPos: { x: 0.31, y: 0.17 },
      },
      {
        id: 'ccb', slotIndex: 2, slotLabel: '中路清道夫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(C)', ipRole: 'BCB', ipPos: { x: 0.50, y: 0.165 },
        oopPosGroup: 'DC', oopPosLabel: 'D(C)', oopRole: 'CCB', oopPos: { x: 0.50, y: 0.155 },
      },
      {
        id: 'rcb', slotIndex: 3, slotLabel: '右中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(CR)', ipRole: 'CB', ipPos: { x: 0.72, y: 0.18 },
        oopPosGroup: 'DC', oopPosLabel: 'D(CR)', oopRole: 'CWCB', oopPos: { x: 0.69, y: 0.17 },
      },
      {
        id: 'ldm', slotIndex: 4, slotLabel: '长传发牌手', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(L)', ipRole: 'DLP', ipPos: { x: 0.38, y: 0.32 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(L)', oopRole: 'SDM', oopPos: { x: 0.39, y: 0.31 },
      },
      {
        id: 'rdm', slotIndex: 5, slotLabel: '补防后腰', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(R)', ipRole: 'DM', ipPos: { x: 0.62, y: 0.31 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(R)', oopRole: 'WCDM', oopPos: { x: 0.61, y: 0.31 },
      },
      {
        id: 'lwb', slotIndex: 6, slotLabel: '左边翼卫', lineGroup: 'DEF',
        ipPosGroup: 'WB', ipPosLabel: 'WB(L)', ipRole: 'WB', ipPos: { x: 0.12, y: 0.48 },
        oopPosGroup: 'FB', oopPosLabel: 'D(L)', oopRole: 'HFB', oopPos: { x: 0.14, y: 0.19 },
      },
      {
        id: 'lam', slotIndex: 7, slotLabel: '左肋推进器', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CL)', ipRole: 'AP', ipPos: { x: 0.35, y: 0.50 },
        oopPosGroup: 'MLR', oopPosLabel: 'M(L)', oopRole: 'TWM', oopPos: { x: 0.19, y: 0.34 },
      },
      {
        id: 'ram', slotIndex: 8, slotLabel: '右肋反击快马', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CR)', ipRole: 'SS', ipPos: { x: 0.65, y: 0.56 },
        oopPosGroup: 'MLR', oopPosLabel: 'M(R)', oopRole: 'WOWM', oopPos: { x: 0.81, y: 0.39 },
      },
      {
        id: 'rwb', slotIndex: 9, slotLabel: '右边翼卫', lineGroup: 'DEF',
        ipPosGroup: 'WB', ipPosLabel: 'WB(R)', ipRole: 'WB', ipPos: { x: 0.88, y: 0.48 },
        oopPosGroup: 'FB', oopPosLabel: 'D(R)', oopRole: 'HFB', oopPos: { x: 0.86, y: 0.19 },
      },
      {
        id: 'st', slotIndex: 10, slotLabel: '反击单刀中锋', lineGroup: 'ATT',
        ipPosGroup: 'ST', ipPosLabel: 'ST(C)', ipRole: 'CHF', ipPos: { x: 0.50, y: 0.72 },
        oopPosGroup: 'ST', oopPosLabel: 'ST(C)', oopRole: 'COCF', oopPos: { x: 0.50, y: 0.52 },
      },
    ],
  },

  'pne-breaker': {
    id: 'pne-breaker',
    name: '翼卫版 3-2-4-1 · 破大巴攻坚',
    shortName: '破大巴',
    badge: '攻坚战',
    tagline: '双 AWB + 套边中卫 OCB + BBP 后插上围攻铁桶禁区',
    ipFormationName: '3-2-4-1 (全员压上)',
    oopFormationName: '5-2-2-1 极限反抢',
    mentality: 6, // 进攻
    philosophy:
      '专治保级队 5-3-2 / 5-4-1 密集大巴！双翼卫全部升级 AWB 拉到极限边线，右侧中卫改 OCB 套边形成局部 2v1，右后腰升 BBP 全能组织核心前插弧顶连线并延迟进禁区，锋线切 P 抢点型前锋专吃低平球倒三角！',
    whenToUse: '主场面对深度铁桶阵久攻不下，或下半场比分落后全力反扑。',
    instructions: {
      inPossession: {
        passingDirectness: 1, // 极短传
        tempo: 4, // 加快节奏
        timeWasting: 'less', // 减少拖延
        attackingTransition: 'standard',
        attackingWidth: 5, // 大幅拉开
        playForSetPieces: 'keep',
        creativeFreedom: 'expressive', // 更富表现
        buildUpStrategy: 'play-through', // 穿透压迫
        goalKicks: 'short',
        gkDistribution: 'cb',
        supportingRuns: 'underlap-both', // 两侧肋部
        dribbling: 'encourage', // 鼓励盘带
        progressThrough: 'balanced',
        passReception: 'feet', // 传脚下破铁桶
        patience: 'work-box', // 做入禁区
        shotsFromDistance: 'discourage', // 劝止盲目远射
        crossingStyle: 'low', // 低平球传中
        gkDistributionSpeed: 'quick',
      },
      outOfPossession: {
        lineOfEngagement: 'high', // 高位逼抢
        defensiveLine: 5, // 大幅压上
        triggerPress: 5, // 大幅增加
        defensiveTransition: 'counter-press', // 立刻反抢
        tackling: 'standard',
        crossEngagement: 'stop',
        pressingTrap: 'balanced',
        preventShortGk: true, // 干扰门将短传
        defensiveLineBehaviour: 'step-up', // 积极前压造越位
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
        ipPosGroup: 'DC', ipPosLabel: 'D(CL)', ipRole: 'WCB', ipPos: { x: 0.24, y: 0.25 },
        oopPosGroup: 'DC', oopPosLabel: 'D(CL)', oopRole: 'SWCB', oopPos: { x: 0.29, y: 0.30 },
      },
      {
        id: 'ccb', slotIndex: 2, slotLabel: '拖后核心中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(C)', ipRole: 'BCB', ipPos: { x: 0.50, y: 0.23 },
        oopPosGroup: 'DC', oopPosLabel: 'D(C)', oopRole: 'CCB', oopPos: { x: 0.50, y: 0.28 },
      },
      {
        id: 'rcb', slotIndex: 3, slotLabel: '右套边中卫', lineGroup: 'DEF',
        ipPosGroup: 'DC', ipPosLabel: 'D(CR)', ipRole: 'OCB', ipPos: { x: 0.78, y: 0.29 },
        oopPosGroup: 'DC', oopPosLabel: 'D(CR)', oopRole: 'SWCB', oopPos: { x: 0.71, y: 0.30 },
      },
      {
        id: 'ldm', slotIndex: 4, slotLabel: '单核节拍器', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(L)', ipRole: 'DLP', ipPos: { x: 0.40, y: 0.41 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(L)', oopRole: 'SDM', oopPos: { x: 0.40, y: 0.43 },
      },
      {
        id: 'rdm', slotIndex: 5, slotLabel: '全能组织后腰', lineGroup: 'MID',
        ipPosGroup: 'DM', ipPosLabel: 'DM(R)', ipRole: 'BBP', ipPos: { x: 0.62, y: 0.45 },
        oopPosGroup: 'DM', oopPosLabel: 'DM(R)', oopRole: 'PDM', oopPos: { x: 0.60, y: 0.44 },
      },
      {
        id: 'lwb', slotIndex: 6, slotLabel: '左靠前翼卫', lineGroup: 'DEF',
        ipPosGroup: 'WB', ipPosLabel: 'WB(L)', ipRole: 'AWB', ipPos: { x: 0.09, y: 0.62 },
        oopPosGroup: 'WB', oopPosLabel: 'WB(L)', oopRole: 'PWB', oopPos: { x: 0.13, y: 0.36 },
      },
      {
        id: 'lam', slotIndex: 7, slotLabel: '左肋组织大脑', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CL)', ipRole: 'AP', ipPos: { x: 0.34, y: 0.60 },
        oopPosGroup: 'AMC', oopPosLabel: 'AM(CL)', oopRole: 'AM', oopPos: { x: 0.34, y: 0.56 },
      },
      {
        id: 'ram', slotIndex: 8, slotLabel: '右肋二前锋', lineGroup: 'ATT',
        ipPosGroup: 'AMC', ipPosLabel: 'AM(CR)', ipRole: 'SS', ipPos: { x: 0.66, y: 0.63 },
        oopPosGroup: 'AMC', oopPosLabel: 'AM(CR)', oopRole: 'AM', oopPos: { x: 0.66, y: 0.56 },
      },
      {
        id: 'rwb', slotIndex: 9, slotLabel: '右靠前翼卫', lineGroup: 'DEF',
        ipPosGroup: 'WB', ipPosLabel: 'WB(R)', ipRole: 'AWB', ipPos: { x: 0.91, y: 0.62 },
        oopPosGroup: 'WB', oopPosLabel: 'WB(R)', oopRole: 'PWB', oopPos: { x: 0.87, y: 0.36 },
      },
      {
        id: 'st', slotIndex: 10, slotLabel: '禁区抢点中锋', lineGroup: 'ATT',
        ipPosGroup: 'ST', ipPosLabel: 'ST(C)', ipRole: 'P', ipPos: { x: 0.50, y: 0.77 },
        oopPosGroup: 'ST', oopPosLabel: 'ST(C)', oopRole: 'TCF', oopPos: { x: 0.50, y: 0.68 },
      },
    ],
  },
};

export const TACTIC_PRESET_LIST: TacticConfig[] = [
  PRESTON_TACTICS['pne-possession'],
  PRESTON_TACTICS['pne-pragmatic'],
  PRESTON_TACTICS['pne-counter'],
  PRESTON_TACTICS['pne-breaker'],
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
