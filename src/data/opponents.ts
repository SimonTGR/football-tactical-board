import type { MatchupAdvice, OpponentFormation, OpponentFormationId } from '../types/fm26';

/**
 * Opponent positions use the SAME normalized coordinate system as home:
 * x: 0 (left touchline) -> 1 (right touchline)
 * y: 0 (home goal bottom) -> 1 (away goal top)
 */
export const OPPONENT_FORMATIONS: Record<OpponentFormationId, OpponentFormation> = {
  '4-2-3-1': {
    id: '4-2-3-1',
    label: '4-2-3-1',
    styleTag: '英冠最常见',
    summary: '双后腰+前腰标准平衡阵型，擅长中前场 4 人联动压迫与边锋内切。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.91 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'FB', roleZh: '右边卫', basePos: { x: 0.16, y: 0.80 }, pressPos: { x: 0.16, y: 0.64 }, defendPos: { x: 0.18, y: 0.84 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.38, y: 0.83 }, pressPos: { x: 0.39, y: 0.68 }, defendPos: { x: 0.40, y: 0.86 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '中卫', basePos: { x: 0.62, y: 0.83 }, pressPos: { x: 0.61, y: 0.68 }, defendPos: { x: 0.60, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'FB', roleZh: '左边卫', basePos: { x: 0.84, y: 0.80 }, pressPos: { x: 0.84, y: 0.64 }, defendPos: { x: 0.82, y: 0.84 } },
      { id: 'o5', slotIndex: 5, role: 'DM', roleZh: '后腰', basePos: { x: 0.38, y: 0.69 }, pressPos: { x: 0.38, y: 0.48 }, defendPos: { x: 0.41, y: 0.74 } },
      { id: 'o6', slotIndex: 6, role: 'DM', roleZh: '后腰', basePos: { x: 0.62, y: 0.69 }, pressPos: { x: 0.62, y: 0.48 }, defendPos: { x: 0.59, y: 0.74 } },
      { id: 'o7', slotIndex: 7, role: 'W', roleZh: '右边锋', basePos: { x: 0.18, y: 0.57 }, pressPos: { x: 0.24, y: 0.33 }, defendPos: { x: 0.20, y: 0.68 } },
      { id: 'o8', slotIndex: 8, role: 'AM', roleZh: '前腰', basePos: { x: 0.50, y: 0.58 }, pressPos: { x: 0.48, y: 0.36 }, defendPos: { x: 0.50, y: 0.65 } },
      { id: 'o9', slotIndex: 9, role: 'IW', roleZh: '左边锋', basePos: { x: 0.82, y: 0.57 }, pressPos: { x: 0.76, y: 0.33 }, defendPos: { x: 0.80, y: 0.68 } },
      { id: 'o10', slotIndex: 10, role: 'CFD', roleZh: '中锋', basePos: { x: 0.50, y: 0.48 }, pressPos: { x: 0.52, y: 0.25 }, defendPos: { x: 0.50, y: 0.55 } },
    ],
  },

  '4-3-3': {
    id: '4-3-3',
    label: '4-3-3',
    styleTag: '强队控压',
    summary: '单后腰+双中前卫+高速三叉戟，前场三人盯防三中卫出球，边路反击极快。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.90 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'FB', roleZh: '右边卫', basePos: { x: 0.16, y: 0.80 }, pressPos: { x: 0.17, y: 0.61 }, defendPos: { x: 0.18, y: 0.84 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.38, y: 0.83 }, pressPos: { x: 0.39, y: 0.65 }, defendPos: { x: 0.40, y: 0.86 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '中卫', basePos: { x: 0.62, y: 0.83 }, pressPos: { x: 0.61, y: 0.65 }, defendPos: { x: 0.60, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'FB', roleZh: '左边卫', basePos: { x: 0.84, y: 0.80 }, pressPos: { x: 0.83, y: 0.61 }, defendPos: { x: 0.82, y: 0.84 } },
      { id: 'o5', slotIndex: 5, role: 'DM', roleZh: '单后腰', basePos: { x: 0.50, y: 0.70 }, pressPos: { x: 0.50, y: 0.52 }, defendPos: { x: 0.50, y: 0.76 } },
      { id: 'o6', slotIndex: 6, role: 'CM', roleZh: '右中场', basePos: { x: 0.32, y: 0.61 }, pressPos: { x: 0.36, y: 0.41 }, defendPos: { x: 0.35, y: 0.70 } },
      { id: 'o7', slotIndex: 7, role: 'CM', roleZh: '左中场', basePos: { x: 0.68, y: 0.61 }, pressPos: { x: 0.64, y: 0.41 }, defendPos: { x: 0.65, y: 0.70 } },
      { id: 'o8', slotIndex: 8, role: 'IF', roleZh: '右边锋', basePos: { x: 0.19, y: 0.51 }, pressPos: { x: 0.24, y: 0.26 }, defendPos: { x: 0.22, y: 0.64 } },
      { id: 'o9', slotIndex: 9, role: 'IF', roleZh: '左边锋', basePos: { x: 0.81, y: 0.51 }, pressPos: { x: 0.76, y: 0.26 }, defendPos: { x: 0.78, y: 0.64 } },
      { id: 'o10', slotIndex: 10, role: 'CFD', roleZh: '中锋', basePos: { x: 0.50, y: 0.47 }, pressPos: { x: 0.50, y: 0.23 }, defendPos: { x: 0.50, y: 0.54 } },
    ],
  },

  '4-4-2': {
    id: '4-4-2',
    label: '4-4-2',
    styleTag: '经典双锋',
    summary: '两道平行 4 人防线+双前锋直接压制后腰出球，边路起球与双锋冲击力强。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.91 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'FB', roleZh: '右边卫', basePos: { x: 0.16, y: 0.81 }, pressPos: { x: 0.17, y: 0.66 }, defendPos: { x: 0.18, y: 0.84 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.38, y: 0.83 }, pressPos: { x: 0.39, y: 0.69 }, defendPos: { x: 0.40, y: 0.86 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '中卫', basePos: { x: 0.62, y: 0.83 }, pressPos: { x: 0.61, y: 0.69 }, defendPos: { x: 0.60, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'FB', roleZh: '左边卫', basePos: { x: 0.84, y: 0.81 }, pressPos: { x: 0.83, y: 0.66 }, defendPos: { x: 0.82, y: 0.84 } },
      { id: 'o5', slotIndex: 5, role: 'WM', roleZh: '右前卫', basePos: { x: 0.16, y: 0.65 }, pressPos: { x: 0.19, y: 0.47 }, defendPos: { x: 0.19, y: 0.72 } },
      { id: 'o6', slotIndex: 6, role: 'CM', roleZh: '中前卫', basePos: { x: 0.39, y: 0.66 }, pressPos: { x: 0.39, y: 0.49 }, defendPos: { x: 0.41, y: 0.73 } },
      { id: 'o7', slotIndex: 7, role: 'CM', roleZh: '中前卫', basePos: { x: 0.61, y: 0.66 }, pressPos: { x: 0.61, y: 0.49 }, defendPos: { x: 0.59, y: 0.73 } },
      { id: 'o8', slotIndex: 8, role: 'WM', roleZh: '左前卫', basePos: { x: 0.84, y: 0.65 }, pressPos: { x: 0.81, y: 0.47 }, defendPos: { x: 0.81, y: 0.72 } },
      { id: 'o9', slotIndex: 9, role: 'CFD', roleZh: '右前锋', basePos: { x: 0.38, y: 0.49 }, pressPos: { x: 0.38, y: 0.30 }, defendPos: { x: 0.41, y: 0.57 } },
      { id: 'o10', slotIndex: 10, role: 'TF', roleZh: '左前锋', basePos: { x: 0.62, y: 0.49 }, pressPos: { x: 0.62, y: 0.30 }, defendPos: { x: 0.59, y: 0.57 } },
    ],
  },

  '3-5-2': {
    id: '3-5-2',
    label: '3-5-2',
    styleTag: '中场绞杀',
    summary: '三中卫+双翼卫+三中场+双前锋，中路密度极高，专门对抗中路短传渗透。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.91 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'WCB', roleZh: '右中卫', basePos: { x: 0.27, y: 0.83 }, pressPos: { x: 0.27, y: 0.68 }, defendPos: { x: 0.30, y: 0.86 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.50, y: 0.85 }, pressPos: { x: 0.50, y: 0.70 }, defendPos: { x: 0.50, y: 0.88 } },
      { id: 'o3', slotIndex: 3, role: 'WCB', roleZh: '左中卫', basePos: { x: 0.73, y: 0.83 }, pressPos: { x: 0.73, y: 0.68 }, defendPos: { x: 0.70, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'WB', roleZh: '右翼卫', basePos: { x: 0.13, y: 0.67 }, pressPos: { x: 0.14, y: 0.51 }, defendPos: { x: 0.14, y: 0.81 } },
      { id: 'o5', slotIndex: 5, role: 'DM', roleZh: '后腰', basePos: { x: 0.50, y: 0.71 }, pressPos: { x: 0.50, y: 0.55 }, defendPos: { x: 0.50, y: 0.76 } },
      { id: 'o6', slotIndex: 6, role: 'CM', roleZh: '右中场', basePos: { x: 0.34, y: 0.61 }, pressPos: { x: 0.35, y: 0.43 }, defendPos: { x: 0.35, y: 0.70 } },
      { id: 'o7', slotIndex: 7, role: 'CM', roleZh: '左中场', basePos: { x: 0.66, y: 0.61 }, pressPos: { x: 0.65, y: 0.43 }, defendPos: { x: 0.65, y: 0.70 } },
      { id: 'o8', slotIndex: 8, role: 'WB', roleZh: '左翼卫', basePos: { x: 0.87, y: 0.67 }, pressPos: { x: 0.86, y: 0.51 }, defendPos: { x: 0.86, y: 0.81 } },
      { id: 'o9', slotIndex: 9, role: 'CFD', roleZh: '右前锋', basePos: { x: 0.39, y: 0.49 }, pressPos: { x: 0.39, y: 0.28 }, defendPos: { x: 0.40, y: 0.57 } },
      { id: 'o10', slotIndex: 10, role: 'CHF', roleZh: '左前锋', basePos: { x: 0.61, y: 0.49 }, pressPos: { x: 0.61, y: 0.28 }, defendPos: { x: 0.60, y: 0.57 } },
    ],
  },

  '5-3-2': {
    id: '5-3-2',
    label: '5-3-2',
    styleTag: '铁桶大巴',
    summary: '保级弱旅客场摆大巴经典阵，五后卫+三中场封死禁区肋部，专等失误打双锋反击。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'LGK', roleZh: '门将', basePos: { x: 0.50, y: 0.95 }, pressPos: { x: 0.50, y: 0.94 }, defendPos: { x: 0.50, y: 0.955 } },
      { id: 'o1', slotIndex: 1, role: 'HFB', roleZh: '右边卫', basePos: { x: 0.14, y: 0.80 }, pressPos: { x: 0.15, y: 0.74 }, defendPos: { x: 0.15, y: 0.85 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '右中卫', basePos: { x: 0.32, y: 0.84 }, pressPos: { x: 0.32, y: 0.79 }, defendPos: { x: 0.32, y: 0.88 } },
      { id: 'o3', slotIndex: 3, role: 'CCB', roleZh: '中卫', basePos: { x: 0.50, y: 0.86 }, pressPos: { x: 0.50, y: 0.81 }, defendPos: { x: 0.50, y: 0.895 } },
      { id: 'o4', slotIndex: 4, role: 'CB', roleZh: '左中卫', basePos: { x: 0.68, y: 0.84 }, pressPos: { x: 0.68, y: 0.79 }, defendPos: { x: 0.68, y: 0.88 } },
      { id: 'o5', slotIndex: 5, role: 'HFB', roleZh: '左边卫', basePos: { x: 0.86, y: 0.80 }, pressPos: { x: 0.85, y: 0.74 }, defendPos: { x: 0.85, y: 0.85 } },
      { id: 'o6', slotIndex: 6, role: 'CM', roleZh: '右中场', basePos: { x: 0.33, y: 0.71 }, pressPos: { x: 0.34, y: 0.62 }, defendPos: { x: 0.34, y: 0.76 } },
      { id: 'o7', slotIndex: 7, role: 'SDM', roleZh: '后腰', basePos: { x: 0.50, y: 0.73 }, pressPos: { x: 0.50, y: 0.65 }, defendPos: { x: 0.50, y: 0.78 } },
      { id: 'o8', slotIndex: 8, role: 'CM', roleZh: '左中场', basePos: { x: 0.67, y: 0.71 }, pressPos: { x: 0.66, y: 0.62 }, defendPos: { x: 0.66, y: 0.76 } },
      { id: 'o9', slotIndex: 9, role: 'COCF', roleZh: '右前锋', basePos: { x: 0.40, y: 0.55 }, pressPos: { x: 0.40, y: 0.45 }, defendPos: { x: 0.41, y: 0.62 } },
      { id: 'o10', slotIndex: 10, role: 'SOCF', roleZh: '左前锋', basePos: { x: 0.60, y: 0.55 }, pressPos: { x: 0.60, y: 0.45 }, defendPos: { x: 0.59, y: 0.62 } },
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
    headline: '3-4-2-1 天生克制 4-2-3-1：双 10 号锁死双后腰，双翼卫从后腰线狂压边路',
    midfieldBattle: '魔方 4 vs 3 占优',
    buildupBattle: '3+2 破 2人逼抢',
    flankRisk: '中',
    counterThreat: '中',
    keyPoints: [
      {
        tag: '进攻破局',
        title: '后场 3 中卫 + BGK 必出自由出球人',
        detail: '对方前腰盯我方 DLP 时，BCB 与 WCB 必然有一侧无人盯防，直接持球推进过中线逼对方边锋回防，顺势直传左翼卫 AWB 或肋部 AP。',
      },
      {
        tag: '进攻破局',
        title: 'DLF 回撤吸中卫 + SS/AP 肋部绝杀',
        detail: '双 10 号（SS + AP）钉在对方双后腰与中卫夹缝，DLF 背身接球一吸出中卫，AP 立刻直塞让 SS 斜插禁区单刀破门。',
      },
      {
        tag: '防守要点',
        title: 'OOP 5-2-3 锁死对手 10 号位',
        detail: '无球落位 5 后卫后，SDM 死守禁区弧顶锁死对方前腰转身，左路 HFB + TW 形成边路双保险防对手边卫套上。',
      },
    ],
    prestonTip: '英冠超半数球队主打 4-2-3-1，普雷斯顿这套「美丽传控翼卫版」可以直接压着打；若对手左边锋速度极快，将右中卫无球角色切为 CWCB（补位型边中卫）。',
    quickApplyLabel: '一键应用克制 4-2-3-1 微调',
    quickAdjustments: {
      oopFormationOverride: 'pne-possession',
      mentality: 5,
      roleOverrides: {
        3: { ipRole: 'WCB', oopRole: 'CWCB' },
        4: { ipRole: 'DLP', oopRole: 'SDM' },
        8: { ipRole: 'AP', oopRole: 'W' },
      },
      instructionPatch: {
        inPossession: {
          progressThrough: 'middle',
          attackingWidth: 4,
          passingDirectness: 2,
          supportingRuns: 'underlap-both',
        },
        outOfPossession: { pressingTrap: 'outside' },
      },
    },
  },

  '4-3-3': {
    recommendedPresetId: 'pne-pragmatic',
    headline: '双 10 号夹击对方单后腰，无球 5-2-2-1 稳吃高速三叉戟反击',
    midfieldBattle: '魔方 4 vs 3 碾压',
    buildupBattle: 'BGK + 3中卫破三叉戟',
    flankRisk: '高',
    counterThreat: '高',
    keyPoints: [
      {
        tag: '进攻破局',
        title: '双 10 号（AP + CHM）左右夹击唯一单后腰',
        detail: '4-3-3 最大命门是单后腰孤立无援！AP 与 CHM 占据单后腰两侧肋部盲区，无论对方后腰顾哪侧，另一侧立刻出现正面接球直塞 CHF 的通道。',
      },
      {
        tag: '防守要点',
        title: '双 CWCB + 双 HWB + WCDM 锁死边锋爆点',
        detail: '强队 4-3-3 三叉戟一对一盯防三中卫！无球切 5-2-2-1 落位，由双 HWB 固守边线 + 双 CWCB 兜底 + WCDM 补防两翼，绝不留身后单挑。',
      },
      {
        tag: '角色微调',
        title: '右后腰降回 DM 留守，防线行为改“收缩更多”',
        detail: '面对高速反击三叉戟时，取消 BBM 前插改为 DLP + DM 双留守，后防线行为设“收缩更多 (Drop Off More)”，先立不败再反击。',
      },
    ],
    prestonTip: '打英冠降班马或杯赛英超 4-3-3 强队，务必将防守转换切「重整阵型」+ 心态「攻守平衡」，用 5-2-2-1 吃下第一波冲击再用双 10 号反打！',
    quickApplyLabel: '一键切换抗 4-3-3 务实配置',
    quickAdjustments: {
      oopFormationOverride: 'pne-pragmatic',
      mentality: 4,
      roleOverrides: {
        1: { oopRole: 'CWCB' },
        3: { oopRole: 'CWCB' },
        4: { ipRole: 'DLP', oopRole: 'WCDM' },
        5: { ipRole: 'DM', oopRole: 'SDM' },
      },
      instructionPatch: {
        inPossession: { buildUpStrategy: 'play-through', progressThrough: 'middle' },
        outOfPossession: {
          defensiveTransition: 'regroup',
          defensiveLine: 3,
          defensiveLineBehaviour: 'drop-off',
          pressingTrap: 'outside',
        },
      },
    },
  },

  '4-4-2': {
    recommendedPresetId: 'pne-possession',
    headline: '三中卫稳吃双前锋，双 10 号 + 双后腰在中路形成 4v2 降维打击',
    midfieldBattle: '中路 4 vs 2 绝对统治',
    buildupBattle: '3中卫稳控双锋',
    flankRisk: '低',
    counterThreat: '中',
    keyPoints: [
      {
        tag: '进攻破局',
        title: '中路 4v2 彻底打穿平行双中场',
        detail: '4-4-2 中路只有两名中前卫，面对我方 DLP + BBM + SS + AP 四人魔方完全顾此失彼，保持「尽量短传 + 向前推进：中路」即可把对手传晕。',
      },
      {
        tag: '进攻破局',
        title: '双翼卫（AWB + WB）压制对方边前卫',
        detail: '两翼翼卫大胆压上把对方边前卫压回半场无法内收协防，为中路 AP 与 SS 创造超大控球空间。',
      },
      {
        tag: '防守要点',
        title: '居中 SCB 顶第一点，两翼 WCB 护二点',
        detail: '防英冠老派 4-4-2 高空双锋，中路 SCB 负责头球争顶，SDM 保护禁区前沿第二落点。',
      },
    ],
    prestonTip: '英冠中下游传统 4-4-2 喜欢拼身体与长传，绝不要和他们拼高球，坚持尽量短传 + 低平球传中，地面渗透能把对手体能拖垮！',
    quickApplyLabel: '一键应用打爆 4-4-2 配置',
    quickAdjustments: {
      oopFormationOverride: 'pne-possession',
      mentality: 5,
      instructionPatch: {
        inPossession: {
          passingDirectness: 2,
          attackingWidth: 4,
          progressThrough: 'middle',
          crossingStyle: 'low',
        },
      },
    },
  },

  '3-5-2': {
    recommendedPresetId: 'pne-possession',
    headline: '强打对手双翼卫身后！AWB 拉边转移拆解三中场绞杀',
    midfieldBattle: '中路 4 vs 3 小优',
    buildupBattle: '3中卫稳对双锋',
    flankRisk: '中',
    counterThreat: '中',
    keyPoints: [
      {
        tag: '进攻破局',
        title: '大范围转移打弱侧翼卫身后空当',
        detail: '3-5-2 中路很厚但边路只有单翼卫！先在右侧用 AP + WB 短传吸出对方翼卫，再由 DLP 一脚斜长传找左路大幅压上的 AWB 形成空旷 1v1！',
      },
      {
        tag: '进攻破局',
        title: '进攻宽度拉满 + 向前推进改为“两翼”',
        detail: '取消强打中路，把宽度推到大幅拉开、推进改两翼，强行扯散对方三中场保护间距后再给 SS 切入禁区。',
      },
      {
        tag: '防守要点',
        title: '无球压迫边卫 PFB 掐死对手翼卫接球',
        detail: '对手 3-5-2 进攻命脉是双翼卫，无球时边路积极上抢限制其起球，中路 SDM 守死双前锋回撤接应。',
      },
    ],
    prestonTip: '打 3-5-2 切忌闷头走中路撞墙，切到「大幅拉开 + 向前推进：两翼 + 传中类型：低平球」，让 AWB 和 WB 成为全场 MVP。',
    quickApplyLabel: '一键应用破 3-5-2 边路转移配置',
    quickAdjustments: {
      oopFormationOverride: 'pne-possession',
      mentality: 5,
      roleOverrides: {
        6: { ipRole: 'AWB', oopRole: 'HFB' },
        9: { ipRole: 'AWB', oopRole: 'PFB' },
      },
      instructionPatch: {
        inPossession: {
          attackingWidth: 5,
          progressThrough: 'flanks',
          passingDirectness: 3,
          crossingStyle: 'low',
        },
      },
    },
  },

  '5-3-2': {
    recommendedPresetId: 'pne-breaker',
    headline: '破铁桶杀招：双 AWB + 套边中卫 OCB + 全能组织后腰 BBP 五点冲禁区！',
    midfieldBattle: '全面半场围攻',
    buildupBattle: '中卫直接压过中线',
    flankRisk: '低',
    counterThreat: '中',
    keyPoints: [
      {
        tag: '进攻破局',
        title: '启用套边中卫（OCB）+ 双靠前翼卫（AWB）制造边路 2v1',
        detail: '对手五后卫把禁区塞满时，后场留三名纯中卫太浪费！右侧 OCB 前插与 AWB 在边路打 2v1 强行扯开五后卫间距。',
      },
      {
        tag: '进攻破局',
        title: 'BBP 后排插上 + P 抢点前锋 + 耐心做入禁区',
        detail: '双后腰留 DLP 调度、另一侧升 BBP 推进弧顶做墙直塞，锋线改抢点型前锋（P）专吃低平球传中与门前倒三角。',
      },
      {
        tag: '防守要点',
        title: '丢球立刻反抢 + 干扰门将短传掐死反击源头',
        detail: '开启「立刻反抢 + 大幅增加紧逼 + 积极前压造越位」，绝不让对手中场抬头送出找双前锋的长传！',
      },
    ],
    prestonTip: '主场踢保级弱旅摆 5-3-2 死守，直接切「破大巴攻坚版」+「更富表现 + 传脚下 + 做入禁区」，持续围攻直到撕破缺口！',
    quickApplyLabel: '一键切换破 5-3-2 铁桶攻坚版',
    quickAdjustments: {
      oopFormationOverride: 'pne-breaker',
      mentality: 6,
      instructionPatch: {
        inPossession: {
          attackingWidth: 5,
          tempo: 4,
          patience: 'work-box',
          creativeFreedom: 'expressive',
          supportingRuns: 'underlap-both',
        },
        outOfPossession: {
          defensiveTransition: 'counter-press',
          defensiveLine: 5,
          triggerPress: 5,
          preventShortGk: true,
        },
      },
    },
  },
};
