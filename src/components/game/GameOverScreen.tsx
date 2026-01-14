import React from 'react';

interface GameOverScreenProps {
  score: number;
  onRestart: () => void;
  isGameWon?: boolean;
}

export const GameOverScreen: React.FC<GameOverScreenProps> = ({ score, onRestart, isGameWon }) => {
  return (
    <div className="absolute inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center text-white z-10">
      <h2 className={`text-4xl font-bold mb-4 ${isGameWon ? 'text-green-500' : 'text-red-500'} font-mono tracking-widest`}>
        {isGameWon ? 'VICTORY!' : 'GAME OVER'}
      </h2>
      <p className="text-xl mb-8 font-mono">FINAL SCORE: {score}</p>
      <button
        onClick={onRestart}
        className="px-6 py-3 bg-green-700 hover:bg-green-600 border-2 border-green-400 text-white font-mono uppercase tracking-wider transition-colors"
      >
        Restart Game
      </button>
    </div>
  );
};
