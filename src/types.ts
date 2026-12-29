export type TeamSide = 'home' | 'away' | 'neutral';

export type MatchFormat = '11v11' | '7v7' | '5v5';

export type PitchView = 'full' | 'top-half' | 'bottom-half';

export type PitchTheme = 'classic' | 'night' | 'whiteboard';

export type TeamVisibility = 'both' | 'home' | 'away';

export type ToolType =
  | 'select'
  | 'arrow'
  | 'dashed-arrow'
  | 'curved-arrow'
  | 'wavy-arrow'
  | 'zone-rect'
  | 'zone-ellipse'
  | 'freehand'
  | 'text';

export interface Point {
  x: number;
  y: number;
}

export interface TeamKit {
  name: string;
  fill: string;
  stroke: string;
  text: string;
  gkFill: string;
  gkStroke: string;
  gkText: string;
}

export interface PlayerToken {
  id: string;
  team: TeamSide;
  number: string;
  role: string;
  name?: string;
  x: number;
  y: number;
  isGk?: boolean;
  customColor?: string;
  customTextColor?: string;
}

export type PropKind = 'cone-yellow' | 'cone-red' | 'cone-blue' | 'wall';

export interface PitchProp {
  id: string;
  kind: PropKind;
  x: number;
  y: number;
}

export type DrawingItem =
  | {
      id: string;
      type: 'arrow' | 'dashed-arrow' | 'wavy-arrow';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      color: string;
      strokeWidth: number;
    }
  | {
      id: string;
      type: 'curved-arrow';
      x1: number;
      y1: number;
      cx: number;
      cy: number;
      x2: number;
      y2: number;
      color: string;
      strokeWidth: number;
    }
  | {
      id: string;
      type: 'zone-rect' | 'zone-ellipse';
      x: number;
      y: number;
      width: number;
      height: number;
      color: string;
      strokeWidth: number;
    }
  | {
      id: string;
      type: 'freehand';
      points: Point[];
      color: string;
      strokeWidth: number;
    }
  | {
      id: string;
      type: 'text';
      x: number;
      y: number;
      text: string;
      color: string;
      fontSize: number;
    };

export interface BoardSnapshot {
  players: PlayerToken[];
  ball: Point;
  showBall: boolean;
  props: PitchProp[];
  drawings: DrawingItem[];
}

export interface SavedTactic {
  id: string;
  title: string;
  updatedAt: number;
  matchFormat: MatchFormat;
  homeFormation: string;
  awayFormation: string;
  pitchView: PitchView;
  pitchTheme: PitchTheme;
  teamVisibility: TeamVisibility;
  showZones: boolean;
  homeKit: TeamKit;
  awayKit: TeamKit;
  snapshot: BoardSnapshot;
}

export type SelectedEntity =
  | { kind: 'player'; id: string }
  | { kind: 'prop'; id: string }
  | { kind: 'drawing'; id: string }
  | { kind: 'ball' }
  | null;
