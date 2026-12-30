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
    headline: '3-4-2-1 演化 3-1-5-1 天克 4-2-3-1：BBM 前插锁死双后腰，翼卫拉爆边路',
    midfieldBattle: '推进 3-1-5-1 压制',
    buildupBattle: 'BGK+3中卫 破2人逼抢',
    flankRisk: '中',
    counterThreat: '中',
    autoChangesSummary: [
      { category: '心态', label: '积极进取', detail: '主攻控球 + 压制双后腰' },
      { category: '持球角色', label: 'DM(R) BBM + ST DLF', detail: '推进实时变 3-1-5-1，DLP 收单枢轴' },
      { category: '无球角色', label: '5-2-3（SDM+PDM）', detail: '右中卫切 CWCB 防对手左边锋反击' },
      { category: '持球指令', label: '中路推进 · 两侧肋部', detail: '尽量短传 + 穿透压迫 + 低平球传中' },
    ],
    keyPoints: [
      {
        tag: '进攻破局',
        title: 'BBM 前插演化 3-1-5-1 拆散双后腰',
        detail: '推进期右后腰 BBM 冲入右肋，DLP 自动收中路单枢轴兜底，AP 略微内收避让，与 SS + 双翼卫形成 5 人压迫线让对方 4 后卫彻底顾此失彼。',
      },
      {
        tag: '进攻破局',
        title: 'DLF 回撤吸中卫 + SS 直插点球点',
        detail: '拖后前锋 DLF 在弧顶拿球做墙强行拖出一名中卫，左肋二前锋 SS 直接越过中锋位置杀入真空抢点。',
      },
      {
        tag: '防守要点',
        title: 'OOP 5-2-3 锁死对手 10 号核心',
        detail: '丢球双翼卫原位落回五后卫，SDM 死守弧顶封堵 10 号转身，右侧 CWCB 防止对手快马边锋打身后。',
      },
    ],
    prestonTip: '英冠超半数球队主打 4-2-3-1，开启智能对位后直接采用 3-4-2-1 变 3-1-5-1 吃分，注意观察「② 变阵推进」里 DLP 的单腰补位！',
    quickApplyLabel: '立即套用克制 4-2-3-1 完整方案',
    quickAdjustments: {
      oopFormationOverride: 'pne-possession',
      mentality: 5,
      roleOverrides: {
        3: { ipRole: 'WCB', oopRole: 'CWCB' },
        4: { ipRole: 'DLP', oopRole: 'SDM' },
        5: { ipRole: 'BBM', oopRole: 'PDM' },
        7: { ipRole: 'SS', oopRole: 'TW' },
        8: { ipRole: 'AP', oopRole: 'W' },
        10: { ipRole: 'DLF', oopRole: 'CFD' },
      },
      instructionPatch: {
        inPossession: {
          progressThrough: 'middle',
          attackingWidth: 4,
          passingDirectness: 2,
          supportingRuns: 'underlap-both',
          buildUpStrategy: 'play-through',
          crossingStyle: 'low',
        },
        outOfPossession: {
          lineOfEngagement: 'high',
          defensiveLine: 4,
          defensiveTransition: 'counter-press',
          pressingTrap: 'outside',
        },
      },
    },
  },

  '4-3-3': {
    recommendedPresetId: 'pne-pragmatic',
    headline: '防高速三叉戟反击！收紧为稳健 3-2-5 双腰底座 + 双补位边中卫',
    midfieldBattle: '双10号夹击单后腰',
    buildupBattle: 'BGK 充当第4出球点',
    flankRisk: '高',
    counterThreat: '高',
    autoChangesSummary: [
      { category: '心态', label: '攻守平衡', detail: '防强队三叉戟打反击，稳扎稳打' },
      { category: '持球角色', label: 'BBM → DM · DLF → CHF', detail: '双后腰留守稳固 3-2 余防，CHF 斜插单腰身后' },
      { category: '无球阵型', label: '5-2-2-1（双 CWCB + 双 HWB）', detail: '左腰改 WCDM 补防边路，彻底锁死边锋爆点' },
      { category: '无球指令', label: '重整阵型 · 收缩更多', detail: '中位逼抢 + 标准防线 + 阻止传中' },
    ],
    keyPoints: [
      {
        tag: '进攻破局',
        title: '双 10 号（AP + CHM）左右夹击唯一单后腰',
        detail: '4-3-3 最大命门是单后腰孤立无援！AP 与 CHM 占据单后腰两侧盲区，前锋切 CHF 斜插中卫与边卫结合部吃穿透直塞。',
      },
      {
        tag: '防守要点',
        title: '取消 BBM 改为双留守（DLP + DM）保 3-2 余防',
        detail: '打 4-3-3 切忌只留单腰！一旦丢失球权对手三叉戟瞬间三打三；双后腰留守 + 无球 5-2-2-1（双 CWCB + 双 HWB + WCDM）让强队毫无反击空间。',
      },
      {
        tag: '角色微调',
        title: '后防线行为切「收缩更多」+ 重整阵型',
        detail: '放弃盲目高位造越位，让防线提前回撤保护身后，吃下第一波冲击后再用双 10 号反打。',
      },
    ],
    prestonTip: '切到 4-3-3 后已自动把右后腰从 BBM 收回 DM（余防从 3+1 变铁血 3+2），你可以切换「② 变阵推进」对比两种阵型差距！',
    quickApplyLabel: '立即套用抗 4-3-3 务实双腰方案',
    quickAdjustments: {
      oopFormationOverride: 'pne-pragmatic',
      mentality: 4,
      roleOverrides: {
        1: { ipRole: 'WCB', oopRole: 'CWCB' },
        3: { ipRole: 'WCB', oopRole: 'CWCB' },
        4: { ipRole: 'DLP', oopRole: 'WCDM' },
        5: { ipRole: 'DM', oopRole: 'SDM' },
        6: { ipRole: 'WB', oopRole: 'HWB' },
        9: { ipRole: 'WB', oopRole: 'HWB' },
        10: { ipRole: 'CHF', oopRole: 'TCF' },
      },
      instructionPatch: {
        inPossession: {
          buildUpStrategy: 'play-through',
          progressThrough: 'middle',
          passingDirectness: 3,
          attackingWidth: 3,
        },
        outOfPossession: {
          lineOfEngagement: 'mid',
          defensiveLine: 3,
          defensiveTransition: 'regroup',
          defensiveLineBehaviour: 'drop-off',
          crossEngagement: 'stop',
          pressingTrap: 'outside',
        },
      },
    },
  },

  '4-4-2': {
    recommendedPresetId: 'pne-possession',
    headline: '中路 3-1-5-1 降维打击平行双中场，地面短传彻底拖垮对手体能',
    midfieldBattle: '中路 4 vs 2 绝对碾压',
    buildupBattle: '3中卫稳控双锋逼抢',
    flankRisk: '低',
    counterThreat: '中',
    autoChangesSummary: [
      { category: '心态', label: '积极进取', detail: '掌控球权，拒绝与对手拼高空球' },
      { category: '持球角色', label: 'DM(R) → BBP · ST → DLF', detail: 'BBP 前插弧顶与 AP/SS 形成中路 4v2 压迫' },
      { category: '无球角色', label: 'SCB 顶高点 + SDM 护二点', detail: '中卫争顶第一落点，后腰扫荡二点球' },
      { category: '持球指令', label: '尽量短传 · 中路 · 低平球', detail: '发挥地面传控优势撕裂平行 4 人中场' },
    ],
    keyPoints: [
      {
        tag: '进攻破局',
        title: 'BBP 前插弧顶 → 中路 4v2 传晕平行双中场',
        detail: '4-4-2 中路只有两名中前卫！把右后腰切为全能组织核心 BBP 前压弧顶与 AP + SS 组成三角连线，DLP 居中调度，对手中场根本碰不到球。',
      },
      {
        tag: '进攻破局',
        title: '双翼卫压制对方边前卫不敢内收',
        detail: 'AWB 与 WB 拉满宽度钉住对手边前卫，只要对手边前卫内收协防中路，立刻分边下底低平球横扫门前。',
      },
      {
        tag: '防守要点',
        title: '防双前锋争顶摆渡与直传结合部',
        detail: '居中 SCB 专顶高点，SDM 紧守弧顶控制第二落点，避免被一脚长传二打二。',
      },
    ],
    prestonTip: '英冠中下游老派 4-4-2 靠拼身体吃饭，坚持「尽量短传 + 低平球传中 + 中路推进」，65 分钟后对手中场跑不动就能连续进球！',
    quickApplyLabel: '立即套用打爆 4-4-2 地面渗透方案',
    quickAdjustments: {
      oopFormationOverride: 'pne-possession',
      mentality: 5,
      roleOverrides: {
        2: { ipRole: 'CB', oopRole: 'SCB' },
        4: { ipRole: 'DLP', oopRole: 'SDM' },
        5: { ipRole: 'BBP', oopRole: 'PDM' },
        7: { ipRole: 'SS', oopRole: 'TW' },
        8: { ipRole: 'AP', oopRole: 'W' },
        10: { ipRole: 'DLF', oopRole: 'CFD' },
      },
      instructionPatch: {
        inPossession: {
          passingDirectness: 2,
          attackingWidth: 4,
          progressThrough: 'middle',
          crossingStyle: 'low',
          supportingRuns: 'underlap-both',
        },
        outOfPossession: {
          defensiveTransition: 'counter-press',
          lineOfEngagement: 'high',
          defensiveLine: 4,
        },
      },
    },
  },

  '3-5-2': {
    recommendedPresetId: 'pne-possession',
    headline: '避开拥挤三中场！双 AWB 拉爆两翼宽度，斜长传强吃对手单翼卫身后',
    midfieldBattle: '两翼 2v1 弱侧突破',
    buildupBattle: '3中卫稳对双锋',
    flankRisk: '中',
    counterThreat: '中',
    autoChangesSummary: [
      { category: '心态', label: '积极进取', detail: '用极致宽度扯散对手三中场密度' },
      { category: '持球角色', label: '双 AWB + DM 留守 + CHF', detail: '双靠前翼卫拉满边线，CHF 斜插肋部吃直塞' },
      { category: '无球角色', label: 'PFB 掐对手翼卫 + SDM 锁双锋', detail: '切断对方边翼卫起球路线' },
      { category: '持球指令', label: '大幅拉开 · 推进：两翼', detail: '直传改标准，鼓励 DLP 大范围转移打弱侧' },
    ],
    keyPoints: [
      {
        tag: '进攻破局',
        title: '双靠前边翼卫（双 AWB）+ 大范围斜长传转移',
        detail: '3-5-2 中路极厚但边路只有单翼卫！把右翼卫也升级 AWB，推进改「两翼」、宽度拉到「大幅拉开」，由 DLP 一脚斜长传找弱侧 1v1 爆点。',
      },
      {
        tag: '进攻破局',
        title: '右腰降 DM 留守兜底，CHF 斜插边中卫身后',
        detail: '对手双前锋随时反击，右腰留守 DM 组成 3-2 底座防打穿，锋线 CHF 斜插牵制对方边中卫。',
      },
      {
        tag: '防守要点',
        title: '无球积极压迫对手边翼卫接球点',
        detail: '对手 3-5-2 进攻生命线在双翼卫，无球右路 PFB 前顶封锁起球，中路 SDM 锁死双前锋回撤。',
      },
    ],
    prestonTip: '打 3-5-2 切忌闷头走中路撞墙！切到 3-5-2 后已自动升级双 AWB + 大幅拉开 + 两翼推进，去「② 变阵推进」看 DLP 的弱侧斜长传转移！',
    quickApplyLabel: '立即套用破 3-5-2 两翼转移方案',
    quickAdjustments: {
      oopFormationOverride: 'pne-possession',
      mentality: 5,
      roleOverrides: {
        5: { ipRole: 'DM', oopRole: 'PDM' },
        6: { ipRole: 'AWB', oopRole: 'HFB' },
        9: { ipRole: 'AWB', oopRole: 'PFB' },
        10: { ipRole: 'CHF', oopRole: 'CFD' },
      },
      instructionPatch: {
        inPossession: {
          attackingWidth: 5,
          progressThrough: 'flanks',
          passingDirectness: 3,
          crossingStyle: 'low',
          supportingRuns: 'overlap-both',
        },
        outOfPossession: {
          pressingTrap: 'outside',
          crossEngagement: 'stop',
        },
      },
    },
  },

  '5-3-2': {
    recommendedPresetId: 'pne-breaker',
    headline: '破铁桶杀招：OCB 套边 + 双 AWB + BBP 演化 2-2-5-1 六人围攻禁区！',
    midfieldBattle: '半场 6 人压迫围攻',
    buildupBattle: '中卫压过中线接管',
    flankRisk: '低',
    counterThreat: '中',
    autoChangesSummary: [
      { category: '心态', label: '进攻', detail: '全力投入兵力撬开保级队铁桶阵' },
      { category: '持球角色', label: 'D(CR) OCB + BBP + 双 AWB + P', detail: '动态演化 2-1-6-1 / 2-2-5-1，抢点前锋 P 专吃倒三角' },
      { category: '持球指令', label: '极短传 · 传脚下 · 做入禁区', detail: '大幅拉开 + 更富表现 + 鼓励盘带破密集防守' },
      { category: '无球指令', label: '大幅压上 · 干扰门将短传', detail: '丢球 5 秒立刻反抢把对手按死在本方禁区' },
    ],
    keyPoints: [
      {
        tag: '进攻破局',
        title: '套边中卫 OCB 前插演化 2-2-5-1 撕裂五后卫',
        detail: '对手五后卫把禁区塞满时，后场留三中卫纯属浪费！右侧 OCB 直接压入进攻三区与 AWB 形成边路 2v1，强行拉散五后卫站位。',
      },
      {
        tag: '进攻破局',
        title: 'BBP 弧顶组织 + P 抢点前锋 + 传脚下做入禁区',
        detail: '铁桶阵没有身后空间，接球必须切「传脚下」、耐心切「做入禁区」，前锋用 P 抢点型前锋专等门前低平球倒三角。',
      },
      {
        tag: '防守要点',
        title: '极限反抢 + 干扰门将短传掐死双锋长传反击',
        detail: '防线大幅压上 + 积极前压造越位，丢球立刻围抢绝不给对手抬头送长传的机会！',
      },
    ],
    prestonTip: '切到 5-3-2 已自动切至「破大巴攻坚版」，点击「② 变阵推进」和「③ 三区破阵地」亲眼看 OCB 如何压过中线把阵型变成 2-2-5-1！',
    quickApplyLabel: '立即套用破 5-3-2 铁桶狂攻方案',
    quickAdjustments: {
      oopFormationOverride: 'pne-breaker',
      mentality: 6,
      roleOverrides: {
        3: { ipRole: 'OCB', oopRole: 'SWCB' },
        5: { ipRole: 'BBP', oopRole: 'PDM' },
        6: { ipRole: 'AWB', oopRole: 'PWB' },
        9: { ipRole: 'AWB', oopRole: 'PWB' },
        10: { ipRole: 'P', oopRole: 'TCF' },
      },
      instructionPatch: {
        inPossession: {
          passingDirectness: 1,
          attackingWidth: 5,
          tempo: 4,
          passReception: 'feet',
          patience: 'work-box',
          creativeFreedom: 'expressive',
          dribbling: 'encourage',
          supportingRuns: 'underlap-both',
        },
        outOfPossession: {
          defensiveTransition: 'counter-press',
          defensiveLine: 5,
          triggerPress: 5,
          preventShortGk: true,
          defensiveLineBehaviour: 'step-up',
        },
      },
    },
  },
};
