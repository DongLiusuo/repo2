import { createContext, useContext, useMemo, useReducer } from 'react';
import type { ReactNode } from 'react';

import type { GameAction, GameState, TrajectoryPoint } from '../types/game';
import { TRAJECTORY_DATASET } from '../data/trajectories';
import { GAME_BASE_HEIGHT, GAME_BASE_WIDTH, createViewport } from '../utils/coordinateSystem';

export const GAME_DURATION_SECONDS = 300;
const USER_START_X = 20;
const USER_START_Y = GAME_BASE_HEIGHT / 2;
const USER_MAX_X = GAME_BASE_WIDTH * 0.95;

type GameContextValue = {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  duration: number;
};

const GameContext = createContext<GameContextValue | null>(null);

const createInitialState = (): GameState => {
  const width = typeof window !== 'undefined' ? window.innerWidth : GAME_BASE_WIDTH;
  const height = typeof window !== 'undefined' ? window.innerHeight : GAME_BASE_HEIGHT;

  return {
    currentTime: 0,
    userTrajectory: [
      {
        time: 0,
        x: USER_START_X,
        y: USER_START_Y,
        distance: 0,
      },
    ],
    guidelines: TRAJECTORY_DATASET,
    viewport: createViewport(width, height),
  };
};

const reducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case 'ADVANCE_TIME': {
      const nextTime = Math.min(state.currentTime + action.delta, GAME_DURATION_SECONDS);

      if (nextTime === state.currentTime) {
        return state;
      }

      const progress = nextTime / GAME_DURATION_SECONDS;
      const targetX = USER_START_X + progress * (USER_MAX_X - USER_START_X);
      const previousPoint = state.userTrajectory[state.userTrajectory.length - 1] ?? state.userTrajectory[0];
      const segmentDistance = Math.hypot(targetX - previousPoint.x, USER_START_Y - previousPoint.y);

      const nextPoint: TrajectoryPoint = {
        time: nextTime,
        x: targetX,
        y: USER_START_Y,
        distance: (previousPoint.distance ?? 0) + segmentDistance,
      };

      return {
        ...state,
        currentTime: nextTime,
        userTrajectory: [...state.userTrajectory, nextPoint],
      };
    }

    case 'SET_VIEWPORT':
      return {
        ...state,
        viewport: action.viewport,
      };

    case 'RESET_USER_TRAJECTORY':
      return createInitialState();

    default:
      return state;
  }
};

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);

  const value = useMemo(
    () => ({ state, dispatch, duration: GAME_DURATION_SECONDS }),
    [state],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGameContext = () => {
  const context = useContext(GameContext);

  if (!context) {
    throw new Error('useGameContext must be used within GameProvider');
  }

  return context;
};
