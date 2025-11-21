import { Point2D, Viewport } from '../types/game';

export const GAME_BASE_WIDTH = 1920;
export const GAME_BASE_HEIGHT = 1080;

export const createViewport = (width: number, height: number): Viewport => {
  const safeWidth = Math.max(width, 1);
  const safeHeight = Math.max(height, 1);
  const scale = Math.min(safeWidth / GAME_BASE_WIDTH, safeHeight / GAME_BASE_HEIGHT);

  return {
    width: safeWidth,
    height: safeHeight,
    scale: scale || 1,
  };
};

const getOffset = (viewport: Viewport) => {
  const scaledWidth = GAME_BASE_WIDTH * viewport.scale;
  const scaledHeight = GAME_BASE_HEIGHT * viewport.scale;

  return {
    x: (viewport.width - scaledWidth) / 2,
    y: (viewport.height - scaledHeight) / 2,
  };
};

export const toScreenPoint = (point: Point2D, viewport: Viewport): Point2D => {
  const offset = getOffset(viewport);

  return {
    x: point.x * viewport.scale + offset.x,
    y: point.y * viewport.scale + offset.y,
  };
};

export const toGamePoint = (point: Point2D, viewport: Viewport): Point2D => {
  const offset = getOffset(viewport);

  return {
    x: (point.x - offset.x) / viewport.scale,
    y: (point.y - offset.y) / viewport.scale,
  };
};

export const clampToBounds = (point: Point2D): Point2D => ({
  x: Math.max(0, Math.min(GAME_BASE_WIDTH, point.x)),
  y: Math.max(0, Math.min(GAME_BASE_HEIGHT, point.y)),
});

export const calculateDistance = (from: Point2D, to: Point2D): number => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return Math.sqrt(dx * dx + dy * dy);
};

export const normalizePoint = (point: Point2D): Point2D => ({
  x: point.x / GAME_BASE_WIDTH,
  y: point.y / GAME_BASE_HEIGHT,
});

export const denormalizePoint = (point: Point2D): Point2D => ({
  x: point.x * GAME_BASE_WIDTH,
  y: point.y * GAME_BASE_HEIGHT,
});
