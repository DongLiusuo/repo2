export type TrajectoryTheme = 'wave' | 'spiral' | 'zigzag' | 'complex';

export interface Point2D {
  x: number;
  y: number;
}

export interface TrajectoryPoint extends Point2D {
  time: number;
  distance?: number;
}

export type TrajectoryDataset = Record<TrajectoryTheme, TrajectoryPoint[]>;

export interface Viewport {
  width: number;
  height: number;
  scale: number;
}

export interface GameState {
  currentTime: number;
  userTrajectory: TrajectoryPoint[];
  guidelines: TrajectoryDataset;
  viewport: Viewport;
}

export type GameAction =
  | { type: 'ADVANCE_TIME'; delta: number }
  | { type: 'SET_VIEWPORT'; viewport: Viewport }
  | { type: 'RESET_USER_TRAJECTORY' };
