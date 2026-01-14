import React from 'react';

interface StartScreenProps {
  onStart: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  return (
    <div className="absolute inset-0 bg-black flex flex-col items-center justify-center text-white z-20">
      <h1 className="text-5xl font-bold mb-8 text-green-500 font-mono tracking-widest text-center">
        TANK<br/>BATTLE
      </h1>

      <div className="mb-8 text-center text-zinc-400 font-mono text-sm">
        <p className="mb-2">Defend your base (★)</p>
        <p className="mb-2">Destroy enemy base (☠)</p>
        <p>Use WASD/Arrows to Move • SPACE to Shoot</p>
      </div>

      <button
        onClick={onStart}
        className="px-8 py-4 bg-green-600 hover:bg-green-500 border-4 border-green-800 text-white font-mono text-xl uppercase tracking-widest transition-all hover:scale-105 active:scale-95 animate-pulse"
      >
        START GAME
      </button>
    </div>
  );
};
