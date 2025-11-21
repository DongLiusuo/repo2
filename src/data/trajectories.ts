import { TrajectoryDataset, TrajectoryPoint, TrajectoryTheme } from '../types/game';
import { GAME_BASE_HEIGHT, GAME_BASE_WIDTH } from '../utils/coordinateSystem';

const DURATION_SECONDS = 300;
const STEP = 0.1;
const THEMES: TrajectoryTheme[] = ['wave', 'spiral', 'zigzag', 'complex'];

const normalizeX = (value: number) => value / DURATION_SECONDS;
const toGameX = (normalized: number) => normalized * (GAME_BASE_WIDTH * 0.95);
const toGameY = (normalized: number) => {
  const clamped = Math.max(0, Math.min(1, normalized));
  return GAME_BASE_HEIGHT * 0.1 + clamped * (GAME_BASE_HEIGHT * 0.8);
};

const pushPoint = (points: TrajectoryPoint[], x: number, y: number, time: number) => {
  const previous = points.at(-1);
  const distance = previous
    ? (previous.distance ?? 0) + Math.hypot(x - previous.x, y - previous.y)
    : 0;

  points.push({
    time,
    x,
    y,
    distance,
  });
};

const generateWave = (): TrajectoryPoint[] => {
  const points: TrajectoryPoint[] = [];

  for (let time = 0; time <= DURATION_SECONDS; time += STEP) {
    const normalizedX = normalizeX(time);
    const normalizedY = 0.5 + 0.25 * Math.sin((time / 8) * Math.PI) + 0.05 * Math.cos(time / 3);
    pushPoint(points, toGameX(normalizedX), toGameY(normalizedY), time);
  }

  return points;
};

const generateSpiral = (): TrajectoryPoint[] => {
  const points: TrajectoryPoint[] = [];

  for (let time = 0; time <= DURATION_SECONDS; time += STEP) {
    const progress = time / DURATION_SECONDS;
    const angle = progress * Math.PI * 6;
    const radius = 0.15 + 0.2 * (1 - progress);

    const normalizedX = progress;
    const normalizedY = 0.5 + radius * Math.sin(angle);

    pushPoint(points, toGameX(normalizedX), toGameY(normalizedY), time);
  }

  return points;
};

const generateZigZag = (): TrajectoryPoint[] => {
  const points: TrajectoryPoint[] = [];
  const segmentDuration = 5;

  for (let time = 0; time <= DURATION_SECONDS; time += STEP) {
    const normalizedX = normalizeX(time);
    const segment = Math.floor(time / segmentDuration);
    const segmentProgress = (time % segmentDuration) / segmentDuration;

    const normalizedY = segment % 2 === 0
      ? 0.2 + segmentProgress * 0.6
      : 0.8 - segmentProgress * 0.6;

    pushPoint(points, toGameX(normalizedX), toGameY(normalizedY), time);
  }

  return points;
};

const generateComplex = (): TrajectoryPoint[] => {
  const points: TrajectoryPoint[] = [];

  for (let time = 0; time <= DURATION_SECONDS; time += STEP) {
    const normalizedX = normalizeX(time);
    const normalizedY = 0.5
      + 0.2 * Math.sin((time / 12) * Math.PI * 2)
      + 0.1 * Math.sin((time / 4) * Math.PI)
      + 0.05 * Math.cos(time / 2);

    pushPoint(points, toGameX(normalizedX), toGameY(normalizedY), time);
  }

  return points;
};

export const TRAJECTORY_DATASET: TrajectoryDataset = {
  wave: generateWave(),
  spiral: generateSpiral(),
  zigzag: generateZigZag(),
  complex: generateComplex(),
};

export const TRAJECTORY_THEMES = THEMES;
