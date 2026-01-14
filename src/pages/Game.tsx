import React from 'react';
import { GameCanvas } from '../components/game/GameCanvas';
import { HUD } from '../components/game/HUD';
import { GameOverScreen } from '../components/game/GameOverScreen';
import { StartScreen } from '../components/game/StartScreen';
import { useGameEngine } from '../hooks/useGameEngine';

export const Game: React.FC = () => {
  const { engine, gameState } = useGameEngine();

  const handleStart = () => {
    engine?.start();
  };

  const handleRestart = () => {
    engine?.restart();
  };

  return (
    <div className="min-h-screen bg-zinc-900 flex flex-col items-center justify-center p-4">
      <h1 className="text-3xl text-green-500 font-mono mb-6 tracking-widest font-bold border-b-2 border-green-500 pb-2">
        TANK BATTLE
      </h1>

      <div className="relative flex flex-col items-center">
        <HUD gameState={gameState} />

        <div
          className="relative border-4 border-green-800 shadow-2xl shadow-green-900/20 box-content"
          style={{ width: 1000, height: 500 }}
        >
          <GameCanvas engine={engine} />

          {!gameState?.isGameStarted && (
             <StartScreen onStart={handleStart} />
          )}

          {gameState?.isGameOver && (
            <GameOverScreen
                score={gameState.score}
                onRestart={handleRestart}
                isGameWon={gameState.isGameWon}
            />
          )}
        </div>

        <div className="mt-8 flex gap-6 justify-center w-[1000px]">
            <button
              onClick={(e) => {
                e.currentTarget.blur(); // Remove focus to prevent Space key from triggering click again
                if (gameState?.isPaused) {
                    engine?.resume();
                } else {
                    engine?.pause();
                }
              }}
              disabled={!gameState?.isGameStarted || gameState?.isGameOver}
              className="px-8 py-3 bg-green-900 text-green-100 font-mono text-lg border-2 border-green-600 hover:bg-green-800 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex-1"
            >
              {gameState?.isPaused ? 'RESUME GAME' : 'PAUSE GAME'}
            </button>
             <button
              onClick={(e) => {
                e.currentTarget.blur(); // Remove focus to prevent Space key from triggering click again
                handleRestart();
              }}
              disabled={!gameState?.isGameStarted}
              className="px-8 py-3 bg-zinc-800 text-zinc-100 font-mono text-lg border-2 border-zinc-600 hover:bg-zinc-700 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex-1"
            >
              RESTART
            </button>
        </div>

        <div className="mt-4 text-zinc-500 font-mono text-sm text-center">
          <p>Controls: WASD / Arrows to Move • SPACE to Shoot</p>
        </div>
      </div>
    </div>
  );
};
