import type { MatchupAdvice, OpponentFormation, OpponentFormationId } from '../types/fm26';

/**
 * Opponent positions use the SAME normalized coordinate system as home:
 * x: 0 (left touchline) -> 1 (right touchline)
 * y: 0 (home goal bottom) -> 1 (away goal top)
 * So opponent GK sits near y = 0.94 and opponent ST attacks downward toward y = 0.
 */
export const OPPONENT_FORMATIONS: Record<OpponentFormationId, OpponentFormation> = {
  '4-2-3-1': {
    id: '4-2-3-1',
    label: '4-2-3-1',
    styleTag: '英冠最常见',
    summary: '双后腰+前腰标准平衡阵型，擅长中前场 4 人联动压迫与边锋内切。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.91 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'RB', roleZh: '右边卫', basePos: { x: 0.16, y: 0.80 }, pressPos: { x: 0.16, y: 0.64 }, defendPos: { x: 0.18, y: 0.84 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.38, y: 0.83 }, pressPos: { x: 0.39, y: 0.68 }, defendPos: { x: 0.40, y: 0.86 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '中卫', basePos: { x: 0.62, y: 0.83 }, pressPos: { x: 0.61, y: 0.68 }, defendPos: { x: 0.60, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'LB', roleZh: '左边卫', basePos: { x: 0.84, y: 0.80 }, pressPos: { x: 0.84, y: 0.64 }, defendPos: { x: 0.82, y: 0.84 } },
      { id: 'o5', slotIndex: 5, role: 'DM', roleZh: '后腰', basePos: { x: 0.38, y: 0.69 }, pressPos: { x: 0.38, y: 0.48 }, defendPos: { x: 0.41, y: 0.74 } },
      { id: 'o6', slotIndex: 6, role: 'DM', roleZh: '后腰', basePos: { x: 0.62, y: 0.69 }, pressPos: { x: 0.62, y: 0.48 }, defendPos: { x: 0.59, y: 0.74 } },
      { id: 'o7', slotIndex: 7, role: 'RW', roleZh: '右边锋', basePos: { x: 0.18, y: 0.57 }, pressPos: { x: 0.24, y: 0.33 }, defendPos: { x: 0.20, y: 0.68 } },
      { id: 'o8', slotIndex: 8, role: 'AM', roleZh: '前腰', basePos: { x: 0.50, y: 0.58 }, pressPos: { x: 0.48, y: 0.36 }, defendPos: { x: 0.50, y: 0.65 } },
      { id: 'o9', slotIndex: 9, role: 'LW', roleZh: '左边锋', basePos: { x: 0.82, y: 0.57 }, pressPos: { x: 0.76, y: 0.33 }, defendPos: { x: 0.80, y: 0.68 } },
      { id: 'o10', slotIndex: 10, role: 'ST', roleZh: '中锋', basePos: { x: 0.50, y: 0.48 }, pressPos: { x: 0.52, y: 0.25 }, defendPos: { x: 0.50, y: 0.55 } },
    ],
  },

  '4-3-3': {
    id: '4-3-3',
    label: '4-3-3',
    styleTag: '强队控压',
    summary: '单后腰+双8号+高速三叉戟，前场三人专盯三中卫出球，边路反击极快。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.90 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'RB', roleZh: '右边卫', basePos: { x: 0.16, y: 0.80 }, pressPos: { x: 0.17, y: 0.61 }, defendPos: { x: 0.18, y: 0.84 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.38, y: 0.83 }, pressPos: { x: 0.39, y: 0.65 }, defendPos: { x: 0.40, y: 0.86 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '中卫', basePos: { x: 0.62, y: 0.83 }, pressPos: { x: 0.61, y: 0.65 }, defendPos: { x: 0.60, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'LB', roleZh: '左边卫', basePos: { x: 0.84, y: 0.80 }, pressPos: { x: 0.83, y: 0.61 }, defendPos: { x: 0.82, y: 0.84 } },
      { id: 'o5', slotIndex: 5, role: 'DM', roleZh: '单后腰', basePos: { x: 0.50, y: 0.70 }, pressPos: { x: 0.50, y: 0.52 }, defendPos: { x: 0.50, y: 0.76 } },
      { id: 'o6', slotIndex: 6, role: 'CM', roleZh: '右中场', basePos: { x: 0.32, y: 0.61 }, pressPos: { x: 0.36, y: 0.41 }, defendPos: { x: 0.35, y: 0.70 } },
      { id: 'o7', slotIndex: 7, role: 'CM', roleZh: '左中场', basePos: { x: 0.68, y: 0.61 }, pressPos: { x: 0.64, y: 0.41 }, defendPos: { x: 0.65, y: 0.70 } },
      { id: 'o8', slotIndex: 8, role: 'RW', roleZh: '右边锋', basePos: { x: 0.19, y: 0.51 }, pressPos: { x: 0.24, y: 0.26 }, defendPos: { x: 0.22, y: 0.64 } },
      { id: 'o9', slotIndex: 9, role: 'LW', roleZh: '左边锋', basePos: { x: 0.81, y: 0.51 }, pressPos: { x: 0.76, y: 0.26 }, defendPos: { x: 0.78, y: 0.64 } },
      { id: 'o10', slotIndex: 10, role: 'ST', roleZh: '中锋', basePos: { x: 0.50, y: 0.47 }, pressPos: { x: 0.50, y: 0.23 }, defendPos: { x: 0.50, y: 0.54 } },
    ],
  },

  '4-4-2': {
    id: '4-4-2',
    label: '4-4-2',
    styleTag: '经典双锋',
    summary: '两道平行 4 人防线+双前锋直接压制后腰出球，边路起球与双锋冲击力强。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.91 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'RB', roleZh: '右边卫', basePos: { x: 0.16, y: 0.81 }, pressPos: { x: 0.17, y: 0.66 }, defendPos: { x: 0.18, y: 0.84 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.38, y: 0.83 }, pressPos: { x: 0.39, y: 0.69 }, defendPos: { x: 0.40, y: 0.86 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '中卫', basePos: { x: 0.62, y: 0.83 }, pressPos: { x: 0.61, y: 0.69 }, defendPos: { x: 0.60, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'LB', roleZh: '左边卫', basePos: { x: 0.84, y: 0.81 }, pressPos: { x: 0.83, y: 0.66 }, defendPos: { x: 0.82, y: 0.84 } },
      { id: 'o5', slotIndex: 5, role: 'RM', roleZh: '右前卫', basePos: { x: 0.16, y: 0.65 }, pressPos: { x: 0.19, y: 0.47 }, defendPos: { x: 0.19, y: 0.72 } },
      { id: 'o6', slotIndex: 6, role: 'CM', roleZh: '中前卫', basePos: { x: 0.39, y: 0.66 }, pressPos: { x: 0.39, y: 0.49 }, defendPos: { x: 0.41, y: 0.73 } },
      { id: 'o7', slotIndex: 7, role: 'CM', roleZh: '中前卫', basePos: { x: 0.61, y: 0.66 }, pressPos: { x: 0.61, y: 0.49 }, defendPos: { x: 0.59, y: 0.73 } },
      { id: 'o8', slotIndex: 8, role: 'LM', roleZh: '左前卫', basePos: { x: 0.84, y: 0.65 }, pressPos: { x: 0.81, y: 0.47 }, defendPos: { x: 0.81, y: 0.72 } },
      { id: 'o9', slotIndex: 9, role: 'ST', roleZh: '右前锋', basePos: { x: 0.38, y: 0.49 }, pressPos: { x: 0.38, y: 0.30 }, defendPos: { x: 0.41, y: 0.57 } },
      { id: 'o10', slotIndex: 10, role: 'ST', roleZh: '左前锋', basePos: { x: 0.62, y: 0.49 }, pressPos: { x: 0.62, y: 0.30 }, defendPos: { x: 0.59, y: 0.57 } },
    ],
  },

  '3-5-2': {
    id: '3-5-2',
    label: '3-5-2',
    styleTag: '中场绞杀',
    summary: '三中卫+翼卫+三中场+双前锋，中路密度极高，专门对抗中路短传渗透。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.91 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'CB', roleZh: '右中卫', basePos: { x: 0.27, y: 0.83 }, pressPos: { x: 0.27, y: 0.68 }, defendPos: { x: 0.30, y: 0.86 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.50, y: 0.85 }, pressPos: { x: 0.50, y: 0.70 }, defendPos: { x: 0.50, y: 0.88 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '左中卫', basePos: { x: 0.73, y: 0.83 }, pressPos: { x: 0.73, y: 0.68 }, defendPos: { x: 0.70, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'RWB', roleZh: '右翼卫', basePos: { x: 0.13, y: 0.67 }, pressPos: { x: 0.14, y: 0.51 }, defendPos: { x: 0.14, y: 0.81 } },
      { id: 'o5', slotIndex: 5, role: 'DM', roleZh: '后腰', basePos: { x: 0.50, y: 0.71 }, pressPos: { x: 0.50, y: 0.55 }, defendPos: { x: 0.50, y: 0.76 } },
      { id: 'o6', slotIndex: 6, role: 'CM', roleZh: '右中场', basePos: { x: 0.34, y: 0.61 }, pressPos: { x: 0.35, y: 0.43 }, defendPos: { x: 0.35, y: 0.70 } },
      { id: 'o7', slotIndex: 7, role: 'CM', roleZh: '左中场', basePos: { x: 0.66, y: 0.61 }, pressPos: { x: 0.65, y: 0.43 }, defendPos: { x: 0.65, y: 0.70 } },
      { id: 'o8', slotIndex: 8, role: 'LWB', roleZh: '左翼卫', basePos: { x: 0.87, y: 0.67 }, pressPos: { x: 0.86, y: 0.51 }, defendPos: { x: 0.86, y: 0.81 } },
      { id: 'o9', slotIndex: 9, role: 'ST', roleZh: '右前锋', basePos: { x: 0.39, y: 0.49 }, pressPos: { x: 0.39, y: 0.28 }, defendPos: { x: 0.40, y: 0.57 } },
      { id: 'o10', slotIndex: 10, role: 'ST', roleZh: '左前锋', basePos: { x: 0.61, y: 0.49 }, pressPos: { x: 0.61, y: 0.28 }, defendPos: { x: 0.60, y: 0.57 } },
    ],
  },

  '5-3-2': {
    id: '5-3-2',
    label: '5-3-2',
    styleTag: '铁桶大巴',
    summary: '保级弱旅客场摆大巴经典阵，五后卫+三中场封死禁区肋部，只等失误打双锋反击。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.95 }, pressPos: { x: 0.50, y: 0.94 }, defendPos: { x: 0.50, y: 0.955 } },
      { id: 'o1', slotIndex: 1, role: 'RWB', roleZh: '右边卫', basePos: { x: 0.14, y: 0.80 }, pressPos: { x: 0.15, y: 0.74 }, defendPos: { x: 0.15, y: 0.85 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '右中卫', basePos: { x: 0.32, y: 0.84 }, pressPos: { x: 0.32, y: 0.79 }, defendPos: { x: 0.32, y: 0.88 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '中卫', basePos: { x: 0.50, y: 0.86 }, pressPos: { x: 0.50, y: 0.81 }, defendPos: { x: 0.50, y: 0.895 } },
      { id: 'o4', slotIndex: 4, role: 'CB', roleZh: '左中卫', basePos: { x: 0.68, y: 0.84 }, pressPos: { x: 0.68, y: 0.79 }, defendPos: { x: 0.68, y: 0.88 } },
      { id: 'o5', slotIndex: 5, role: 'LWB', roleZh: '左边卫', basePos: { x: 0.86, y: 0.80 }, pressPos: { x: 0.85, y: 0.74 }, defendPos: { x: 0.85, y: 0.85 } },
      { id: 'o6', slotIndex: 6, role: 'CM', roleZh: '右中场', basePos: { x: 0.33, y: 0.71 }, pressPos: { x: 0.34, y: 0.62 }, defendPos: { x: 0.34, y: 0.76 } },
      { id: 'o7', slotIndex: 7, role: 'DM', roleZh: '后腰', basePos: { x: 0.50, y: 0.73 }, pressPos: { x: 0.50, y: 0.65 }, defendPos: { x: 0.50, y: 0.78 } },
      { id: 'o8', slotIndex: 8, role: 'CM', roleZh: '左中场', basePos: { x: 0.67, y: 0.71 }, pressPos: { x: 0.66, y: 0.62 }, defendPos: { x: 0.66, y: 0.76 } },
      { id: 'o9', slotIndex: 9, role: 'ST', roleZh: '右前锋', basePos: { x: 0.40, y: 0.55 }, pressPos: { x: 0.40, y: 0.45 }, defendPos: { x: 0.41, y: 0.62 } },
      { id: 'o10', slotIndex: 10, role: 'ST', roleZh: '左前锋', basePos: { x: 0.60, y: 0.55 }, pressPos: { x: 0.60, y: 0.45 }, defendPos: { x: 0.59, y: 0.62 } },
    ],
  },
};

