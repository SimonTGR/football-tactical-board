import type { MatchupAdvice, OpponentFormation, OpponentFormationId } from '../types/fm26';

/**
 * 10 Mainstream FM26 Opponent Formations & Complete Matchup Counter-Matrix.
 * Normalized pitch coordinates (same as home):
 *   x: 0 (left touchline) -> 1 (right touchline)
 *   y: 0 (home goal bottom) -> 1 (away goal top)
 *
 * CRITICAL COLLISION RULE:
 * Every opponent presser stays >= y=0.31 in pressPos so they engage in front of
 * Preston's back three (y≈0.20–0.24) instead of stacking on top of our centre-backs.
 */
export const OPPONENT_FORMATIONS: Record<OpponentFormationId, OpponentFormation> = {
  '4-2-3-1': {
    id: '4-2-3-1',
    label: '4-2-3-1',
    styleTag: '英冠最常见',
    summary: '双后腰 + 前腰标准平衡阵型，擅长中前场 4 人联动压迫与边锋内切。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.91 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'FB', roleZh: '右边卫', basePos: { x: 0.16, y: 0.80 }, pressPos: { x: 0.16, y: 0.65 }, defendPos: { x: 0.18, y: 0.84 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.38, y: 0.83 }, pressPos: { x: 0.39, y: 0.69 }, defendPos: { x: 0.40, y: 0.86 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '中卫', basePos: { x: 0.62, y: 0.83 }, pressPos: { x: 0.61, y: 0.69 }, defendPos: { x: 0.60, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'FB', roleZh: '左边卫', basePos: { x: 0.84, y: 0.80 }, pressPos: { x: 0.84, y: 0.65 }, defendPos: { x: 0.82, y: 0.84 } },
      { id: 'o5', slotIndex: 5, role: 'DM', roleZh: '后腰', basePos: { x: 0.38, y: 0.69 }, pressPos: { x: 0.38, y: 0.50 }, defendPos: { x: 0.41, y: 0.74 } },
      { id: 'o6', slotIndex: 6, role: 'DM', roleZh: '后腰', basePos: { x: 0.62, y: 0.69 }, pressPos: { x: 0.62, y: 0.50 }, defendPos: { x: 0.59, y: 0.74 } },
      { id: 'o7', slotIndex: 7, role: 'W', roleZh: '右边锋', basePos: { x: 0.18, y: 0.57 }, pressPos: { x: 0.22, y: 0.38 }, defendPos: { x: 0.20, y: 0.68 } },
      { id: 'o8', slotIndex: 8, role: 'AM', roleZh: '前腰', basePos: { x: 0.50, y: 0.58 }, pressPos: { x: 0.47, y: 0.41 }, defendPos: { x: 0.50, y: 0.65 } },
      { id: 'o9', slotIndex: 9, role: 'IW', roleZh: '左边锋', basePos: { x: 0.82, y: 0.57 }, pressPos: { x: 0.78, y: 0.38 }, defendPos: { x: 0.80, y: 0.68 } },
      { id: 'o10', slotIndex: 10, role: 'CFD', roleZh: '中锋', basePos: { x: 0.50, y: 0.48 }, pressPos: { x: 0.52, y: 0.31 }, defendPos: { x: 0.50, y: 0.55 } },
    ],
  },

  '4-3-3': {
    id: '4-3-3',
    label: '4-3-3',
    styleTag: '强队控压',
    summary: '单后腰 + 双中前卫 + 高速三叉戟，前场三人盯防三中卫出球，边路反击极快。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.90 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'FB', roleZh: '右边卫', basePos: { x: 0.16, y: 0.80 }, pressPos: { x: 0.16, y: 0.64 }, defendPos: { x: 0.18, y: 0.84 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.38, y: 0.83 }, pressPos: { x: 0.39, y: 0.68 }, defendPos: { x: 0.40, y: 0.86 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '中卫', basePos: { x: 0.62, y: 0.83 }, pressPos: { x: 0.61, y: 0.68 }, defendPos: { x: 0.60, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'FB', roleZh: '左边卫', basePos: { x: 0.84, y: 0.80 }, pressPos: { x: 0.84, y: 0.64 }, defendPos: { x: 0.82, y: 0.84 } },
      { id: 'o5', slotIndex: 5, role: 'DM', roleZh: '单后腰', basePos: { x: 0.50, y: 0.70 }, pressPos: { x: 0.50, y: 0.55 }, defendPos: { x: 0.50, y: 0.76 } },
      { id: 'o6', slotIndex: 6, role: 'CM', roleZh: '右中场', basePos: { x: 0.32, y: 0.61 }, pressPos: { x: 0.35, y: 0.45 }, defendPos: { x: 0.35, y: 0.70 } },
      { id: 'o7', slotIndex: 7, role: 'CM', roleZh: '左中场', basePos: { x: 0.68, y: 0.61 }, pressPos: { x: 0.65, y: 0.45 }, defendPos: { x: 0.65, y: 0.70 } },
      { id: 'o8', slotIndex: 8, role: 'IF', roleZh: '右边锋', basePos: { x: 0.19, y: 0.51 }, pressPos: { x: 0.25, y: 0.34 }, defendPos: { x: 0.22, y: 0.64 } },
      { id: 'o9', slotIndex: 9, role: 'IF', roleZh: '左边锋', basePos: { x: 0.81, y: 0.51 }, pressPos: { x: 0.75, y: 0.34 }, defendPos: { x: 0.78, y: 0.64 } },
      // Positioned clearly in front of Preston's central CB so lone striker is always 100% visible
      { id: 'o10', slotIndex: 10, role: 'CFD', roleZh: '单箭头中锋', basePos: { x: 0.50, y: 0.47 }, pressPos: { x: 0.50, y: 0.32 }, defendPos: { x: 0.50, y: 0.54 } },
    ],
  },

  '4-4-2': {
    id: '4-4-2',
    label: '4-4-2',
    styleTag: '经典双锋',
    summary: '两道平行 4 人防线 + 双前锋直接压制后腰出球，边路起球与双锋冲击力强。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.91 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'FB', roleZh: '右边卫', basePos: { x: 0.16, y: 0.81 }, pressPos: { x: 0.17, y: 0.67 }, defendPos: { x: 0.18, y: 0.84 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.38, y: 0.83 }, pressPos: { x: 0.39, y: 0.70 }, defendPos: { x: 0.40, y: 0.86 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '中卫', basePos: { x: 0.62, y: 0.83 }, pressPos: { x: 0.61, y: 0.70 }, defendPos: { x: 0.60, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'FB', roleZh: '左边卫', basePos: { x: 0.84, y: 0.81 }, pressPos: { x: 0.83, y: 0.67 }, defendPos: { x: 0.82, y: 0.84 } },
      { id: 'o5', slotIndex: 5, role: 'WM', roleZh: '右前卫', basePos: { x: 0.16, y: 0.65 }, pressPos: { x: 0.19, y: 0.49 }, defendPos: { x: 0.19, y: 0.72 } },
      { id: 'o6', slotIndex: 6, role: 'CM', roleZh: '中前卫', basePos: { x: 0.39, y: 0.66 }, pressPos: { x: 0.39, y: 0.50 }, defendPos: { x: 0.41, y: 0.73 } },
      { id: 'o7', slotIndex: 7, role: 'CM', roleZh: '中前卫', basePos: { x: 0.61, y: 0.66 }, pressPos: { x: 0.61, y: 0.50 }, defendPos: { x: 0.59, y: 0.73 } },
      { id: 'o8', slotIndex: 8, role: 'WM', roleZh: '左前卫', basePos: { x: 0.84, y: 0.65 }, pressPos: { x: 0.81, y: 0.49 }, defendPos: { x: 0.81, y: 0.72 } },
      { id: 'o9', slotIndex: 9, role: 'CFD', roleZh: '右前锋', basePos: { x: 0.38, y: 0.49 }, pressPos: { x: 0.38, y: 0.33 }, defendPos: { x: 0.41, y: 0.57 } },
      { id: 'o10', slotIndex: 10, role: 'TF', roleZh: '左前锋', basePos: { x: 0.62, y: 0.49 }, pressPos: { x: 0.62, y: 0.33 }, defendPos: { x: 0.59, y: 0.57 } },
    ],
  },

  '4-4-2-diamond': {
    id: '4-4-2-diamond',
    label: '4-4-2 菱形',
    styleTag: '中路菱形',
    summary: '4-1-2-1-2 窄菱形四中场 + 双前锋，疯狂堆积中路人数但两翼边路极度空虚。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.91 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'WB', roleZh: '右边卫', basePos: { x: 0.16, y: 0.79 }, pressPos: { x: 0.17, y: 0.64 }, defendPos: { x: 0.18, y: 0.84 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.38, y: 0.83 }, pressPos: { x: 0.39, y: 0.69 }, defendPos: { x: 0.40, y: 0.86 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '中卫', basePos: { x: 0.62, y: 0.83 }, pressPos: { x: 0.61, y: 0.69 }, defendPos: { x: 0.60, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'WB', roleZh: '左边卫', basePos: { x: 0.84, y: 0.79 }, pressPos: { x: 0.83, y: 0.64 }, defendPos: { x: 0.82, y: 0.84 } },
      { id: 'o5', slotIndex: 5, role: 'DM', roleZh: '单后腰', basePos: { x: 0.50, y: 0.72 }, pressPos: { x: 0.50, y: 0.57 }, defendPos: { x: 0.50, y: 0.76 } },
      { id: 'o6', slotIndex: 6, role: 'CM', roleZh: '右中前卫', basePos: { x: 0.34, y: 0.63 }, pressPos: { x: 0.35, y: 0.48 }, defendPos: { x: 0.36, y: 0.70 } },
      { id: 'o7', slotIndex: 7, role: 'CM', roleZh: '左中前卫', basePos: { x: 0.66, y: 0.63 }, pressPos: { x: 0.65, y: 0.48 }, defendPos: { x: 0.64, y: 0.70 } },
      { id: 'o8', slotIndex: 8, role: 'AM', roleZh: '前腰', basePos: { x: 0.50, y: 0.55 }, pressPos: { x: 0.50, y: 0.41 }, defendPos: { x: 0.50, y: 0.63 } },
      { id: 'o9', slotIndex: 9, role: 'CFD', roleZh: '右前锋', basePos: { x: 0.39, y: 0.46 }, pressPos: { x: 0.39, y: 0.32 }, defendPos: { x: 0.41, y: 0.54 } },
      { id: 'o10', slotIndex: 10, role: 'CHF', roleZh: '左前锋', basePos: { x: 0.61, y: 0.46 }, pressPos: { x: 0.61, y: 0.32 }, defendPos: { x: 0.59, y: 0.54 } },
    ],
  },

  '4-1-4-1': {
    id: '4-1-4-1',
    label: '4-1-4-1',
    styleTag: '铁血防反',
    summary: '单后腰蹲坑 + 四人平行中场全员回撤，英冠客场最难缠的中低位防守反击阵。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.92 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'HFB', roleZh: '右边卫', basePos: { x: 0.16, y: 0.82 }, pressPos: { x: 0.17, y: 0.72 }, defendPos: { x: 0.17, y: 0.85 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.38, y: 0.84 }, pressPos: { x: 0.39, y: 0.75 }, defendPos: { x: 0.39, y: 0.87 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '中卫', basePos: { x: 0.62, y: 0.84 }, pressPos: { x: 0.61, y: 0.75 }, defendPos: { x: 0.61, y: 0.87 } },
      { id: 'o4', slotIndex: 4, role: 'HFB', roleZh: '左边卫', basePos: { x: 0.84, y: 0.82 }, pressPos: { x: 0.83, y: 0.72 }, defendPos: { x: 0.83, y: 0.85 } },
      { id: 'o5', slotIndex: 5, role: 'SDM', roleZh: '屏障后腰', basePos: { x: 0.50, y: 0.74 }, pressPos: { x: 0.50, y: 0.64 }, defendPos: { x: 0.50, y: 0.78 } },
      { id: 'o6', slotIndex: 6, role: 'WM', roleZh: '右前卫', basePos: { x: 0.16, y: 0.64 }, pressPos: { x: 0.18, y: 0.53 }, defendPos: { x: 0.18, y: 0.71 } },
      { id: 'o7', slotIndex: 7, role: 'CM', roleZh: '右中场', basePos: { x: 0.38, y: 0.65 }, pressPos: { x: 0.39, y: 0.55 }, defendPos: { x: 0.40, y: 0.72 } },
      { id: 'o8', slotIndex: 8, role: 'CM', roleZh: '左中场', basePos: { x: 0.62, y: 0.65 }, pressPos: { x: 0.61, y: 0.55 }, defendPos: { x: 0.60, y: 0.72 } },
      { id: 'o9', slotIndex: 9, role: 'WM', roleZh: '左前卫', basePos: { x: 0.84, y: 0.64 }, pressPos: { x: 0.82, y: 0.53 }, defendPos: { x: 0.82, y: 0.71 } },
      { id: 'o10', slotIndex: 10, role: 'CFD', roleZh: '单箭头', basePos: { x: 0.50, y: 0.51 }, pressPos: { x: 0.50, y: 0.38 }, defendPos: { x: 0.50, y: 0.57 } },
    ],
  },

  '4-2-2-2': {
    id: '4-2-2-2',
    label: '4-2-2-2',
    styleTag: '疯狗高压',
    summary: '双后腰 + 双肋部前腰 + 双前锋（红牛/高压流），中路四人高位围猎极其凶悍。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'SK', roleZh: '门将', basePos: { x: 0.50, y: 0.93 }, pressPos: { x: 0.50, y: 0.88 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'FB', roleZh: '右边卫', basePos: { x: 0.16, y: 0.78 }, pressPos: { x: 0.16, y: 0.61 }, defendPos: { x: 0.18, y: 0.83 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.38, y: 0.82 }, pressPos: { x: 0.39, y: 0.66 }, defendPos: { x: 0.40, y: 0.86 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '中卫', basePos: { x: 0.62, y: 0.82 }, pressPos: { x: 0.61, y: 0.66 }, defendPos: { x: 0.60, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'FB', roleZh: '左边卫', basePos: { x: 0.84, y: 0.78 }, pressPos: { x: 0.84, y: 0.61 }, defendPos: { x: 0.82, y: 0.83 } },
      { id: 'o5', slotIndex: 5, role: 'PDM', roleZh: '压迫腰', basePos: { x: 0.38, y: 0.68 }, pressPos: { x: 0.38, y: 0.52 }, defendPos: { x: 0.40, y: 0.74 } },
      { id: 'o6', slotIndex: 6, role: 'PDM', roleZh: '压迫腰', basePos: { x: 0.62, y: 0.68 }, pressPos: { x: 0.62, y: 0.52 }, defendPos: { x: 0.60, y: 0.74 } },
      { id: 'o7', slotIndex: 7, role: 'AM', roleZh: '右前腰', basePos: { x: 0.31, y: 0.56 }, pressPos: { x: 0.29, y: 0.41 }, defendPos: { x: 0.32, y: 0.65 } },
      { id: 'o8', slotIndex: 8, role: 'AM', roleZh: '左前腰', basePos: { x: 0.69, y: 0.56 }, pressPos: { x: 0.71, y: 0.41 }, defendPos: { x: 0.68, y: 0.65 } },
      { id: 'o9', slotIndex: 9, role: 'TCF', roleZh: '右前锋', basePos: { x: 0.38, y: 0.46 }, pressPos: { x: 0.37, y: 0.32 }, defendPos: { x: 0.40, y: 0.55 } },
      { id: 'o10', slotIndex: 10, role: 'TCF', roleZh: '左前锋', basePos: { x: 0.62, y: 0.46 }, pressPos: { x: 0.63, y: 0.32 }, defendPos: { x: 0.60, y: 0.55 } },
    ],
  },

  '3-4-2-1': {
    id: '3-4-2-1',
    label: '3-4-2-1',
    styleTag: '镜像对轰',
    summary: '同阵型镜像博弈！全员 1v1 对子兑子，胜负完全取决于翼卫压制、肋部跑动与门将出球。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'SK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.90 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'WCB', roleZh: '右中卫', basePos: { x: 0.27, y: 0.82 }, pressPos: { x: 0.27, y: 0.68 }, defendPos: { x: 0.29, y: 0.86 } },
      { id: 'o2', slotIndex: 2, role: 'SCB', roleZh: '中卫', basePos: { x: 0.50, y: 0.84 }, pressPos: { x: 0.50, y: 0.70 }, defendPos: { x: 0.50, y: 0.88 } },
      { id: 'o3', slotIndex: 3, role: 'WCB', roleZh: '左中卫', basePos: { x: 0.73, y: 0.82 }, pressPos: { x: 0.73, y: 0.68 }, defendPos: { x: 0.71, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'PWB', roleZh: '右翼卫', basePos: { x: 0.13, y: 0.67 }, pressPos: { x: 0.14, y: 0.50 }, defendPos: { x: 0.14, y: 0.80 } },
      { id: 'o5', slotIndex: 5, role: 'SDM', roleZh: '右后腰', basePos: { x: 0.39, y: 0.68 }, pressPos: { x: 0.39, y: 0.53 }, defendPos: { x: 0.40, y: 0.74 } },
      { id: 'o6', slotIndex: 6, role: 'PDM', roleZh: '左后腰', basePos: { x: 0.61, y: 0.68 }, pressPos: { x: 0.61, y: 0.53 }, defendPos: { x: 0.60, y: 0.74 } },
      { id: 'o7', slotIndex: 7, role: 'PWB', roleZh: '左翼卫', basePos: { x: 0.87, y: 0.67 }, pressPos: { x: 0.86, y: 0.50 }, defendPos: { x: 0.86, y: 0.80 } },
      { id: 'o8', slotIndex: 8, role: 'AM', roleZh: '右前腰', basePos: { x: 0.34, y: 0.55 }, pressPos: { x: 0.32, y: 0.39 }, defendPos: { x: 0.33, y: 0.65 } },
      { id: 'o9', slotIndex: 9, role: 'AM', roleZh: '左前腰', basePos: { x: 0.66, y: 0.55 }, pressPos: { x: 0.68, y: 0.39 }, defendPos: { x: 0.67, y: 0.65 } },
      { id: 'o10', slotIndex: 10, role: 'CFD', roleZh: '中锋', basePos: { x: 0.50, y: 0.46 }, pressPos: { x: 0.50, y: 0.32 }, defendPos: { x: 0.50, y: 0.54 } },
    ],
  },

  '3-5-2': {
    id: '3-5-2',
    label: '3-5-2',
    styleTag: '中场绞杀',
    summary: '三中卫 + 双翼卫 + 三中场 + 双前锋，中路密度极高，专门对抗中路短传渗透。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.91 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'WCB', roleZh: '右中卫', basePos: { x: 0.27, y: 0.83 }, pressPos: { x: 0.27, y: 0.68 }, defendPos: { x: 0.30, y: 0.86 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '中卫', basePos: { x: 0.50, y: 0.85 }, pressPos: { x: 0.50, y: 0.70 }, defendPos: { x: 0.50, y: 0.88 } },
      { id: 'o3', slotIndex: 3, role: 'WCB', roleZh: '左中卫', basePos: { x: 0.73, y: 0.83 }, pressPos: { x: 0.73, y: 0.68 }, defendPos: { x: 0.70, y: 0.86 } },
      { id: 'o4', slotIndex: 4, role: 'WB', roleZh: '右翼卫', basePos: { x: 0.13, y: 0.67 }, pressPos: { x: 0.14, y: 0.51 }, defendPos: { x: 0.14, y: 0.81 } },
      { id: 'o5', slotIndex: 5, role: 'DM', roleZh: '后腰', basePos: { x: 0.50, y: 0.71 }, pressPos: { x: 0.50, y: 0.56 }, defendPos: { x: 0.50, y: 0.76 } },
      { id: 'o6', slotIndex: 6, role: 'CM', roleZh: '右中场', basePos: { x: 0.34, y: 0.61 }, pressPos: { x: 0.35, y: 0.45 }, defendPos: { x: 0.35, y: 0.70 } },
      { id: 'o7', slotIndex: 7, role: 'CM', roleZh: '左中场', basePos: { x: 0.66, y: 0.61 }, pressPos: { x: 0.65, y: 0.45 }, defendPos: { x: 0.65, y: 0.70 } },
      { id: 'o8', slotIndex: 8, role: 'WB', roleZh: '左翼卫', basePos: { x: 0.87, y: 0.67 }, pressPos: { x: 0.86, y: 0.51 }, defendPos: { x: 0.86, y: 0.81 } },
      { id: 'o9', slotIndex: 9, role: 'CFD', roleZh: '右前锋', basePos: { x: 0.39, y: 0.49 }, pressPos: { x: 0.39, y: 0.33 }, defendPos: { x: 0.40, y: 0.57 } },
      { id: 'o10', slotIndex: 10, role: 'CHF', roleZh: '左前锋', basePos: { x: 0.61, y: 0.49 }, pressPos: { x: 0.61, y: 0.33 }, defendPos: { x: 0.60, y: 0.57 } },
    ],
  },

  '5-2-3': {
    id: '5-2-3',
    label: '5-2-3',
    styleTag: '后腰拉边',
    summary: 'FM26 常见 5-2-3 后腰拉边（三中卫 + 双翼卫 + 双后腰 + 双边锋 + 单中锋），边路双人叠瓦且三叉戟反击犀利。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'GK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.91 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'WB', roleZh: '右翼卫', basePos: { x: 0.13, y: 0.77 }, pressPos: { x: 0.14, y: 0.64 }, defendPos: { x: 0.14, y: 0.84 } },
      { id: 'o2', slotIndex: 2, role: 'WCB', roleZh: '右中卫', basePos: { x: 0.31, y: 0.84 }, pressPos: { x: 0.31, y: 0.72 }, defendPos: { x: 0.31, y: 0.87 } },
      { id: 'o3', slotIndex: 3, role: 'CB', roleZh: '中卫', basePos: { x: 0.50, y: 0.86 }, pressPos: { x: 0.50, y: 0.74 }, defendPos: { x: 0.50, y: 0.89 } },
      { id: 'o4', slotIndex: 4, role: 'WCB', roleZh: '左中卫', basePos: { x: 0.69, y: 0.84 }, pressPos: { x: 0.69, y: 0.72 }, defendPos: { x: 0.69, y: 0.87 } },
      { id: 'o5', slotIndex: 5, role: 'WB', roleZh: '左翼卫', basePos: { x: 0.87, y: 0.77 }, pressPos: { x: 0.86, y: 0.64 }, defendPos: { x: 0.86, y: 0.84 } },
      { id: 'o6', slotIndex: 6, role: 'SDM', roleZh: '右后腰', basePos: { x: 0.39, y: 0.70 }, pressPos: { x: 0.39, y: 0.56 }, defendPos: { x: 0.40, y: 0.76 } },
      { id: 'o7', slotIndex: 7, role: 'PDM', roleZh: '左后腰', basePos: { x: 0.61, y: 0.70 }, pressPos: { x: 0.61, y: 0.56 }, defendPos: { x: 0.60, y: 0.76 } },
      { id: 'o8', slotIndex: 8, role: 'W', roleZh: '右边锋', basePos: { x: 0.17, y: 0.55 }, pressPos: { x: 0.21, y: 0.37 }, defendPos: { x: 0.19, y: 0.67 } },
      { id: 'o9', slotIndex: 9, role: 'IW', roleZh: '左边锋', basePos: { x: 0.83, y: 0.55 }, pressPos: { x: 0.79, y: 0.37 }, defendPos: { x: 0.81, y: 0.67 } },
      { id: 'o10', slotIndex: 10, role: 'CFD', roleZh: '单箭头', basePos: { x: 0.50, y: 0.48 }, pressPos: { x: 0.50, y: 0.32 }, defendPos: { x: 0.50, y: 0.56 } },
    ],
  },

  '5-2-2-1': {
    id: '5-2-2-1',
    label: '5-2-2-1',
    styleTag: '双腰双前腰',
    summary: 'FM26 经典 5-2-2-1 收缩铁阵（五后卫 + 双后腰 + 双内收前腰 + 单锋），中路密不透风，专打肋部反击。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'SK', roleZh: '门将', basePos: { x: 0.50, y: 0.94 }, pressPos: { x: 0.50, y: 0.92 }, defendPos: { x: 0.50, y: 0.95 } },
      { id: 'o1', slotIndex: 1, role: 'HFB', roleZh: '右边卫', basePos: { x: 0.14, y: 0.80 }, pressPos: { x: 0.15, y: 0.71 }, defendPos: { x: 0.15, y: 0.85 } },
      { id: 'o2', slotIndex: 2, role: 'WCB', roleZh: '右中卫', basePos: { x: 0.32, y: 0.84 }, pressPos: { x: 0.32, y: 0.76 }, defendPos: { x: 0.32, y: 0.88 } },
      { id: 'o3', slotIndex: 3, role: 'SCB', roleZh: '中卫', basePos: { x: 0.50, y: 0.86 }, pressPos: { x: 0.50, y: 0.78 }, defendPos: { x: 0.50, y: 0.895 } },
      { id: 'o4', slotIndex: 4, role: 'WCB', roleZh: '左中卫', basePos: { x: 0.68, y: 0.84 }, pressPos: { x: 0.68, y: 0.76 }, defendPos: { x: 0.68, y: 0.88 } },
      { id: 'o5', slotIndex: 5, role: 'HFB', roleZh: '左边卫', basePos: { x: 0.86, y: 0.80 }, pressPos: { x: 0.85, y: 0.71 }, defendPos: { x: 0.85, y: 0.85 } },
      { id: 'o6', slotIndex: 6, role: 'SDM', roleZh: '右后腰', basePos: { x: 0.39, y: 0.71 }, pressPos: { x: 0.39, y: 0.61 }, defendPos: { x: 0.40, y: 0.77 } },
      { id: 'o7', slotIndex: 7, role: 'PDM', roleZh: '左后腰', basePos: { x: 0.61, y: 0.71 }, pressPos: { x: 0.61, y: 0.61 }, defendPos: { x: 0.60, y: 0.77 } },
      { id: 'o8', slotIndex: 8, role: 'AM', roleZh: '右前腰', basePos: { x: 0.33, y: 0.59 }, pressPos: { x: 0.34, y: 0.47 }, defendPos: { x: 0.34, y: 0.68 } },
      { id: 'o9', slotIndex: 9, role: 'AM', roleZh: '左前腰', basePos: { x: 0.67, y: 0.59 }, pressPos: { x: 0.66, y: 0.47 }, defendPos: { x: 0.66, y: 0.68 } },
      { id: 'o10', slotIndex: 10, role: 'CFD', roleZh: '中锋', basePos: { x: 0.50, y: 0.49 }, pressPos: { x: 0.50, y: 0.35 }, defendPos: { x: 0.50, y: 0.57 } },
    ],
  },

  '5-3-2': {
    id: '5-3-2',
    label: '5-3-2',
    styleTag: '铁桶大巴',
    summary: '保级弱旅客场摆大巴经典阵，五后卫 + 三中场封死禁区肋部，专等失误打双锋反击。',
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

  '5-4-1': {
    id: '5-4-1',
    label: '5-4-1',
    styleTag: '极致缩壳',
    summary: '九人深缩 30 米区域！五后卫 + 四中场两堵水泥墙，只留一名快马单箭头偷反击。',
    players: [
      { id: 'o0', slotIndex: 0, role: 'LGK', roleZh: '门将', basePos: { x: 0.50, y: 0.95 }, pressPos: { x: 0.50, y: 0.94 }, defendPos: { x: 0.50, y: 0.96 } },
      { id: 'o1', slotIndex: 1, role: 'HFB', roleZh: '右边卫', basePos: { x: 0.14, y: 0.81 }, pressPos: { x: 0.15, y: 0.76 }, defendPos: { x: 0.15, y: 0.85 } },
      { id: 'o2', slotIndex: 2, role: 'CB', roleZh: '右中卫', basePos: { x: 0.32, y: 0.85 }, pressPos: { x: 0.32, y: 0.80 }, defendPos: { x: 0.32, y: 0.88 } },
      { id: 'o3', slotIndex: 3, role: 'CCB', roleZh: '中卫', basePos: { x: 0.50, y: 0.87 }, pressPos: { x: 0.50, y: 0.82 }, defendPos: { x: 0.50, y: 0.90 } },
      { id: 'o4', slotIndex: 4, role: 'CB', roleZh: '左中卫', basePos: { x: 0.68, y: 0.85 }, pressPos: { x: 0.68, y: 0.80 }, defendPos: { x: 0.68, y: 0.88 } },
      { id: 'o5', slotIndex: 5, role: 'HFB', roleZh: '左边卫', basePos: { x: 0.86, y: 0.81 }, pressPos: { x: 0.85, y: 0.76 }, defendPos: { x: 0.85, y: 0.85 } },
      { id: 'o6', slotIndex: 6, role: 'TW', roleZh: '右中场', basePos: { x: 0.18, y: 0.70 }, pressPos: { x: 0.19, y: 0.64 }, defendPos: { x: 0.19, y: 0.75 } },
      { id: 'o7', slotIndex: 7, role: 'SDM', roleZh: '右中路', basePos: { x: 0.40, y: 0.72 }, pressPos: { x: 0.40, y: 0.66 }, defendPos: { x: 0.41, y: 0.77 } },
      { id: 'o8', slotIndex: 8, role: 'SDM', roleZh: '左中路', basePos: { x: 0.60, y: 0.72 }, pressPos: { x: 0.60, y: 0.66 }, defendPos: { x: 0.59, y: 0.77 } },
      { id: 'o9', slotIndex: 9, role: 'TW', roleZh: '左中场', basePos: { x: 0.82, y: 0.70 }, pressPos: { x: 0.81, y: 0.64 }, defendPos: { x: 0.81, y: 0.75 } },
      { id: 'o10', slotIndex: 10, role: 'COCF', roleZh: '反击单锋', basePos: { x: 0.50, y: 0.54 }, pressPos: { x: 0.50, y: 0.47 }, defendPos: { x: 0.50, y: 0.60 } },
    ],
  },
};

