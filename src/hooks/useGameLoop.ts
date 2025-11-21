import { useEffect, useRef } from 'react';

type Callback = (deltaTime: number) => void;

export function useGameLoop(callback: Callback, fps: number = 60): void {
  const requestRef = useRef<number>();
  const previousTimeRef = useRef<number>();
  const interval = 1000 / fps;

  const animate = (time: number) => {
    if (previousTimeRef.current !== undefined) {
      const delta = time - previousTimeRef.current;

      if (delta >= interval) {
        callback(delta / 1000);
        previousTimeRef.current = time;
      }
    } else {
      previousTimeRef.current = time;
    }

    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [callback, fps]);
}
