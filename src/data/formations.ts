import type { MatchFormat, PlayerToken } from '../types';
import { PITCH } from './presets';

export interface FormationSlot {
  number: string;
  role: string;
  /** Normalized x in [0, 1] across pitch width (0 = left touchline, 1 = right touchline) */
  nx: number;
  /** Normalized y in [0, 1] from bottom goal line (0 = own goal line, 0.5 = halfway line, 1 = opp goal line) */
  ny: number;
  isGk?: boolean;
}

export interface FormationPreset {
  id: string;
  label: string;
  format: MatchFormat;
  slots: FormationSlot[];
}

export const FORMATIONS: FormationPreset[] = [
  // ================= 11v11 =================
  {
    id: '4-3-3',
    label: '4-3-3',
    format: '11v11',
    slots: [
      { number: '1', role: 'GK', nx: 0.5, ny: 0.055, isGk: true },
      { number: '2', role: 'RB', nx: 0.84, ny: 0.21 },
      { number: '4', role: 'CB', nx: 0.62, ny: 0.175 },
      { number: '5', role: 'CB', nx: 0.38, ny: 0.175 },
      { number: '3', role: 'LB', nx: 0.16, ny: 0.21 },
      { number: '6', role: 'DM', nx: 0.5, ny: 0.305 },
      { number: '8', role: 'CM', nx: 0.68, ny: 0.38 },
      { number: '10', role: 'CM', nx: 0.32, ny: 0.38 },
      { number: '7', role: 'RW', nx: 0.81, ny: 0.435 },
      { number: '9', role: 'ST', nx: 0.5, ny: 0.428 },
      { number: '11', role: 'LW', nx: 0.19, ny: 0.435 },
    ],
  },
  {
    id: '4-2-3-1',
    label: '4-2-3-1',
    format: '11v11',
    slots: [
      { number: '1', role: 'GK', nx: 0.5, ny: 0.055, isGk: true },
      { number: '2', role: 'RB', nx: 0.84, ny: 0.195 },
      { number: '4', role: 'CB', nx: 0.62, ny: 0.165 },
      { number: '5', role: 'CB', nx: 0.38, ny: 0.165 },
      { number: '3', role: 'LB', nx: 0.16, ny: 0.195 },
      { number: '6', role: 'DM', nx: 0.38, ny: 0.29 },
      { number: '8', role: 'DM', nx: 0.62, ny: 0.29 },
      { number: '7', role: 'RW', nx: 0.81, ny: 0.375 },
      { number: '10', role: 'AM', nx: 0.5, ny: 0.355 },
      { number: '11', role: 'LW', nx: 0.19, ny: 0.375 },
      { number: '9', role: 'ST', nx: 0.5, ny: 0.428 },
    ],
  },
  {
    id: '4-4-2',
    label: '4-4-2',
    format: '11v11',
    slots: [
      { number: '1', role: 'GK', nx: 0.5, ny: 0.055, isGk: true },
      { number: '2', role: 'RB', nx: 0.84, ny: 0.195 },
      { number: '4', role: 'CB', nx: 0.62, ny: 0.165 },
      { number: '5', role: 'CB', nx: 0.38, ny: 0.165 },
      { number: '3', role: 'LB', nx: 0.16, ny: 0.195 },
      { number: '7', role: 'RM', nx: 0.84, ny: 0.34 },
      { number: '6', role: 'CM', nx: 0.61, ny: 0.325 },
      { number: '8', role: 'CM', nx: 0.39, ny: 0.325 },
      { number: '11', role: 'LM', nx: 0.16, ny: 0.34 },
      { number: '9', role: 'ST', nx: 0.62, ny: 0.435 },
      { number: '10', role: 'ST', nx: 0.38, ny: 0.435 },
    ],
  },
  {
    id: '3-5-2',
    label: '3-5-2',
    format: '11v11',
    slots: [
      { number: '1', role: 'GK', nx: 0.5, ny: 0.055, isGk: true },
      { number: '2', role: 'CB', nx: 0.74, ny: 0.175 },
      { number: '15', role: 'CB', nx: 0.5, ny: 0.155 },
      { number: '3', role: 'CB', nx: 0.26, ny: 0.175 },
      { number: '4', role: 'RWB', nx: 0.87, ny: 0.33 },
      { number: '6', role: 'DM', nx: 0.5, ny: 0.28 },
      { number: '8', role: 'CM', nx: 0.66, ny: 0.36 },
      { number: '10', role: 'CM', nx: 0.34, ny: 0.36 },
      { number: '5', role: 'LWB', nx: 0.13, ny: 0.33 },
      { number: '9', role: 'ST', nx: 0.62, ny: 0.435 },
      { number: '11', role: 'ST', nx: 0.38, ny: 0.435 },
    ],
  },
  {
    id: '3-4-3',
    label: '3-4-3',
    format: '11v11',
    slots: [
      { number: '1', role: 'GK', nx: 0.5, ny: 0.055, isGk: true },
      { number: '2', role: 'CB', nx: 0.74, ny: 0.175 },
      { number: '5', role: 'CB', nx: 0.5, ny: 0.155 },
      { number: '3', role: 'CB', nx: 0.26, ny: 0.175 },
      { number: '4', role: 'RWB', nx: 0.86, ny: 0.325 },
      { number: '8', role: 'CM', nx: 0.62, ny: 0.315 },
      { number: '6', role: 'CM', nx: 0.38, ny: 0.315 },
      { number: '12', role: 'LWB', nx: 0.14, ny: 0.325 },
      { number: '7', role: 'RW', nx: 0.78, ny: 0.43 },
      { number: '9', role: 'ST', nx: 0.5, ny: 0.428 },
      { number: '11', role: 'LW', nx: 0.22, ny: 0.43 },
    ],
  },
  {
    id: '5-3-2',
    label: '5-3-2',
    format: '11v11',
    slots: [
      { number: '1', role: 'GK', nx: 0.5, ny: 0.055, isGk: true },
      { number: '2', role: 'RWB', nx: 0.87, ny: 0.23 },
      { number: '4', role: 'CB', nx: 0.70, ny: 0.175 },
      { number: '5', role: 'CB', nx: 0.5, ny: 0.155 },
      { number: '3', role: 'CB', nx: 0.30, ny: 0.175 },
      { number: '12', role: 'LWB', nx: 0.13, ny: 0.23 },
      { number: '6', role: 'DM', nx: 0.5, ny: 0.30 },
      { number: '8', role: 'CM', nx: 0.69, ny: 0.355 },
      { number: '10', role: 'CM', nx: 0.31, ny: 0.355 },
      { number: '9', role: 'ST', nx: 0.62, ny: 0.435 },
      { number: '11', role: 'ST', nx: 0.38, ny: 0.435 },
    ],
  },
  {
    id: '4-1-4-1',
    label: '4-1-4-1',
    format: '11v11',
    slots: [
      { number: '1', role: 'GK', nx: 0.5, ny: 0.055, isGk: true },
      { number: '2', role: 'RB', nx: 0.84, ny: 0.195 },
      { number: '4', role: 'CB', nx: 0.62, ny: 0.165 },
      { number: '5', role: 'CB', nx: 0.38, ny: 0.165 },
      { number: '3', role: 'LB', nx: 0.16, ny: 0.195 },
      { number: '6', role: 'DM', nx: 0.5, ny: 0.275 },
      { number: '7', role: 'RM', nx: 0.84, ny: 0.38 },
      { number: '8', role: 'CM', nx: 0.62, ny: 0.37 },
      { number: '10', role: 'CM', nx: 0.38, ny: 0.37 },
      { number: '11', role: 'LM', nx: 0.16, ny: 0.38 },
      { number: '9', role: 'ST', nx: 0.5, ny: 0.435 },
    ],
  },
  {
    id: '4-4-2-diamond',
    label: '4-4-2 菱形',
    format: '11v11',
    slots: [
      { number: '1', role: 'GK', nx: 0.5, ny: 0.055, isGk: true },
      { number: '2', role: 'RB', nx: 0.85, ny: 0.205 },
      { number: '4', role: 'CB', nx: 0.62, ny: 0.165 },
      { number: '5', role: 'CB', nx: 0.38, ny: 0.165 },
      { number: '3', role: 'LB', nx: 0.15, ny: 0.205 },
      { number: '6', role: 'DM', nx: 0.5, ny: 0.265 },
      { number: '8', role: 'CM', nx: 0.72, ny: 0.335 },
      { number: '14', role: 'CM', nx: 0.28, ny: 0.335 },
      { number: '10', role: 'AM', nx: 0.5, ny: 0.40 },
      { number: '9', role: 'ST', nx: 0.62, ny: 0.435 },
      { number: '11', role: 'ST', nx: 0.38, ny: 0.435 },
    ],
  },

  // ================= 7v7 =================
  {
    id: '7-2-3-1',
    label: '2-3-1',
    format: '7v7',
    slots: [
      { number: '1', role: 'GK', nx: 0.5, ny: 0.06, isGk: true },
      { number: '4', role: 'CB', nx: 0.68, ny: 0.19 },
      { number: '5', role: 'CB', nx: 0.32, ny: 0.19 },
      { number: '7', role: 'RM', nx: 0.82, ny: 0.34 },
      { number: '8', role: 'CM', nx: 0.5, ny: 0.32 },
      { number: '11', role: 'LM', nx: 0.18, ny: 0.34 },
      { number: '9', role: 'ST', nx: 0.5, ny: 0.43 },
    ],
  },
  {
    id: '7-3-2-1',
    label: '3-2-1',
    format: '7v7',
    slots: [
      { number: '1', role: 'GK', nx: 0.5, ny: 0.06, isGk: true },
      { number: '2', role: 'RB', nx: 0.78, ny: 0.20 },
      { number: '5', role: 'CB', nx: 0.5, ny: 0.17 },
      { number: '3', role: 'LB', nx: 0.22, ny: 0.20 },
      { number: '8', role: 'CM', nx: 0.66, ny: 0.34 },
      { number: '10', role: 'CM', nx: 0.34, ny: 0.34 },
      { number: '9', role: 'ST', nx: 0.5, ny: 0.43 },
    ],
  },
  {
    id: '7-3-1-2',
    label: '3-1-2',
    format: '7v7',
    slots: [
      { number: '1', role: 'GK', nx: 0.5, ny: 0.06, isGk: true },
      { number: '2', role: 'RB', nx: 0.78, ny: 0.195 },
      { number: '5', role: 'CB', nx: 0.5, ny: 0.17 },
      { number: '3', role: 'LB', nx: 0.22, ny: 0.195 },
      { number: '6', role: 'CM', nx: 0.5, ny: 0.32 },
      { number: '9', role: 'ST', nx: 0.65, ny: 0.435 },
      { number: '11', role: 'ST', nx: 0.35, ny: 0.435 },
    ],
  },

  // ================= 5v5 =================
  {
    id: '5-1-2-1',
    label: '1-2-1 菱形',
    format: '5v5',
    slots: [
      { number: '1', role: 'GK', nx: 0.5, ny: 0.065, isGk: true },
      { number: '4', role: 'CB', nx: 0.5, ny: 0.20 },
      { number: '7', role: 'RW', nx: 0.78, ny: 0.33 },
      { number: '11', role: 'LW', nx: 0.22, ny: 0.33 },
      { number: '9', role: 'ST', nx: 0.5, ny: 0.43 },
    ],
  },
  {
    id: '5-2-2',
    label: '2-2 方形',
    format: '5v5',
    slots: [
      { number: '1', role: 'GK', nx: 0.5, ny: 0.065, isGk: true },
      { number: '4', role: 'CB', nx: 0.68, ny: 0.22 },
      { number: '5', role: 'CB', nx: 0.32, ny: 0.22 },
      { number: '9', role: 'ST', nx: 0.68, ny: 0.42 },
      { number: '10', role: 'ST', nx: 0.32, ny: 0.42 },
    ],
  },
];

