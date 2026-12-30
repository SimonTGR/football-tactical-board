import type { Point, StaticFormationId, StaticToken } from '../types/fm26';

export interface StaticFormationTemplate {
  id: StaticFormationId;
  label: string;
  shortTag: string;
  /** Home normalized coordinates (y: 0 bottom own goal -> 0.52 halfway line for clean two-team layout) */
  slots: { code: string; labelZh: string; pos: Point; isGk?: boolean }[];
}

/**
 * 10 Common Football Formations for One-Click Home & Away Setup
 * on the Pure Static Draggable Tactical Board.
 * Home occupies the lower half (y: 0.05..0.47); Away mirrors cleanly into the upper half (y: 0.53..0.95)
 * so both 11-player formations are immediately legible with zero overlapping!
 */
export const STATIC_FORMATIONS: Record<StaticFormationId, StaticFormationTemplate> = {
  '3-4-2-1': {
    id: '3-4-2-1',
    label: '3-4-2-1',
    shortTag: '翼卫传控',
    slots: [
      { code: 'BGK', labelZh: '出球门将', pos: { x: 0.50, y: 0.06 }, isGk: true },
      { code: 'BCB', labelZh: '左中卫', pos: { x: 0.27, y: 0.165 } },
      { code: 'CB', labelZh: '中后卫', pos: { x: 0.50, y: 0.15 } },
      { code: 'WCB', labelZh: '右中卫', pos: { x: 0.73, y: 0.165 } },
      { code: 'AWB', labelZh: '左翼卫', pos: { x: 0.12, y: 0.275 } },
      { code: 'DLP', labelZh: '左后腰', pos: { x: 0.38, y: 0.265 } },
      { code: 'BBM', labelZh: '右后腰', pos: { x: 0.62, y: 0.265 } },
      { code: 'WB', labelZh: '右翼卫', pos: { x: 0.88, y: 0.275 } },
      { code: 'SS', labelZh: '左前腰', pos: { x: 0.35, y: 0.38 } },
      { code: 'AP', labelZh: '右前腰', pos: { x: 0.65, y: 0.38 } },
      { code: 'DLF', labelZh: '拖后前锋', pos: { x: 0.50, y: 0.465 } },
    ],
  },

  '5-2-3': {
    id: '5-2-3',
    label: '5-2-3',
    shortTag: '后腰拉边',
    slots: [
      { code: 'GK', labelZh: '门将', pos: { x: 0.50, y: 0.06 }, isGk: true },
      { code: 'WB', labelZh: '左翼卫', pos: { x: 0.13, y: 0.21 } },
      { code: 'WCB', labelZh: '左中卫', pos: { x: 0.31, y: 0.165 } },
      { code: 'CB', labelZh: '中后卫', pos: { x: 0.50, y: 0.155 } },
      { code: 'WCB', labelZh: '右中卫', pos: { x: 0.69, y: 0.165 } },
      { code: 'WB', labelZh: '右翼卫', pos: { x: 0.87, y: 0.21 } },
      { code: 'SDM', labelZh: '左后腰', pos: { x: 0.39, y: 0.285 } },
      { code: 'PDM', labelZh: '右后腰', pos: { x: 0.61, y: 0.285 } },
      { code: 'IW', labelZh: '左边锋', pos: { x: 0.17, y: 0.41 } },
      { code: 'CFD', labelZh: '中锋', pos: { x: 0.50, y: 0.46 } },
      { code: 'W', labelZh: '右边锋', pos: { x: 0.83, y: 0.41 } },
    ],
  },

  '5-2-2-1': {
    id: '5-2-2-1',
    label: '5-2-2-1',
    shortTag: '双腰双前腰',
    slots: [
      { code: 'SK', labelZh: '清道夫门将', pos: { x: 0.50, y: 0.06 }, isGk: true },
      { code: 'HFB', labelZh: '左边卫', pos: { x: 0.13, y: 0.18 } },
      { code: 'WCB', labelZh: '左中卫', pos: { x: 0.31, y: 0.165 } },
      { code: 'SCB', labelZh: '中后卫', pos: { x: 0.50, y: 0.155 } },
      { code: 'WCB', labelZh: '右中卫', pos: { x: 0.69, y: 0.165 } },
      { code: 'PFB', labelZh: '右边卫', pos: { x: 0.87, y: 0.18 } },
      { code: 'SDM', labelZh: '左后腰', pos: { x: 0.39, y: 0.275 } },
      { code: 'PDM', labelZh: '右后腰', pos: { x: 0.61, y: 0.275 } },
      { code: 'TW', labelZh: '左前腰', pos: { x: 0.27, y: 0.38 } },
      { code: 'W', labelZh: '右前腰', pos: { x: 0.73, y: 0.38 } },
      { code: 'CFD', labelZh: '中锋', pos: { x: 0.50, y: 0.46 } },
    ],
  },

  '4-2-3-1': {
    id: '4-2-3-1',
    label: '4-2-3-1',
    shortTag: '主流平衡',
    slots: [
      { code: 'GK', labelZh: '门将', pos: { x: 0.50, y: 0.06 }, isGk: true },
      { code: 'FB', labelZh: '左边卫', pos: { x: 0.15, y: 0.175 } },
      { code: 'BCB', labelZh: '左中卫', pos: { x: 0.38, y: 0.16 } },
      { code: 'CB', labelZh: '右中卫', pos: { x: 0.62, y: 0.16 } },
      { code: 'WB', labelZh: '右边卫', pos: { x: 0.85, y: 0.175 } },
      { code: 'DLP', labelZh: '左后腰', pos: { x: 0.38, y: 0.265 } },
      { code: 'DM', labelZh: '右后腰', pos: { x: 0.62, y: 0.265 } },
      { code: 'IW', labelZh: '左边锋', pos: { x: 0.16, y: 0.375 } },
      { code: 'AP', labelZh: '前腰', pos: { x: 0.50, y: 0.365 } },
      { code: 'W', labelZh: '右边锋', pos: { x: 0.84, y: 0.375 } },
      { code: 'CHF', labelZh: '肋部前锋', pos: { x: 0.50, y: 0.46 } },
    ],
  },

  '4-3-3': {
    id: '4-3-3',
    label: '4-3-3',
    shortTag: '单腰三锋',
    slots: [
      { code: 'BGK', labelZh: '出球门将', pos: { x: 0.50, y: 0.06 }, isGk: true },
      { code: 'FB', labelZh: '左边卫', pos: { x: 0.15, y: 0.175 } },
      { code: 'BCB', labelZh: '左中卫', pos: { x: 0.38, y: 0.16 } },
      { code: 'CB', labelZh: '右中卫', pos: { x: 0.62, y: 0.16 } },
      { code: 'WB', labelZh: '右边卫', pos: { x: 0.85, y: 0.175 } },
      { code: 'DM', labelZh: '单后腰', pos: { x: 0.50, y: 0.25 } },
      { code: 'CM', labelZh: '左中前卫', pos: { x: 0.31, y: 0.325 } },
      { code: 'CHM', labelZh: '右肋中场', pos: { x: 0.69, y: 0.325 } },
      { code: 'IF', labelZh: '左内锋', pos: { x: 0.17, y: 0.42 } },
      { code: 'CFD', labelZh: '中锋', pos: { x: 0.50, y: 0.46 } },
      { code: 'W', labelZh: '右边锋', pos: { x: 0.83, y: 0.42 } },
    ],
  },

  '4-4-2': {
    id: '4-4-2',
    label: '4-4-2',
    shortTag: '平行双锋',
    slots: [
      { code: 'GK', labelZh: '门将', pos: { x: 0.50, y: 0.06 }, isGk: true },
      { code: 'FB', labelZh: '左边卫', pos: { x: 0.15, y: 0.175 } },
      { code: 'CB', labelZh: '左中卫', pos: { x: 0.38, y: 0.16 } },
      { code: 'CB', labelZh: '右中卫', pos: { x: 0.62, y: 0.16 } },
      { code: 'FB', labelZh: '右边卫', pos: { x: 0.85, y: 0.175 } },
      { code: 'WM', labelZh: '左边前卫', pos: { x: 0.15, y: 0.315 } },
      { code: 'CM', labelZh: '左中前卫', pos: { x: 0.38, y: 0.305 } },
      { code: 'CM', labelZh: '右中前卫', pos: { x: 0.62, y: 0.305 } },
      { code: 'W', labelZh: '右边前卫', pos: { x: 0.85, y: 0.315 } },
      { code: 'DLF', labelZh: '左前锋', pos: { x: 0.38, y: 0.445 } },
      { code: 'CHF', labelZh: '右前锋', pos: { x: 0.62, y: 0.445 } },
    ],
  },

  '4-4-2-diamond': {
    id: '4-4-2-diamond',
    label: '4-4-2 菱形',
    shortTag: '中路过载',
    slots: [
      { code: 'GK', labelZh: '门将', pos: { x: 0.50, y: 0.06 }, isGk: true },
      { code: 'WB', labelZh: '左边卫', pos: { x: 0.14, y: 0.19 } },
      { code: 'BCB', labelZh: '左中卫', pos: { x: 0.38, y: 0.16 } },
      { code: 'CB', labelZh: '右中卫', pos: { x: 0.62, y: 0.16 } },
      { code: 'WB', labelZh: '右边卫', pos: { x: 0.86, y: 0.19 } },
      { code: 'DM', labelZh: '单后腰', pos: { x: 0.50, y: 0.245 } },
      { code: 'WCM', labelZh: '左中场', pos: { x: 0.29, y: 0.315 } },
      { code: 'CHM', labelZh: '右中场', pos: { x: 0.71, y: 0.315 } },
      { code: 'AP', labelZh: '前腰', pos: { x: 0.50, y: 0.38 } },
      { code: 'DLF', labelZh: '左前锋', pos: { x: 0.38, y: 0.455 } },
      { code: 'CHF', labelZh: '右前锋', pos: { x: 0.62, y: 0.455 } },
    ],
  },

  '3-5-2': {
    id: '3-5-2',
    label: '3-5-2',
    shortTag: '三中卫双锋',
    slots: [
      { code: 'GK', labelZh: '门将', pos: { x: 0.50, y: 0.06 }, isGk: true },
      { code: 'WCB', labelZh: '左中卫', pos: { x: 0.27, y: 0.165 } },
      { code: 'BCB', labelZh: '中后卫', pos: { x: 0.50, y: 0.15 } },
      { code: 'WCB', labelZh: '右中卫', pos: { x: 0.73, y: 0.165 } },
      { code: 'WB', labelZh: '左翼卫', pos: { x: 0.12, y: 0.30 } },
      { code: 'DLP', labelZh: '单后腰', pos: { x: 0.50, y: 0.25 } },
      { code: 'CM', labelZh: '左中前卫', pos: { x: 0.33, y: 0.335 } },
      { code: 'CHM', labelZh: '右中前卫', pos: { x: 0.67, y: 0.335 } },
      { code: 'WB', labelZh: '右翼卫', pos: { x: 0.88, y: 0.30 } },
      { code: 'TF', labelZh: '左前锋', pos: { x: 0.38, y: 0.45 } },
      { code: 'CHF', labelZh: '右前锋', pos: { x: 0.62, y: 0.45 } },
    ],
  },

  '5-3-2': {
    id: '5-3-2',
    label: '5-3-2',
    shortTag: '五卫防反',
    slots: [
      { code: 'LGK', labelZh: '门线门将', pos: { x: 0.50, y: 0.06 }, isGk: true },
      { code: 'HFB', labelZh: '左翼卫', pos: { x: 0.13, y: 0.19 } },
      { code: 'CWCB', labelZh: '左中卫', pos: { x: 0.31, y: 0.16 } },
      { code: 'CCB', labelZh: '中后卫', pos: { x: 0.50, y: 0.15 } },
      { code: 'CWCB', labelZh: '右中卫', pos: { x: 0.69, y: 0.16 } },
      { code: 'HFB', labelZh: '右翼卫', pos: { x: 0.87, y: 0.19 } },
      { code: 'CM', labelZh: '左中场', pos: { x: 0.32, y: 0.30 } },
      { code: 'SDM', labelZh: '后腰', pos: { x: 0.50, y: 0.27 } },
      { code: 'CM', labelZh: '右中场', pos: { x: 0.68, y: 0.30 } },
      { code: 'COCF', labelZh: '左前锋', pos: { x: 0.39, y: 0.44 } },
      { code: 'SOCF', labelZh: '右前锋', pos: { x: 0.61, y: 0.44 } },
    ],
  },

  '4-1-4-1': {
    id: '4-1-4-1',
    label: '4-1-4-1',
    shortTag: '紧缩防线',
    slots: [
      { code: 'GK', labelZh: '门将', pos: { x: 0.50, y: 0.06 }, isGk: true },
      { code: 'FB', labelZh: '左边卫', pos: { x: 0.15, y: 0.17 } },
      { code: 'CB', labelZh: '左中卫', pos: { x: 0.38, y: 0.155 } },
      { code: 'CB', labelZh: '右中卫', pos: { x: 0.62, y: 0.155 } },
      { code: 'FB', labelZh: '右边卫', pos: { x: 0.85, y: 0.17 } },
      { code: 'SDM', labelZh: '单后腰', pos: { x: 0.50, y: 0.245 } },
      { code: 'TWM', labelZh: '左边前卫', pos: { x: 0.15, y: 0.345 } },
      { code: 'PCM', labelZh: '左中前卫', pos: { x: 0.38, y: 0.34 } },
      { code: 'PCM', labelZh: '右中前卫', pos: { x: 0.62, y: 0.34 } },
      { code: 'TWM', labelZh: '右边前卫', pos: { x: 0.85, y: 0.345 } },
      { code: 'CFD', labelZh: '中锋', pos: { x: 0.50, y: 0.455 } },
    ],
  },

  '4-2-4': {
    id: '4-2-4',
    label: '4-2-4',
    shortTag: '双腰四锋',
    slots: [
      { code: 'BGK', labelZh: '出球门将', pos: { x: 0.50, y: 0.06 }, isGk: true },
      { code: 'WB', labelZh: '左边卫', pos: { x: 0.15, y: 0.175 } },
      { code: 'BCB', labelZh: '左中卫', pos: { x: 0.38, y: 0.16 } },
      { code: 'CB', labelZh: '右中卫', pos: { x: 0.62, y: 0.16 } },
      { code: 'WB', labelZh: '右边卫', pos: { x: 0.85, y: 0.175 } },
      { code: 'DLP', labelZh: '左后腰', pos: { x: 0.38, y: 0.275 } },
      { code: 'BBM', labelZh: '右后腰', pos: { x: 0.62, y: 0.275 } },
      { code: 'IF', labelZh: '左边锋', pos: { x: 0.14, y: 0.415 } },
      { code: 'DLF', labelZh: '左前锋', pos: { x: 0.39, y: 0.455 } },
      { code: 'CHF', labelZh: '右前锋', pos: { x: 0.61, y: 0.455 } },
      { code: 'W', labelZh: '右边锋', pos: { x: 0.86, y: 0.415 } },
    ],
  },
};

export const STATIC_FORMATION_LIST: StaticFormationTemplate[] = Object.values(STATIC_FORMATIONS);

export function buildStaticTokens(
  formationId: StaticFormationId,
  team: 'home' | 'away'
): StaticToken[] {
  const tpl = STATIC_FORMATIONS[formationId];
  return tpl.slots.map((slot, index) => ({
    id: `${team}-${index}`,
    team,
    index,
    code: slot.code,
    labelZh: slot.labelZh,
    isGk: slot.isGk,
    // Mirror Away neatly across both axes so Away attacks downward from top goal
    pos:
      team === 'home'
        ? { x: slot.pos.x, y: slot.pos.y }
        : { x: Number((1 - slot.pos.x).toFixed(3)), y: Number((1 - slot.pos.y).toFixed(3)) },
  }));
}
