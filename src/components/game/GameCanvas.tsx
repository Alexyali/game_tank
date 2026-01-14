import React, { useEffect, useRef } from 'react';
import { GameEngine } from '../../engine/GameEngine';
import { CanvasRenderer } from '../../engine/CanvasRenderer';
import { GAME_WIDTH, GAME_HEIGHT } from '../../utils/constants';

interface GameCanvasProps {
  engine: GameEngine | null;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ engine }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!engine || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fix for high DPI displays
    const dpr = window.devicePixelRatio || 1;
    canvas.width = GAME_WIDTH * dpr;
    canvas.height = GAME_HEIGHT * dpr;
    canvas.style.width = `${GAME_WIDTH}px`;
    canvas.style.height = `${GAME_HEIGHT}px`;
    ctx.scale(dpr, dpr);
    // Disable anti-aliasing for pixel art look
    ctx.imageSmoothingEnabled = false;

    const renderer = new CanvasRenderer(ctx, GAME_WIDTH, GAME_HEIGHT);
    engine.setRenderer(renderer);

    // Initial render
    renderer.render(engine['state']); // Access state directly for initial render or expose a getter

    return () => {
      engine.stop();
    };
  }, [engine]);

  return (
    <canvas
      ref={canvasRef}
      className="block" // Remove default inline display which adds bottom gap
      style={{
        backgroundColor: '#000000',
        imageRendering: 'pixelated',
      }}
    />
  );
};