export function getFormationsByFormat(format: MatchFormat): FormationPreset[] {
  return FORMATIONS.filter((f) => f.format === format);
}

export function getDefaultFormationId(format: MatchFormat): string {
  return getFormationsByFormat(format)[0].id;
}

/**
 * Generates vertical pitch PlayerTokens for a team.
 * - 'home' occupies the bottom half attacking UPWARD (y near FIELD_BOTTOM -> CY)
 * - 'away' occupies the top half attacking DOWNWARD (mirrored horizontally & vertically)
 */
export function buildTeamPlayers(
  team: 'home' | 'away',
  formationId: string,
  spreadFullPitch = false
): PlayerToken[] {
  const preset = FORMATIONS.find((f) => f.id === formationId) ?? FORMATIONS[0];
  const depthScale = spreadFullPitch ? 1.75 : 1.0;

  return preset.slots.map((slot, idx) => {
    const effectiveNy = Math.min(0.92, slot.ny * depthScale);
    const x =
      team === 'home'
        ? PITCH.FIELD_LEFT + slot.nx * PITCH.FIELD_W
        : PITCH.FIELD_LEFT + (1 - slot.nx) * PITCH.FIELD_W;

    const y =
      team === 'home'
        ? PITCH.FIELD_BOTTOM - effectiveNy * PITCH.FIELD_H
        : PITCH.FIELD_TOP + effectiveNy * PITCH.FIELD_H;

    return {
      id: `${team}-${idx + 1}-${slot.number}`,
      team,
      number: slot.number,
      role: slot.role,
      x: Math.round(x),
      y: Math.round(y),
      isGk: slot.isGk,
    };
  });
}