export const OPPONENT_LIST: OpponentFormation[] = [
  OPPONENT_FORMATIONS['4-2-3-1'],
  OPPONENT_FORMATIONS['4-3-3'],
  OPPONENT_FORMATIONS['4-4-2'],
  OPPONENT_FORMATIONS['3-5-2'],
  OPPONENT_FORMATIONS['5-3-2'],
];

export const MATCHUP_GUIDES: Record<OpponentFormationId, MatchupAdvice> = {
  '4-2-3-1': {
    recommendedPresetId: 'pne-possession',
    headline: '3-2-4-1 天生克制 4-2-3-1：双10号钉死双后腰，边中卫自由推进',
    midfieldBattle: '魔方 4 vs 3 占优',
    buildupBattle: '后场 3+2 破 2人逼抢',
    flankRisk: '中',
    counterThreat: '中',
    keyPoints: [
      {
        tag: '进攻破局',
        title: '后场 3v1/3v2 必出自由人',
        detail: '对方前腰盯你双后腰之一时，左右边中卫（WCB）必然有一侧完全无人盯防，直接持球推进过中线逼对方边锋回撤。',
      },
      {
        tag: '进攻破局',
        title: '双 10 号（AP+AM）锁死对方双后腰',
        detail: '两个 10 号卡在对方双后腰与中卫的盲区接球，只要对方后腰敢前顶，立刻直塞打穿防线；不顶就让 AP 轻松转身直塞 AF。',
      },
      {
        tag: '防守要点',
        title: '防对方前腰（10号）在肋部接球',
        detail: '打强队 4-2-3-1 时务必留一名 SDM 屏障后腰锁死弧顶，无球边锋改 TW 协防防止对方边卫套边形成 2v1。',
      },
    ],
    prestonTip: '英冠超过一半球队主打 4-2-3-1，普雷斯顿这套主战术可以直接吃分；若对手左边锋速度 15+，立刻把右边中卫 OOP 改为 CWCB（保护边中卫）。',
    quickApplyLabel: '一键应用克制 4-2-3-1 微调',
    quickAdjustments: {
      mentality: 5,
      roleOverrides: {
        3: { ipRole: 'WCB', oopRole: 'CWCB' },
        4: { ipRole: 'DLP', oopRole: 'SDM' },
        7: { ipRole: 'AP', oopRole: 'PM' },
      },
      instructionPatch: {
        inPossession: { focusThroughMiddle: true, width: 4, passingDirectness: 2 },
        outOfPossession: { trapOutside: true },
      },
    },
  },

  '4-3-3': {
    recommendedPresetId: 'pne-pragmatic',
    headline: '魔方中场 4v3 碾压单后腰，但警惕对方三叉戟直击三中卫身后',
    midfieldBattle: '魔方 4 vs 3 碾压',
    buildupBattle: '3+1门将 破三叉戟逼抢',
    flankRisk: '高',
    counterThreat: '高',
    keyPoints: [
      {
        tag: '进攻破局',
        title: '双 10 号夹击对方唯一单后腰',
        detail: '4-3-3 最大的命门是单后腰孤立无援！让 AP 与 AM 站在单后腰两侧肋部，无论单后腰顾哪边，另一侧必出空位直塞通道。',
      },
      {
        tag: '防守要点',
        title: '三叉戟反击极快，无球落 5-4-1 最稳',
        detail: '对方三名前锋天然一对一盯死你三中卫！打强队 4-3-3 时不要迷恋 4-4-2 高压，无球让双边翼回撤成 5-4-1 + 双 CWCB 保护边路身后。',
      },
      {
        tag: '角色微调',
        title: '启用清道夫门将（SK）破前场 3v3 逼抢',
        detail: '当对方三前锋压死你三中卫时，必须靠门将 SK 充当第 4 出球点，或让 DLP 回撤接应吸引 8 号位上抢后直塞跳过中场。',
      },
    ],
    prestonTip: '打利物浦/曼城/英冠降班马这类 4-3-3 强队，务必把「丢球反抢」改为「重整阵型 + 平衡心态」，用 5-4-1 吃下反击再靠魔方中场反打！',
    quickApplyLabel: '一键切换抗 4-3-3 务实配置',
    quickAdjustments: {
      oopFormationOverride: 'pne-pragmatic',
      mentality: 4,
      roleOverrides: {
        1: { oopRole: 'CWCB' },
        3: { oopRole: 'CWCB' },
        5: { ipRole: 'A', oopRole: 'SDM' },
      },
      instructionPatch: {
        inPossession: { focusThroughMiddle: true, playOutOfDefence: true },
        transition: { onLoss: 'regroup', onWin: 'counter' },
        outOfPossession: { defensiveLine: 2, trapOutside: true },
      },
    },
  },

  '4-4-2': {
    recommendedPresetId: 'pne-possession',
    headline: '3+2 后场稳吃双前锋，双 10 号在中场肋部形成 4v2 降维打击',
    midfieldBattle: '中路 4 vs 2 绝对统治',
    buildupBattle: '3中卫 稳控双前锋',
    flankRisk: '低',
    counterThreat: '中',
    keyPoints: [
      {
        tag: '进攻破局',
        title: '中路 4v2 彻底打穿平行双中场',
        detail: '4-4-2 中路只有两名中前卫，面对你 DLP+DM+AP+AM 的 4 人魔方完全顾此失彼，开启「重点中路/肋部渗透 + 短传」即可把对手传晕。',
      },
      {
        tag: '进攻破局',
        title: '边锋拉满宽度牵制对方边前卫',
        detail: '拉边边锋（W）把对方边前卫钉在边线，防止其内收保护中路，让 AP 在肋部获得大把正面持球时间。',
      },
      {
        tag: '防守要点',
        title: '防双前锋争顶与斜传打边中卫结合部',
        detail: '中路拖后中卫（CCB）专盯高点第二落点，双边中卫保持紧凑间距防止被一脚长传二打二。',
      },
    ],
    prestonTip: '英冠中下游老派球队爱用 4-4-2 拼身体，不要跟他们拼长传高球，坚持极短/短传 + 低平球传中，地面传控能把他们拖到 65 分钟体能崩盘。',
    quickApplyLabel: '一键应用打爆 4-4-2 配置',
    quickAdjustments: {
      oopFormationOverride: 'pne-possession',
      mentality: 5,
      roleOverrides: {
        2: { ipRole: 'BPD', oopRole: 'CCB' },
        7: { ipRole: 'AP' },
        8: { ipRole: 'AM' },
      },
      instructionPatch: {
        inPossession: { passingDirectness: 2, width: 4, focusThroughMiddle: true, lowCrosses: true },
      },
    },
  },

  '3-5-2': {
    recommendedPresetId: 'pne-possession',
    headline: '抓对手双翼卫身后巨大空当！双边锋 + 肋部转移拆解三中场',
    midfieldBattle: '中路 4 vs 3 小优',
    buildupBattle: '3中卫 稳对双前锋',
    flankRisk: '中',
    counterThreat: '中',
    keyPoints: [
      {
        tag: '进攻破局',
        title: '大范围转移打弱侧翼卫身后',
        detail: '3-5-2 中路人数很厚，但边路只有单翼卫！让一侧 AP+W 吸引对手翼卫上抢后，由 DLP 一脚斜长传找另一侧拉边边锋（W）形成 1v1 爆点。',
      },
      {
        tag: '进攻破局',
        title: '中锋（AF）牵制中路，影锋（SS）插肋',
        detail: '用双 10 号不断拉扯对手三中场左右横移，一旦对手边中卫被迫出来协防边锋，立刻塞给肋部插上的 SS/AF。',
      },
      {
        tag: '防守要点',
        title: '无球压制对手双翼卫接球点',
        detail: '对方 3-5-2 的进攻生命线是双翼卫，无球时边锋（TW）主动跟死翼卫，中路 SDM 看死双前锋回撤接球。',
      },
    ],
    prestonTip: '打 3-5-2 时把「进攻宽度」拉到偏宽/极宽，取消「只打中路」，多利用 DLP 的大范围转移调动对手三中卫。',
    quickApplyLabel: '一键应用破 3-5-2 边路转移配置',
    quickAdjustments: {
      mentality: 5,
      roleOverrides: {
        6: { ipRole: 'W', oopRole: 'TW' },
        8: { ipRole: 'SS' },
        9: { ipRole: 'W', oopRole: 'TW' },
      },
      instructionPatch: {
        inPossession: { width: 5, focusThroughMiddle: false, passingDirectness: 3 },
      },
    },
  },

  '5-3-2': {
    recommendedPresetId: 'pne-breaker',
    headline: '破铁桶核心：边中卫套上（OCB）+ VOL 后插上，五点冲击禁区！',
    midfieldBattle: '全面压制对手半场',
    buildupBattle: '边中卫直接压过半场',
    flankRisk: '低',
    counterThreat: '中',
    keyPoints: [
      {
        tag: '进攻破局',
        title: '启用套上边中卫（OCB）制造边路 2v1',
        detail: '对手五后卫把禁区塞满时，后场留 3 中卫太浪费！把左右边中卫升级为 OCB 压到前场和边锋打套边配合，强行扯开五后卫间距。',
      },
      {
        tag: '进攻破局',
        title: '后腰改 VOL 前插 + 极宽拉扯 + 快节奏转移',
        detail: '双后腰留 DLP 调度，另一名改成 VOL 后插上与 AP/SS/IF/AF 构成 5 人抢点线，配合低平球倒三角击穿铁桶。',
      },
      {
        tag: '防守要点',
        title: '就地反抢掐死对手双锋长传反击',
        detail: '丢球 5 秒内极限反抢（Counter-Press），绝对不能让对手中场抬头送出找双前锋的长传！',
      },
    ],
    prestonTip: '普雷斯顿主场打保级弱队摆 5-3-2 死守，切到「破大巴攻坚版」+ 鼓励自由发挥（Be More Expressive），别给对手喘息机会！',
    quickApplyLabel: '一键切换破 5-3-2 铁桶攻坚版',
    quickAdjustments: {
      oopFormationOverride: 'pne-breaker',
      mentality: 6,
      instructionPatch: {
        inPossession: { width: 5, tempo: 4, overlapWings: true, workBallIntoBox: true, beMoreExpressive: true },
        transition: { onLoss: 'counter-press' },
        outOfPossession: { defensiveLine: 4, triggerPress: 4 },
      },
    },
  },
};
