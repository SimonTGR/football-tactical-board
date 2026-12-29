import type { MatchFormat, PitchTheme, TeamKit } from '../types';

// Normalized FIFA vertical pitch coordinates (1m = 10 SVG units)
export const PITCH = {
  WIDTH: 768,
  HEIGHT: 1162,
  FIELD_LEFT: 44,
  FIELD_RIGHT: 724,
  FIELD_TOP: 56,
  FIELD_BOTTOM: 1106,
  FIELD_W: 680,
  FIELD_H: 1050,
  CX: 384,
  CY: 581,
  CENTER_RADIUS: 91.5,
  PENALTY_W: 403.2,
  PENALTY_H: 165,
  GOAL_AREA_W: 183.2,
  GOAL_AREA_H: 55,
  PENALTY_SPOT_OFFSET: 110,
  GOAL_W: 73.2,
  GOAL_DEPTH: 26,
} as const;

export interface ThemePalette {
  id: PitchTheme;
  label: string;
  apronBg: string;
  turfLight: string;
  turfDark: string;
  lineColor: string;
  netColor: string;
  zoneLineColor: string;
  zoneLabelColor: string;
  outerBorder: string;
  exportBg: string;
}

export const PITCH_THEMES: Record<PitchTheme, ThemePalette> = {
  classic: {
    id: 'classic',
    label: '经典绿茵',
    apronBg: '#1F5F32',
    turfLight: '#2F8747',
    turfDark: '#28783E',
    lineColor: 'rgba(255, 255, 255, 0.92)',
    netColor: 'rgba(255, 255, 255, 0.42)',
    zoneLineColor: 'rgba(255, 255, 255, 0.26)',
    zoneLabelColor: 'rgba(255, 255, 255, 0.45)',
    outerBorder: 'rgba(255, 255, 255, 0.14)',
    exportBg: '#143D21',
  },
  night: {
    id: 'night',
    label: '深翠夜战',
    apronBg: '#0E291C',
    turfLight: '#18442E',
    turfDark: '#133825',
    lineColor: 'rgba(226, 252, 239, 0.85)',
    netColor: 'rgba(167, 243, 208, 0.35)',
    zoneLineColor: 'rgba(110, 231, 183, 0.22)',
    zoneLabelColor: 'rgba(167, 243, 208, 0.45)',
    outerBorder: 'rgba(167, 243, 208, 0.16)',
    exportBg: '#0A1E15',
  },
  whiteboard: {
    id: 'whiteboard',
    label: '极简白板',
    apronBg: '#E6EFEA',
    turfLight: '#F4F8F6',
    turfDark: '#ECF3EF',
    lineColor: '#1E5B37',
    netColor: 'rgba(30, 91, 55, 0.35)',
    zoneLineColor: 'rgba(30, 91, 55, 0.20)',
    zoneLabelColor: 'rgba(30, 91, 55, 0.45)',
    outerBorder: 'rgba(30, 91, 55, 0.22)',
    exportBg: '#DCE8E1',
  },
};

export const KIT_PRESETS: TeamKit[] = [
  {
    name: '经典白',
    fill: '#FFFFFF',
    stroke: '#0F172A',
    text: '#0F172A',
    gkFill: '#FACC15',
    gkStroke: '#1E293B',
    gkText: '#0F172A',
  },
  {
    name: '曜石黑',
    fill: '#1E293B',
    stroke: '#F8FAFC',
    text: '#FFFFFF',
    gkFill: '#34D399',
    gkStroke: '#064E3B',
    gkText: '#022C22',
  },
  {
    name: '进攻红',
    fill: '#DC2626',
    stroke: '#FEE2E2',
    text: '#FFFFFF',
    gkFill: '#0F172A',
    gkStroke: '#F8FAFC',
    gkText: '#FFFFFF',
  },
  {
    name: '皇家蓝',
    fill: '#2563EB',
    stroke: '#DBEAFE',
    text: '#FFFFFF',
    gkFill: '#FB923C',
    gkStroke: '#431407',
    gkText: '#FFFFFF',
  },
  {
    name: '天际蓝',
    fill: '#38BDF8',
    stroke: '#0C4A6E',
    text: '#082F49',
    gkFill: '#A855F7',
    gkStroke: '#FAF5FF',
    gkText: '#FFFFFF',
  },
  {
    name: '桑巴黄',
    fill: '#FACC15',
    stroke: '#166534',
    text: '#14532D',
    gkFill: '#1D4ED8',
    gkStroke: '#DBEAFE',
    gkText: '#FFFFFF',
  },
  {
    name: '橙衣军',
    fill: '#F97316',
    stroke: '#FFF7ED',
    text: '#FFFFFF',
    gkFill: '#1E293B',
    gkStroke: '#F8FAFC',
    gkText: '#FFFFFF',
  },
  {
    name: '紫罗兰',
    fill: '#7C3AED',
    stroke: '#EDE9FE',
    text: '#FFFFFF',
    gkFill: '#FDE047',
    gkStroke: '#422006',
    gkText: '#422006',
  },
  {
    name: '森林绿',
    fill: '#059669',
    stroke: '#ECFDF5',
    text: '#FFFFFF',
    gkFill: '#F43F5E',
    gkStroke: '#FFF1F2',
    gkText: '#FFFFFF',
  },
  {
    name: '酒红色',
    fill: '#881337',
    stroke: '#FFE4E6',
    text: '#FFFFFF',
    gkFill: '#38BDF8',
    gkStroke: '#082F49',
    gkText: '#082F49',
  },
];

export const DRAWING_COLORS = [
  { name: '战术亮黄', value: '#FACC15' },
  { name: '进攻红', value: '#EF4444' },
  { name: '天青蓝', value: '#38BDF8' },
  { name: '纯白', value: '#FFFFFF' },
  { name: '活力橙', value: '#FB923C' },
  { name: '荧光紫', value: '#C084FC' },
] as const;

export const NEUTRAL_TOKEN_COLORS = [
  { name: '红背心', fill: '#EF4444', text: '#FFFFFF' },
  { name: '黄背心', fill: '#FACC15', text: '#0F172A' },
  { name: '蓝背心', fill: '#3B82F6', text: '#FFFFFF' },
  { name: '紫背心', fill: '#9333EA', text: '#FFFFFF' },
  { name: '橙背心', fill: '#F97316', text: '#FFFFFF' },
  { name: '青背心', fill: '#06B6D4', text: '#083344' },
] as const;

export const MATCH_FORMAT_LABELS: Record<MatchFormat, string> = {
  '11v11': '11人制',
  '7v7': '7人制',
  '5v5': '5人制',
};

export const COMMON_ROLES = [
  'GK', 'CB', 'LB', 'RB', 'LWB', 'RWB', 'WB',
  'DM', 'CM', 'LM', 'RM', 'AM', 'LW', 'RW', 'CF', 'ST',
];
