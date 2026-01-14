import React from 'react';
import { GameState } from '../../types';

interface HUDProps {
  gameState: GameState | null;
}

export const HUD: React.FC<HUDProps> = ({ gameState }) => {
  if (!gameState) return null;

  return (
    <div className="flex justify-between items-center w-[1000px] mb-2 font-mono text-white">
      <div className="text-xl">
        SCORE: <span className="text-green-400">{gameState.score}</span>
      </div>
      <div className="text-xl flex items-center gap-1">
        HP:
        <div className="flex">
          {Array.from({ length: Math.max(0, gameState.playerHealth) }).map((_, i) => (
            <span key={i} className="text-red-500 text-2xl">♥</span>
          ))}
        </div>
      </div>
    </div>
  );
};
