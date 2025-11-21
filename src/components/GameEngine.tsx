import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Application, Graphics } from 'pixi.js';

import { useGameLoop } from '../hooks/useGameLoop';
import { useGameContext, GAME_DURATION_SECONDS } from '../context/GameContext';
import { GAME_BASE_HEIGHT, GAME_BASE_WIDTH, createViewport } from '../utils/coordinateSystem';
import { TRAJECTORY_THEMES } from '../data/trajectories';
import type { TrajectoryTheme } from '../types/game';

const THEME_COLORS: Record<TrajectoryTheme, number> = {
  wave: 0x4caf50,
  spiral: 0xff9800,
  zigzag: 0x03a9f4,
  complex: 0xce93d8,
};

const THEME_LABELS: Record<TrajectoryTheme, string> = {
  wave: '波形',
  spiral: '螺旋',
  zigzag: '锯齿',
  complex: '复合',
};

const getOffsets = (width: number, height: number, scale: number) => ({
  x: (width - GAME_BASE_WIDTH * scale) / 2,
  y: (height - GAME_BASE_HEIGHT * scale) / 2,
});

export function GameEngine() {
  const { state, dispatch } = useGameContext();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const appRef = useRef<Application | null>(null);
  const guidelineLayerRef = useRef<Graphics | null>(null);
  const userLayerRef = useRef<Graphics | null>(null);

  useEffect(() => {
    if (!containerRef.current || appRef.current) {
      return;
    }

    const app = new Application();

    const init = async () => {
      await app.init({
        backgroundColor: 0x000000,
        width: containerRef.current?.clientWidth ?? window.innerWidth,
        height: containerRef.current?.clientHeight ?? window.innerHeight,
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
      });

      app.ticker.maxFPS = 60;
      containerRef.current?.appendChild(app.canvas);
      guidelineLayerRef.current = new Graphics();
      userLayerRef.current = new Graphics();
      app.stage.addChild(guidelineLayerRef.current);
      app.stage.addChild(userLayerRef.current);
      appRef.current = app;
    };

    init();

    return () => {
      app.destroy(true, { children: true });
      appRef.current = null;
      guidelineLayerRef.current = null;
      userLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (!appRef.current) {
        return;
      }

      const width = containerRef.current?.clientWidth ?? window.innerWidth;
      const height = containerRef.current?.clientHeight ?? window.innerHeight;
      appRef.current.renderer.resize(width, height);
      dispatch({ type: 'SET_VIEWPORT', viewport: createViewport(width, height) });
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, [dispatch]);

  const drawGuidelines = useCallback(() => {
    const graphics = guidelineLayerRef.current;
    if (!graphics) {
      return;
    }

    graphics.clear();
    const { scale, width, height } = state.viewport;
    const offsets = getOffsets(width, height, scale);

    TRAJECTORY_THEMES.forEach((theme) => {
      const points = state.guidelines[theme];
      if (!points || points.length < 2) {
        return;
      }

      graphics.moveTo(
        points[0].x * scale + offsets.x,
        points[0].y * scale + offsets.y,
      );

      for (let i = 1; i < points.length; i++) {
        const point = points[i];
        graphics.lineTo(point.x * scale + offsets.x, point.y * scale + offsets.y);
      }

      graphics.stroke({ width: 2, color: THEME_COLORS[theme], alpha: 0.5 });
    });
  }, [state.guidelines, state.viewport]);

  const drawUserTrajectory = useCallback(() => {
    const graphics = userLayerRef.current;
    if (!graphics || state.userTrajectory.length < 2) {
      return;
    }

    graphics.clear();
    const { scale, width, height } = state.viewport;
    const offsets = getOffsets(width, height, scale);

    const firstPoint = state.userTrajectory[0];
    graphics.moveTo(
      firstPoint.x * scale + offsets.x,
      firstPoint.y * scale + offsets.y,
    );

    for (let i = 1; i < state.userTrajectory.length; i++) {
      const point = state.userTrajectory[i];
      graphics.lineTo(point.x * scale + offsets.x, point.y * scale + offsets.y);
    }

    graphics.stroke({ width: 3, color: 0xffffff, alpha: 0.9 });
  }, [state.userTrajectory, state.viewport]);

  useEffect(() => {
    drawGuidelines();
  }, [drawGuidelines]);

  useEffect(() => {
    drawUserTrajectory();
  }, [drawUserTrajectory]);

  const handleGameLoop = useCallback(
    (deltaTime: number) => {
      if (state.currentTime >= GAME_DURATION_SECONDS) {
        return;
      }

      dispatch({ type: 'ADVANCE_TIME', delta: deltaTime });
    },
    [dispatch, state.currentTime],
  );

  useGameLoop(handleGameLoop, 60);

  const lastPoint = state.userTrajectory[state.userTrajectory.length - 1];
  const trajectoryPreview = useMemo(() => {
    return TRAJECTORY_THEMES.map((theme) => {
      const points = state.guidelines[theme];
      return {
        theme,
        totalPoints: points.length,
        start: points[0],
      };
    });
  }, [state.guidelines]);

  return (
    <div className="game-root">
      <div ref={containerRef} className="game-canvas" />

      <div className="game-overlay">
        <div className="overlay-section">
          <p>时间: {state.currentTime.toFixed(2)}s / {GAME_DURATION_SECONDS}s</p>
          <p>记录点数: {state.userTrajectory.length}</p>
          <p>累计距离: {lastPoint?.distance?.toFixed(2) ?? '0'}px</p>
        </div>

        <div className="overlay-section">
          <p className="overlay-heading">指导线路点</p>
          {trajectoryPreview.map((item) => (
            <div key={item.theme} className="theme-row">
              <span
                className="theme-color"
                style={{ backgroundColor: `#${THEME_COLORS[item.theme].toString(16).padStart(6, '0')}` }}
              />
              <span className="theme-name">{THEME_LABELS[item.theme]}</span>
              <span className="theme-info">
                {item.totalPoints} 点 · 起点 ({Math.round(item.start.x)}, {Math.round(item.start.y)})
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
