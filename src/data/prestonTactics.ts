import type { TacticConfig, TacticPresetId } from '../types/fm26';

export const PRESTON_TACTICS: Record<TacticPresetId, TacticConfig> = {
  'pne-possession': {
    id: 'pne-possession',
    name: '3-2-4-1 美丽传控·主攻版',
    shortName: '美丽传控',
    badge: '主战术',
    tagline: '魔方中场统治肋部 + 高位 4-4-2 丢球反抢',
    ipFormationName: '3-2-4-1',
    oopFormationName: '4-4-2 高位压迫',
    mentality: 5, // 积极进取
    philosophy:
      '模仿瓜迪奥拉/马雷斯卡位置足球：后场 3+2 稳健破逼抢，中路 DLP+DM 与双 10 号 AP+AM 组成 4 人魔方中场压制英冠绝大多数三中场，双边锋拉满宽度撕开肋部通道。',
    whenToUse: '主场作战、实力占优或势均力敌的英冠常规赛，追求 60%+ 控球与高预期进球（xG）。',
    instructions: {
      inPossession: {
        passingDirectness: 2, // 短传
        tempo: 3, // 标准节奏（稳中带穿透）
        width: 4, // 偏宽（拉扯防线给双10留空间）
        playOutOfDefence: true,
        workBallIntoBox: true,
        focusThroughMiddle: true,
        overlapWings: false,
        lowCrosses: true,
        beMoreExpressive: true,
      },
      transition: {
        onLoss: 'counter-press',
        onWin: 'hold-shape',
        gkDistribution: 'cb',
      },
      outOfPossession: {
        lineOfEngagement: 3, // 高位逼抢
        defensiveLine: 3, // 高位防线
        triggerPress: 3, // 更频繁
        preventShortGk: true,
        trapOutside: true,
        stepUpMore: true,
      },
    },
    slots: [
      {
        id: 'gk', slotIndex: 0, slotLabel: '门将', group: 'GK',
        ipPosLabel: 'GK', ipRole: 'SK', ipPos: { x: 0.50, y: 0.065 },
        oopPosLabel: 'GK', oopRole: 'SK', oopPos: { x: 0.50, y: 0.08 },
      },
      {
        id: 'lcb', slotIndex: 1, slotLabel: '左中卫', group: 'WCB',
        ipPosLabel: 'DCL', ipRole: 'WCB', ipPos: { x: 0.25, y: 0.21 },
        oopPosLabel: 'DL', oopRole: 'PFB', oopPos: { x: 0.16, y: 0.28 },
      },
      {
        id: 'ccb', slotIndex: 2, slotLabel: '拖后中卫', group: 'CB',
        ipPosLabel: 'DC', ipRole: 'BPD', ipPos: { x: 0.50, y: 0.19 },
        oopPosLabel: 'DCL', oopRole: 'CCB', oopPos: { x: 0.39, y: 0.25 },
      },
      {
        id: 'rcb', slotIndex: 3, slotLabel: '右中卫', group: 'WCB',
        ipPosLabel: 'DCR', ipRole: 'WCB', ipPos: { x: 0.75, y: 0.21 },
        oopPosLabel: 'DCR', oopRole: 'SCB', oopPos: { x: 0.61, y: 0.25 },
      },
      {
        id: 'ldm', slotIndex: 4, slotLabel: '左后腰(节拍器)', group: 'DM',
        ipPosLabel: 'DML', ipRole: 'DLP', ipPos: { x: 0.37, y: 0.36 },
        oopPosLabel: 'MCL', oopRole: 'SDM', oopPos: { x: 0.39, y: 0.43 },
      },
      {
        id: 'rdm', slotIndex: 5, slotLabel: '右后腰(扫荡)', group: 'DM',
        ipPosLabel: 'DMR', ipRole: 'DM', ipPos: { x: 0.63, y: 0.36 },
        oopPosLabel: 'DR', oopRole: 'PFB', oopPos: { x: 0.84, y: 0.28 },
      },
      {
        id: 'lw', slotIndex: 6, slotLabel: '左边锋', group: 'WIDE',
        ipPosLabel: 'AML', ipRole: 'W', ipPos: { x: 0.12, y: 0.57 },
        oopPosLabel: 'ML', oopRole: 'TW', oopPos: { x: 0.15, y: 0.46 },
      },
      {
        id: 'lam', slotIndex: 7, slotLabel: '左肋前腰', group: 'AM',
        ipPosLabel: 'AMCL', ipRole: 'AP', ipPos: { x: 0.36, y: 0.55 },
        oopPosLabel: 'MCR', oopRole: 'PM', oopPos: { x: 0.61, y: 0.43 },
      },
      {
        id: 'ram', slotIndex: 8, slotLabel: '右肋前腰', group: 'AM',
        ipPosLabel: 'AMCR', ipRole: 'AM', ipPos: { x: 0.64, y: 0.55 },
        oopPosLabel: 'STR', oopRole: 'PF', oopPos: { x: 0.61, y: 0.61 },
      },
      {
        id: 'rw', slotIndex: 9, slotLabel: '右边锋', group: 'WIDE',
        ipPosLabel: 'AMR', ipRole: 'W', ipPos: { x: 0.88, y: 0.57 },
        oopPosLabel: 'MR', oopRole: 'TW', oopPos: { x: 0.85, y: 0.46 },
      },
      {
        id: 'st', slotIndex: 10, slotLabel: '中锋', group: 'ST',
        ipPosLabel: 'ST', ipRole: 'AF', ipPos: { x: 0.50, y: 0.72 },
        oopPosLabel: 'STL', oopRole: 'PF', oopPos: { x: 0.39, y: 0.61 },
      },
    ],
  },

  'pne-pragmatic': {
    id: 'pne-pragmatic',
    name: '3-2-4-1 务实控场·强队版',
    shortName: '务实抗强',
    badge: '打强队',
    tagline: '有球保留3-2-4-1传控基因 ↔ 无球严密 5-4-1 中位锁肋',
    ipFormationName: '3-2-4-1',
    oopFormationName: '5-4-1 中位锁肋',
    mentality: 4, // 平衡
    philosophy:
      '面对降班马或冲超强队时，有球依然坚持 3-2-4-1 稳健倒脚不盲目开大脚，但把右后腰换成锚人（A）巩固剩余防守；丢球后双边锋（TW→HFB）深撤落成 5-4-1 双层中位铁链，锁死对方最致命的肋部直塞。',
    whenToUse: '客战英冠前六、杯赛踢英超中上游球队，或领先后需要稳控局面防反扑。',
    instructions: {
      inPossession: {
        passingDirectness: 3, // 标准传球（短传为主，有机会敢直传）
        tempo: 3, // 标准节奏
        width: 3, // 标准宽度（保持队形紧凑防丢失）
        playOutOfDefence: true,
        workBallIntoBox: false,
        focusThroughMiddle: true,
        overlapWings: false,
        lowCrosses: true,
        beMoreExpressive: false,
      },
      transition: {
        onLoss: 'regroup',
        onWin: 'counter',
        gkDistribution: 'dm',
      },
      outOfPossession: {
        lineOfEngagement: 2, // 中位防线
        defensiveLine: 2, // 标准防线
        triggerPress: 2, // 标准压迫（不乱扑）
        preventShortGk: false,
        trapOutside: true,
        stepUpMore: false,
      },
    },
    slots: [
      {
        id: 'gk', slotIndex: 0, slotLabel: '门将', group: 'GK',
        ipPosLabel: 'GK', ipRole: 'SK', ipPos: { x: 0.50, y: 0.065 },
        oopPosLabel: 'GK', oopRole: 'LHK', oopPos: { x: 0.50, y: 0.06 },
      },
      {
        id: 'lcb', slotIndex: 1, slotLabel: '左中卫', group: 'WCB',
        ipPosLabel: 'DCL', ipRole: 'WCB', ipPos: { x: 0.27, y: 0.20 },
        oopPosLabel: 'DCL', oopRole: 'CWCB', oopPos: { x: 0.31, y: 0.20 },
      },
      {
        id: 'ccb', slotIndex: 2, slotLabel: '拖后中卫', group: 'CB',
        ipPosLabel: 'DC', ipRole: 'BPD', ipPos: { x: 0.50, y: 0.18 },
        oopPosLabel: 'DC', oopRole: 'CCB', oopPos: { x: 0.50, y: 0.18 },
      },
      {
        id: 'rcb', slotIndex: 3, slotLabel: '右中卫', group: 'WCB',
        ipPosLabel: 'DCR', ipRole: 'WCB', ipPos: { x: 0.73, y: 0.20 },
        oopPosLabel: 'DCR', oopRole: 'CWCB', oopPos: { x: 0.69, y: 0.20 },
      },
      {
        id: 'ldm', slotIndex: 4, slotLabel: '左后腰(组织)', group: 'DM',
        ipPosLabel: 'DML', ipRole: 'DLP', ipPos: { x: 0.38, y: 0.34 },
        oopPosLabel: 'MCL', oopRole: 'SDM', oopPos: { x: 0.40, y: 0.36 },
      },
      {
        id: 'rdm', slotIndex: 5, slotLabel: '右后腰(锚人)', group: 'DM',
        ipPosLabel: 'DMR', ipRole: 'A', ipPos: { x: 0.62, y: 0.33 },
        oopPosLabel: 'MCR', oopRole: 'SDM', oopPos: { x: 0.60, y: 0.36 },
      },
      {
        id: 'lw', slotIndex: 6, slotLabel: '左边翼', group: 'WIDE',
        ipPosLabel: 'AML', ipRole: 'W', ipPos: { x: 0.13, y: 0.54 },
        oopPosLabel: 'DL', oopRole: 'HFB', oopPos: { x: 0.13, y: 0.23 },
      },
      {
        id: 'lam', slotIndex: 7, slotLabel: '左肋前腰', group: 'AM',
        ipPosLabel: 'AMCL', ipRole: 'AP', ipPos: { x: 0.36, y: 0.52 },
        oopPosLabel: 'ML', oopRole: 'TM', oopPos: { x: 0.21, y: 0.38 },
      },
      {
        id: 'ram', slotIndex: 8, slotLabel: '右肋影锋', group: 'AM',
        ipPosLabel: 'AMCR', ipRole: 'SS', ipPos: { x: 0.64, y: 0.54 },
        oopPosLabel: 'MR', oopRole: 'TM', oopPos: { x: 0.79, y: 0.38 },
      },
      {
        id: 'rw', slotIndex: 9, slotLabel: '右边翼', group: 'WIDE',
        ipPosLabel: 'AMR', ipRole: 'IW', ipPos: { x: 0.87, y: 0.54 },
        oopPosLabel: 'DR', oopRole: 'HFB', oopPos: { x: 0.87, y: 0.23 },
      },
      {
        id: 'st', slotIndex: 10, slotLabel: '反击支点中锋', group: 'ST',
        ipPosLabel: 'ST', ipRole: 'DLF', ipPos: { x: 0.50, y: 0.68 },
        oopPosLabel: 'ST', oopRole: 'CO', oopPos: { x: 0.50, y: 0.53 },
      },
    ],
  },

  'pne-counter': {
    id: 'pne-counter',
    name: '3-2-4-1 豪门客场·低位防反',
    shortName: '低位防反',
    badge: '抗豪门',
    tagline: '低位 5-3-2 双层铁桶 + CO/SO 双反击支点直捣身后',
    ipFormationName: '3-2-4-1 快速纵深',
    oopFormationName: '5-3-2 低位防反',
    mentality: 3, // 谨慎
    philosophy:
      '升超踢 Big6 或足总杯遇豪门时的救命套路！无球彻底回收 5-3-2 低位封死禁区，门将改 LHK 专注门线，前场故意保留 AF(CO) 与 SS(SO) 两大反击支点不参与深防，一断球立刻由 DLP 长传直击对手高位边卫身后！',
    whenToUse: '实力明显弱于对手的客场硬仗、杯赛打英超豪门、或 75 分钟后死守 1 球领先。',
    instructions: {
      inPossession: {
        passingDirectness: 4, // 偏直接（抓反击纵深）
        tempo: 4, // 偏快节奏
        width: 3, // 标准宽度
        playOutOfDefence: false,
        workBallIntoBox: false,
        focusThroughMiddle: false,
        overlapWings: false,
        lowCrosses: true,
        beMoreExpressive: false,
      },
      transition: {
        onLoss: 'regroup',
        onWin: 'counter',
        gkDistribution: 'long-counter',
      },
      outOfPossession: {
        lineOfEngagement: 1, // 低位收缩
        defensiveLine: 1, // 低位防线
        triggerPress: 2, // 进区再上抢
        preventShortGk: false,
        trapOutside: true,
        stepUpMore: false,
      },
    },
    slots: [
      {
        id: 'gk', slotIndex: 0, slotLabel: '门线门将', group: 'GK',
        ipPosLabel: 'GK', ipRole: 'BPGK', ipPos: { x: 0.50, y: 0.06 },
        oopPosLabel: 'GK', oopRole: 'LHK', oopPos: { x: 0.50, y: 0.055 },
      },
      {
        id: 'lcb', slotIndex: 1, slotLabel: '左中卫', group: 'WCB',
        ipPosLabel: 'DCL', ipRole: 'CB', ipPos: { x: 0.28, y: 0.18 },
        oopPosLabel: 'DCL', oopRole: 'CWCB', oopPos: { x: 0.31, y: 0.165 },
      },
      {
        id: 'ccb', slotIndex: 2, slotLabel: '中路清道夫', group: 'CB',
        ipPosLabel: 'DC', ipRole: 'BPD', ipPos: { x: 0.50, y: 0.165 },
        oopPosLabel: 'DC', oopRole: 'CCB', oopPos: { x: 0.50, y: 0.15 },
      },
      {
        id: 'rcb', slotIndex: 3, slotLabel: '右中卫', group: 'WCB',
        ipPosLabel: 'DCR', ipRole: 'CB', ipPos: { x: 0.72, y: 0.18 },
        oopPosLabel: 'DCR', oopRole: 'CWCB', oopPos: { x: 0.69, y: 0.165 },
      },
      {
        id: 'ldm', slotIndex: 4, slotLabel: '长传发牌手', group: 'DM',
        ipPosLabel: 'DML', ipRole: 'DLP', ipPos: { x: 0.38, y: 0.32 },
        oopPosLabel: 'MCL', oopRole: 'SDM', oopPos: { x: 0.34, y: 0.31 },
      },
      {
        id: 'rdm', slotIndex: 5, slotLabel: '弧顶绞肉机', group: 'DM',
        ipPosLabel: 'DMR', ipRole: 'BWM', ipPos: { x: 0.62, y: 0.31 },
        oopPosLabel: 'MC', oopRole: 'SDM', oopPos: { x: 0.50, y: 0.29 },
      },
      {
        id: 'lw', slotIndex: 6, slotLabel: '左边翼卫', group: 'WIDE',
        ipPosLabel: 'AML', ipRole: 'W', ipPos: { x: 0.13, y: 0.51 },
        oopPosLabel: 'DL', oopRole: 'HFB', oopPos: { x: 0.14, y: 0.19 },
      },
      {
        id: 'lam', slotIndex: 7, slotLabel: '左肋推进器', group: 'AM',
        ipPosLabel: 'AMCL', ipRole: 'AP', ipPos: { x: 0.36, y: 0.50 },
        oopPosLabel: 'MCR', oopRole: 'PDM', oopPos: { x: 0.66, y: 0.31 },
      },
      {
        id: 'ram', slotIndex: 8, slotLabel: '右肋拉边支点', group: 'AM',
        ipPosLabel: 'AMCR', ipRole: 'SS', ipPos: { x: 0.65, y: 0.56 },
        oopPosLabel: 'STR', oopRole: 'SO', oopPos: { x: 0.67, y: 0.48 },
      },
      {
        id: 'rw', slotIndex: 9, slotLabel: '右边翼卫', group: 'WIDE',
        ipPosLabel: 'AMR', ipRole: 'W', ipPos: { x: 0.87, y: 0.51 },
        oopPosLabel: 'DR', oopRole: 'HFB', oopPos: { x: 0.86, y: 0.19 },
      },
      {
        id: 'st', slotIndex: 10, slotLabel: '单刀快马', group: 'ST',
        ipPosLabel: 'ST', ipRole: 'AF', ipPos: { x: 0.50, y: 0.71 },
        oopPosLabel: 'STL', oopRole: 'CO', oopPos: { x: 0.42, y: 0.51 },
      },
    ],
  },

  'pne-breaker': {
    id: 'pne-breaker',
    name: '3-2-4-1 破大巴·极端压迫',
    shortName: '破大巴攻坚',
    badge: '攻坚战',
    tagline: '套上边中卫 OCB + 前插后腰 VOL 化身 3-1-5-1 围攻禁区',
    ipFormationName: '3-2-4-1 (攻击态3-1-5-1)',
    oopFormationName: '3-2-5 极限反抢',
    mentality: 6, // 进攻
    philosophy:
      '专治弱队摆 5-4-1 / 5-3-2 铁桶阵！边中卫升级为套上中卫（OCB）与边锋打边路 2v1，右后腰改为全能前插（VOL）与双 10 号（AP+SS）一起冲击禁区形成 5 点包抄，丢球 5 秒内极限围抢把对手按死在 30 米区域。',
    whenToUse: '主场打保级队铁桶阵迟迟打不开局面、或比分落后急需强攻扳平。',
    instructions: {
      inPossession: {
        passingDirectness: 1, // 极短渗透
        tempo: 4, // 偏快转移调动铁桶
        width: 5, // 极宽拉散五后卫
        playOutOfDefence: true,
        workBallIntoBox: true,
        focusThroughMiddle: false,
        overlapWings: true,
        lowCrosses: true,
        beMoreExpressive: true,
      },
      transition: {
        onLoss: 'counter-press',
        onWin: 'counter',
        gkDistribution: 'cb',
      },
      outOfPossession: {
        lineOfEngagement: 3,
        defensiveLine: 4, // 极高防线
        triggerPress: 4, // 极限压迫
        preventShortGk: true,
        trapOutside: false,
        stepUpMore: true,
      },
    },
    slots: [
      {
        id: 'gk', slotIndex: 0, slotLabel: '门将', group: 'GK',
        ipPosLabel: 'GK', ipRole: 'SK', ipPos: { x: 0.50, y: 0.08 },
        oopPosLabel: 'GK', oopRole: 'SK', oopPos: { x: 0.50, y: 0.11 },
      },
      {
        id: 'lcb', slotIndex: 1, slotLabel: '左套上中卫', group: 'WCB',
        ipPosLabel: 'DCL', ipRole: 'OCB', ipPos: { x: 0.21, y: 0.28 },
        oopPosLabel: 'DCL', oopRole: 'SWCB', oopPos: { x: 0.24, y: 0.34 },
      },
      {
        id: 'ccb', slotIndex: 2, slotLabel: '拖后核心中卫', group: 'CB',
        ipPosLabel: 'DC', ipRole: 'BPD', ipPos: { x: 0.50, y: 0.24 },
        oopPosLabel: 'DC', oopRole: 'CCB', oopPos: { x: 0.50, y: 0.31 },
      },
      {
        id: 'rcb', slotIndex: 3, slotLabel: '右套上中卫', group: 'WCB',
        ipPosLabel: 'DCR', ipRole: 'OCB', ipPos: { x: 0.79, y: 0.28 },
        oopPosLabel: 'DCR', oopRole: 'SWCB', oopPos: { x: 0.76, y: 0.34 },
      },
      {
        id: 'ldm', slotIndex: 4, slotLabel: '单核节拍器', group: 'DM',
        ipPosLabel: 'DML', ipRole: 'DLP', ipPos: { x: 0.42, y: 0.42 },
        oopPosLabel: 'DML', oopRole: 'SDM', oopPos: { x: 0.40, y: 0.47 },
      },
      {
        id: 'rdm', slotIndex: 5, slotLabel: '后插上后腰', group: 'DM',
        ipPosLabel: 'DMR', ipRole: 'VOL', ipPos: { x: 0.62, y: 0.47 },
        oopPosLabel: 'DMR', oopRole: 'PDM', oopPos: { x: 0.60, y: 0.48 },
      },
      {
        id: 'lw', slotIndex: 6, slotLabel: '左拉边翼锋', group: 'WIDE',
        ipPosLabel: 'AML', ipRole: 'W', ipPos: { x: 0.10, y: 0.65 },
        oopPosLabel: 'AML', oopRole: 'TW', oopPos: { x: 0.14, y: 0.62 },
      },
      {
        id: 'lam', slotIndex: 7, slotLabel: '左肋大脑', group: 'AM',
        ipPosLabel: 'AMCL', ipRole: 'AP', ipPos: { x: 0.33, y: 0.61 },
        oopPosLabel: 'AMCL', oopRole: 'PM', oopPos: { x: 0.35, y: 0.64 },
      },
      {
        id: 'ram', slotIndex: 8, slotLabel: '右肋影锋', group: 'AM',
        ipPosLabel: 'AMCR', ipRole: 'SS', ipPos: { x: 0.67, y: 0.64 },
        oopPosLabel: 'AMCR', oopRole: 'PM', oopPos: { x: 0.65, y: 0.64 },
      },
      {
        id: 'rw', slotIndex: 9, slotLabel: '右内切终结者', group: 'WIDE',
        ipPosLabel: 'AMR', ipRole: 'IF', ipPos: { x: 0.88, y: 0.66 },
        oopPosLabel: 'AMR', oopRole: 'TW', oopPos: { x: 0.86, y: 0.62 },
      },
      {
        id: 'st', slotIndex: 10, slotLabel: '禁区杀手', group: 'ST',
        ipPosLabel: 'ST', ipRole: 'AF', ipPos: { x: 0.50, y: 0.77 },
        oopPosLabel: 'ST', oopRole: 'PF', oopPos: { x: 0.50, y: 0.74 },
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
      transition: { ...t.instructions.transition },
      outOfPossession: { ...t.instructions.outOfPossession },
    },
    slots: t.slots.map((s) => ({
      ...s,
      ipPos: { ...s.ipPos },
      oopPos: { ...s.oopPos },
    })),
  };
}
