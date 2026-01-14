import { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../engine/GameEngine';
import { GameState } from '../types';

export function useGameEngine() {
  const [engine, setEngine] = useState<GameEngine | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);

  useEffect(() => {
    const newEngine = new GameEngine();
    setEngine(newEngine);

    const unsubscribe = newEngine.subscribe((state) => {
      // We might want to throttle this or only update specific parts if performance is an issue.
      // For MVP, updating state on every frame might be too much for React if we render complex UI.
      // But for the canvas, the engine handles it.
      // This state is mainly for UI (Score, Health, Game Over).
      setGameState({ ...state });
    });

    return () => {
      unsubscribe();
      newEngine.destroy();
    };
  }, []);

  return {
    engine,
    gameState,
  };
}