export const OPPONENT_LIST: OpponentFormation[] = [
  OPPONENT_FORMATIONS['4-2-3-1'],
  OPPONENT_FORMATIONS['4-3-3'],
  OPPONENT_FORMATIONS['4-4-2'],
  OPPONENT_FORMATIONS['4-4-2-diamond'],
  OPPONENT_FORMATIONS['4-1-4-1'],
  OPPONENT_FORMATIONS['4-2-2-2'],
  OPPONENT_FORMATIONS['3-4-2-1'],
  OPPONENT_FORMATIONS['3-5-2'],
  OPPONENT_FORMATIONS['5-2-3'],
  OPPONENT_FORMATIONS['5-2-2-1'],
  OPPONENT_FORMATIONS['5-3-2'],
  OPPONENT_FORMATIONS['5-4-1'],
];

/** Top 4 pinned quick-select pills in header; all 10 live inside the visual formation picker popover */
export const QUICK_OPPONENT_IDS: OpponentFormationId[] = [
  '4-2-3-1',
  '4-3-3',
  '4-4-2',
  '5-3-2',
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
        detail: '推进期右后腰 BBM 冲入右肋，DLP 自动收中路单枢轴兜底，AP 略微内收避让，与 SS + 双翼卫形成 5 人压迫线让对方 4 后卫顾此失彼。',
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
    prestonTip: '英冠超半数球队主打 4-2-3-1，开启自动适配后直接采用 3-4-2-1 变 3-1-5-1 吃分！',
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
      { category: '无球阵型', label: '5-2-2-1（双 CWCB + 双 HWB）', detail: '左腰改 WCDM 补防边路，锁死边锋爆点' },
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
        detail: '打 4-3-3 切忌只留单腰！一旦丢失球权对手三叉戟瞬间三打三；双后腰留守 + 无球 5-2-2-1 让强队毫无反击空间。',
      },
      {
        tag: '角色微调',
        title: '后防线行为切「收缩更多」+ 重整阵型',
        detail: '放弃盲目高位造越位，让防线提前回撤保护身后，吃下第一波冲击后再用双 10 号反打。',
      },
    ],
    prestonTip: '切到 4-3-3 后已自动把右后腰从 BBM 收回 DM（余防 3+2），可看完整推进观察双 10 号如何撕开对手单后腰！',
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
        detail: '4-4-2 中路只有两名中前卫！把右后腰切为全能组织核心 BBP 前压弧顶与 AP + SS 组成三角连线，DLP 居中调度。',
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
    prestonTip: '老派英冠 4-4-2 靠拼身体吃饭，坚持尽量短传 + 低平球传中，65 分钟后对手体能崩盘！',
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

  '4-4-2-diamond': {
    recommendedPresetId: 'pne-possession',
    headline: '两翼走廊无人防守！双 AWB + 大幅拉开 + 边路套上把窄菱形彻底扯碎',
    midfieldBattle: '两翼绝对无人区爆破',
    buildupBattle: '双 WCB 拉边绕开中路绞杀',
    flankRisk: '低',
    counterThreat: '高',
    autoChangesSummary: [
      { category: '心态', label: '积极进取', detail: '坚决走两翼，绝不在中路和对手硬碰硬' },
      { category: '持球角色', label: '双 AWB + DM 留守 + WCB', detail: '双靠前翼卫拉满两条边线，DM 留守防双锋反击' },
      { category: '无球角色', label: 'SDM + PDM 锁死对手 10 号', detail: '压迫陷阱切「逼走边路」，切断菱形中路直塞' },
      { category: '持球指令', label: '大幅拉开 · 推进：两翼 · 套边', detail: '两侧套边插上 + 快速转移打爆边后卫 1v2' },
    ],
    keyPoints: [
      {
        tag: '进攻破局',
        title: '双 AWB 沿边线狂压，把菱形中场彻底拉宽',
        detail: '4-4-2 菱形没有边锋也没有边前卫，整条边线只靠边后卫独守！宽度拉到「大幅拉开」、推进切「两翼」，双 AWB 每一次套上都能形成 2v1 下底。',
      },
      {
        tag: '防守要点',
        title: '双后腰留守（DLP + DM）严防对手前腰 + 双锋中路撞墙',
        detail: '菱形中场唯一杀招就是中路直塞打双锋，右腰收回 DM 保 3-2 底座，无球压迫陷阱把对手往边路赶。',
      },
      {
        tag: '角色微调',
        title: '前锋切 CHF 扯动中卫，让弱侧 AWB 后点包抄',
        detail: '当球在左侧吸引菱形整体横移时，DLP 直接长距离斜传转移给右侧高速套上的 AWB 轻松单刀。',
      },
    ],
    prestonTip: '碰上窄菱形中场是翼卫版 3-4-2-1 最爽的局！把推进切到两翼，双翼卫整场刷爆助攻！',
    quickApplyLabel: '立即套用撕碎 4-4-2 菱形两翼方案',
    quickAdjustments: {
      oopFormationOverride: 'pne-possession',
      mentality: 5,
      roleOverrides: {
        1: { ipRole: 'WCB', oopRole: 'WCB' },
        3: { ipRole: 'WCB', oopRole: 'WCB' },
        4: { ipRole: 'DLP', oopRole: 'SDM' },
        5: { ipRole: 'DM', oopRole: 'PDM' },
        6: { ipRole: 'AWB', oopRole: 'HFB' },
        9: { ipRole: 'AWB', oopRole: 'PFB' },
        10: { ipRole: 'CHF', oopRole: 'CFD' },
      },
      instructionPatch: {
        inPossession: {
          attackingWidth: 5,
          progressThrough: 'flanks',
          supportingRuns: 'overlap-both',
          passingDirectness: 3,
          crossingStyle: 'low',
        },
        outOfPossession: {
          pressingTrap: 'outside',
          lineOfEngagement: 'high',
          defensiveLine: 4,
        },
      },
    },
  },

  '4-1-4-1': {
    recommendedPresetId: 'pne-breaker',
    headline: '肋部超载破五中场铁壁！BBP 前插 + 双肋渗透逼单后腰顾此失彼',
    midfieldBattle: '双10+BBP 3v1 围剿单腰',
    buildupBattle: '三中卫轻松压过半场',
    flankRisk: '低',
    counterThreat: '中',
    autoChangesSummary: [
      { category: '心态', label: '进攻', detail: '对手全员退守，果断提高节奏与前插人数' },
      { category: '持球角色', label: 'BBP + 双 AWB + DLF', detail: '3-1-5-1 进攻态让对手唯一单后腰左右为难' },
      { category: '持球指令', label: '极短传 · 传脚下 · 做入禁区', detail: '两侧肋部渗透 + 更富表现瓦解平行四中场' },
      { category: '无球指令', label: '高位逼抢 · 立刻反抢', detail: '一丢球 5 秒反抢扼杀对手找单箭头的长传' },
    ],
    keyPoints: [
      {
        tag: '进攻破局',
        title: 'SS + AP + BBP 三人锁死对手单后腰与四中场夹缝',
        detail: '4-1-4-1 看似严密，但单后腰两侧的肋部口袋极易超载。BBP 前插进入右肋，与 AP、SS、DLF 在禁区前沿高频撞墙。',
      },
      {
        tag: '进攻破局',
        title: '切「传脚下 + 做入禁区」杜绝无脑远射',
        detail: '对手五名中场堵在弧顶，强行远射全打在人堆上；耐心配合拉出空当，由双 AWB 低平球倒三角终结。',
      },
      {
        tag: '防守要点',
        title: '压上防线 + 立刻反抢切断单箭头反击连线',
        detail: '居中 SCB 紧盯对方孤立单前锋，DLP 居中拦截第一脚解围长传形成二次围攻。',
      },
    ],
    prestonTip: '打客场死守 4-1-4-1 不要急，切到「③ 三区破阵地」能清晰看到如何在单腰两侧打出倒三角绝杀。',
    quickApplyLabel: '立即套用破 4-1-4-1 肋部攻坚方案',
    quickAdjustments: {
      oopFormationOverride: 'pne-breaker',
      mentality: 6,
      roleOverrides: {
        3: { ipRole: 'WCB', oopRole: 'WCB' },
        4: { ipRole: 'DLP', oopRole: 'SDM' },
        5: { ipRole: 'BBP', oopRole: 'PDM' },
        6: { ipRole: 'AWB', oopRole: 'PWB' },
        9: { ipRole: 'AWB', oopRole: 'PWB' },
        10: { ipRole: 'DLF', oopRole: 'TCF' },
      },
      instructionPatch: {
        inPossession: {
          passingDirectness: 1,
          attackingWidth: 4,
          passReception: 'feet',
          patience: 'work-box',
          creativeFreedom: 'expressive',
          supportingRuns: 'underlap-both',
        },
        outOfPossession: {
          lineOfEngagement: 'high',
          defensiveLine: 5,
          defensiveTransition: 'counter-press',
        },
      },
    },
  },

  '4-2-2-2': {
    recommendedPresetId: 'pne-counter',
    headline: '智破疯狗高位逼抢！拒绝后场送礼，边路快反直击 4-2-2-2 身后大空当',
    midfieldBattle: '绕开中路4人绞肉机',
    buildupBattle: '直接长传/边路破压迫',
    flankRisk: '中',
    counterThreat: '高',
    autoChangesSummary: [
      { category: '心态', label: '小心谨慎', detail: '对手前场 4 人疯抢，绝不在本方禁区炫技失误' },
      { category: '持球角色', label: 'DM 双稳腰 + CHF 快马反击', detail: '避开中路密集围抢，CHF + SS 专打高压身后' },
      { category: '无球阵型', label: '5-4-1 低位铁桶反击', detail: '双翼卫缩回 + 双前腰回撤四中场，防线收缩更多' },
      { category: '持球指令', label: '跳过逼抢 · 防守反击 · 多传空当', detail: '加快节奏 + 门将快发找边路，一脚打穿对手高位防线' },
    ],
    keyPoints: [
      {
        tag: '进攻破局',
        title: '进攻启动改「跳过逼抢」+ 多传空当，专打高压身后',
        detail: '4-2-2-2 四名前场全压在中路抢你，边线和四后卫身后空如大海！门将与后卫果断找边翼卫或直接长传打 CHF 身后。',
      },
      {
        tag: '防守要点',
        title: '无球 5-4-1 压缩纵深，让疯狗高压无球可抢',
        detail: '中低位重整阵型 + 后防线「收缩更多」，双腰封死肋部直塞，断球瞬间立刻加快节奏三打三反击。',
      },
      {
        tag: '角色微调',
        title: '双边中卫切 CWCB 保护身后，取消门将冒险短传',
        detail: '避免中路被对手断球打就地反击，前场靠 CHF 与 SS 的无球前插两三脚解决战斗。',
      },
    ],
    prestonTip: '碰上英超豪门或红牛系 4-2-2-2 疯狗逼抢，切「低位防反」往往比硬刚控球胜率翻倍！',
    quickApplyLabel: '立即套用反杀 4-2-2-2 快反方案',
    quickAdjustments: {
      oopFormationOverride: 'pne-counter',
      mentality: 3,
      roleOverrides: {
        1: { ipRole: 'WCB', oopRole: 'CWCB' },
        3: { ipRole: 'WCB', oopRole: 'CWCB' },
        4: { ipRole: 'DLP', oopRole: 'SDM' },
        5: { ipRole: 'DM', oopRole: 'SDM' },
        10: { ipRole: 'CHF', oopRole: 'COCF' },
      },
      instructionPatch: {
        inPossession: {
          buildUpStrategy: 'bypass',
          attackingTransition: 'counter',
          passingDirectness: 4,
          tempo: 4,
          passReception: 'space',
          gkDistributionSpeed: 'quick',
          progressThrough: 'flanks',
        },
        outOfPossession: {
          lineOfEngagement: 'low',
          defensiveLine: 2,
          defensiveTransition: 'regroup',
          defensiveLineBehaviour: 'drop-off',
        },
      },
    },
  },

  '3-4-2-1': {
    recommendedPresetId: 'pne-possession',
    headline: '镜像对轰破局法则：BGK 变第 11 人 + BBM 突然打破 1v1 兑子平衡',
    midfieldBattle: 'BBM 打破 1v1 镜像僵局',
    buildupBattle: 'BGK 多打一人破人盯人',
    flankRisk: '中',
    counterThreat: '中',
    autoChangesSummary: [
      { category: '心态', label: '积极进取', detail: '镜像局谁敢先破坏平衡，谁就掌控主动权' },
      { category: '持球角色', label: 'BGK + BBM + DLF', detail: 'BBM 后排插上 + DLF 回撤拉扯打破全员 1v1 盯防' },
      { category: '无球角色', label: 'PFB 主动压迫对手翼卫', detail: '抢先压制对手边翼卫，不让其舒服起球' },
      { category: '持球指令', label: '加快节奏 · 多传空当 · 鼓励盘带', detail: '用 1v1 个人能力与快速换边打破对称僵局' },
    ],
    keyPoints: [
      {
        tag: '进攻破局',
        title: '靠 BGK 与 BBM 的位置互换打破镜像 1v1',
        detail: '镜像 3-4-2-1 场上 10 对 10 处处兑子，唯一自由人就是我方出球门将 BGK！加上 BBM 突然前插变 3-1-5-1，强迫对手中卫出来补防。',
      },
      {
        tag: '进攻破局',
        title: '提高节奏 + 鼓励盘带，赢下边翼卫 1v1 对决',
        detail: '镜像局一旦某条边路的 AWB 过掉对手翼卫，整条防线将像多米诺骨牌一样崩塌。',
      },
      {
        tag: '防守要点',
        title: '压迫陷阱逼走边路 + 立刻反抢抢先手',
        detail: '镜像对攻谁丢球反应快谁赢，丢球立刻反抢绝不给对手双 10 号转身直塞时间。',
      },
    ],
    prestonTip: '英冠同阵型内战（如遇三中卫体系）拼的就是谁先敢变 3-1-5-1 打破对称！',
    quickApplyLabel: '立即套用镜像 3-4-2-1 破局方案',
    quickAdjustments: {
      oopFormationOverride: 'pne-possession',
      mentality: 5,
      roleOverrides: {
        0: { ipRole: 'BGK', oopRole: 'SK' },
        4: { ipRole: 'DLP', oopRole: 'SDM' },
        5: { ipRole: 'BBM', oopRole: 'PDM' },
        6: { ipRole: 'AWB', oopRole: 'HFB' },
        9: { ipRole: 'WB', oopRole: 'PFB' },
        10: { ipRole: 'DLF', oopRole: 'CFD' },
      },
      instructionPatch: {
        inPossession: {
          tempo: 4,
          dribbling: 'encourage',
          passReception: 'space',
          attackingWidth: 4,
          passingDirectness: 2,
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
    prestonTip: '打 3-5-2 切忌闷头走中路撞墙！双 AWB + 大幅拉开 + 两翼推进就是标准解法。',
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

  '5-2-3': {
    recommendedPresetId: 'pne-possession',
    headline: '中路 4v2 彻底淹没对手双后腰！用 3-1-5-1 中路肋部渗透瓦解 5-2-3 后腰拉边',
    midfieldBattle: '中路 4 vs 2 彻底掌控',
    buildupBattle: 'BGK + 三中卫化解三叉戟紧逼',
    flankRisk: '高',
    counterThreat: '高',
    autoChangesSummary: [
      { category: '心态', label: '积极进取', detail: '对手中场只有双后腰，全力抢占中路控制权' },
      { category: '持球角色', label: 'DM(R) BBP + ST DLF', detail: 'BBP 前插与双 10 号形成 4v2 围剿对手双后腰' },
      { category: '无球角色', label: '双 CWCB + 双 HFB 联防边锋', detail: '阻止对手双边锋与翼卫在边路叠瓦 2v1' },
      { category: '持球指令', label: '中路推进 · 尽量短传 · 两侧肋部', detail: '专打对手边锋与翼卫之间的肋部空当，配合弱势脚针对' },
    ],
    keyPoints: [
      {
        tag: '进攻破局',
        title: '双 10 号 + BBP 形成中路 4v2，直接打爆 5-2-3 双后腰',
        detail: '5-2-3 后腰拉边的两翼站得极开，中圈仅靠两名后腰苦撑！我方 BBP 前插与 AP、SS、DLF 在中路高频短传，逼对手三中卫不得不顶出来露出身后。',
      },
      {
        tag: '进攻破局',
        title: '双翼卫钉住对方边翼卫，防其边锋回撤协防',
        detail: 'AWB 与 WB 保持边线牵制，让对方边锋不敢轻松回防中路；一旦对手中卫外扩补肋部，立刻贴地直塞打穿防线。',
      },
      {
        tag: '防守要点',
        title: '双 CWCB + HFB 锁死 5-2-3 边锋内切反击',
        detail: '5-2-3 进攻最大威胁在双边锋（如 Zinho/Heitor）内切打身后！双外侧中卫切补位边中卫 CWCB，配合针对性指令「逼走弱势脚」即可化解。',
      },
    ],
    prestonTip: '实机遇到 5-2-3 后腰拉边时，强烈建议配合赛前针对性指令给对手两边锋设「迫使使用弱势脚」，再靠我方中路 4v2 传控直接压垮对方双后腰！',
    quickApplyLabel: '立即套用打穿 5-2-3 后腰拉边方案',
    quickAdjustments: {
      oopFormationOverride: 'pne-possession',
      mentality: 5,
      roleOverrides: {
        1: { ipRole: 'BCB', oopRole: 'CWCB' },
        3: { ipRole: 'WCB', oopRole: 'CWCB' },
        4: { ipRole: 'DLP', oopRole: 'SDM' },
        5: { ipRole: 'BBP', oopRole: 'PDM' },
        6: { ipRole: 'AWB', oopRole: 'HFB' },
        9: { ipRole: 'WB', oopRole: 'HFB' },
        10: { ipRole: 'DLF', oopRole: 'CFD' },
      },
      instructionPatch: {
        inPossession: {
          progressThrough: 'middle',
          passingDirectness: 2,
          attackingWidth: 4,
          supportingRuns: 'underlap-both',
          crossingStyle: 'low',
        },
        outOfPossession: {
          lineOfEngagement: 'high',
          defensiveLine: 4,
          pressingTrap: 'outside',
          crossEngagement: 'stop',
        },
      },
    },
  },

  '5-2-2-1': {
    recommendedPresetId: 'pne-breaker',
    headline: '中路铁板一块？切两翼双 AWB + OCB 套边强行拉开五后卫双前腰铁阵！',
    midfieldBattle: '两翼 2v1 弱侧撕裂',
    buildupBattle: '双边中卫压过中线绕开中路',
    flankRisk: '低',
    counterThreat: '中',
    autoChangesSummary: [
      { category: '心态', label: '进攻', detail: '对手双腰 + 双前腰龟缩中路，主动压上破密集防守' },
      { category: '持球角色', label: 'D(CR) OCB + 双 AWB + CHF', detail: 'OCB 套边叠加双靠前翼卫，在两条边线强制造 2v1' },
      { category: '无球角色', label: 'SDM + PDM 锁死对方双内收 10 号', detail: '切断对方双前腰在肋部的反击转身接球' },
      { category: '持球指令', label: '大幅拉开 · 推进：两翼 · 两侧套边', detail: '大范围转移调动对方五后卫横移，配合低平球/传脚下破门' },
    ],
    keyPoints: [
      {
        tag: '进攻破局',
        title: '双 AWB + 右中卫 OCB 套边，强攻 5-2-2-1 空虚两翼',
        detail: '5-2-2-1 把四名中前场全堆在中路与肋部，边路只靠单边卫独守！将宽度拉到「大幅拉开」、推进切「两翼」，右中卫 OCB 直接压上打 2v1 下底。',
      },
      {
        tag: '进攻破局',
        title: '大范围斜长传转移拉扯五后卫防线间距',
        detail: '当对手 5-2-2-1 整体向一侧缩紧时，由 DLP 突然换边找到弱侧空位 AWB 接球横扫门前，前锋 CHF 与 SS 双点抢点。',
      },
      {
        tag: '防守要点',
        title: '双后腰紧盯对方双内收前腰，防中路快反',
        detail: '5-2-2-1 丢球转攻全靠两个 10 号位接球转身，SDM + PDM 死守中路夹缝即可掐死反击源头。',
      },
    ],
    prestonTip: '5-2-2-1 中路极其拥挤，千万别硬走中路撞墙！已自动切换「大幅拉开 + 两翼推进 + OCB 套边」撕裂边路。',
    quickApplyLabel: '立即套用破 5-2-2-1 两翼拉爆方案',
    quickAdjustments: {
      oopFormationOverride: 'pne-breaker',
      mentality: 6,
      roleOverrides: {
        3: { ipRole: 'OCB', oopRole: 'SWCB' },
        4: { ipRole: 'DLP', oopRole: 'SDM' },
        5: { ipRole: 'DM', oopRole: 'PDM' },
        6: { ipRole: 'AWB', oopRole: 'PWB' },
        9: { ipRole: 'AWB', oopRole: 'PWB' },
        10: { ipRole: 'CHF', oopRole: 'TCF' },
      },
      instructionPatch: {
        inPossession: {
          attackingWidth: 5,
          progressThrough: 'flanks',
          supportingRuns: 'overlap-both',
          passingDirectness: 2,
          passReception: 'feet',
          patience: 'work-box',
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

  '5-3-2': {
    recommendedPresetId: 'pne-breaker',
    headline: '破铁桶杀招：OCB 套边 + 双 AWB + BBP 演化 2-1-6-1 六人围攻禁区！',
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
        title: '套边中卫 OCB 前插演化 2-1-6-1 撕裂五后卫',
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
    prestonTip: '切到 5-3-2 已自动切至「破大巴攻坚版」，点击完整推进看 OCB 压过中线把阵型变成 2-1-6-1！',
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

  '5-4-1': {
    recommendedPresetId: 'pne-breaker',
    headline: '攻坚九人水泥墙：OCB 套边 + 双 AWB 拉开 + BBP 远射与斜传撕裂防线',
    midfieldBattle: '全员压入对手30米区',
    buildupBattle: '双中卫中圈零压出球',
    flankRisk: '低',
    counterThreat: '低',
    autoChangesSummary: [
      { category: '心态', label: '进攻', detail: '对手只留单前锋，放心压上全军围攻' },
      { category: '持球角色', label: 'D(CR) OCB + BBP + TF', detail: '高中锋 TF 禁区扛人做球 + BBP 后插上远射/直塞' },
      { category: '持球指令', label: '大幅拉开 · 极短传 · 更富表现', detail: '鼓励盘带 + 高弧度/低平传中 + 耐心做入禁区' },
      { category: '无球指令', label: '大幅压上 · 大幅增加紧逼', detail: '极致高位绞杀把对手彻底压死在禁区内' },
    ],
    keyPoints: [
      {
        tag: '进攻破局',
        title: '中锋改站桩 TF + 两侧 OCB/AWB 强行制造人数过载',
        detail: '面对九人缩壳 5-4-1，把前锋换成支点 TF 扛住居中中卫，右侧 OCB 叠瓦套上创造 3v2 边路绝杀角度。',
      },
      {
        tag: '进攻破局',
        title: '利用 BBP 与 AP 在禁区外高频转移调动九人防线',
        detail: '左右大范围转移把两道横线扯变形，一旦对手边中场补防慢半拍立刻直塞肋部打穿。',
      },
      {
        tag: '防守要点',
        title: '防线大幅压上 + 居中 SCB 专人看死反击单箭头',
        detail: '对手仅靠唯一单锋偷反击，留下 BCB + SCB + DLP 三角即可轻松锁死，其余 7 人全力压在禁区前沿！',
      },
    ],
    prestonTip: '主场打保级队摆 5-4-1 时别怕丢球，压上去把对手按在禁区里反复二次进攻迟早撬开！',
    quickApplyLabel: '立即套用攻坚 5-4-1 终极围城方案',
    quickAdjustments: {
      oopFormationOverride: 'pne-breaker',
      mentality: 6,
      roleOverrides: {
        3: { ipRole: 'OCB', oopRole: 'SWCB' },
        5: { ipRole: 'BBP', oopRole: 'PDM' },
        6: { ipRole: 'AWB', oopRole: 'PWB' },
        9: { ipRole: 'AWB', oopRole: 'PWB' },
        10: { ipRole: 'TF', oopRole: 'TCF' },
      },
      instructionPatch: {
        inPossession: {
          passingDirectness: 1,
          attackingWidth: 5,
          tempo: 3,
          passReception: 'feet',
          patience: 'work-box',
          creativeFreedom: 'expressive',
          dribbling: 'encourage',
          crossingStyle: 'whipped',
          supportingRuns: 'overlap-both',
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
