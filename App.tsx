
import React, { useState } from 'react';
import GameCanvas from './components/GameCanvas';
import UIOverlay from './components/UIOverlay';
import { Keyboard, Rewind, Info, Volume2, VolumeX } from 'lucide-react';
import { musicEngine } from './utils/MusicEngine';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<'playing' | 'dead' | 'won'>('playing');
  const [gameKey, setGameKey] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  const handleRestart = () => {
    setGameState('playing');
    setGameKey(prev => prev + 1);
  };

  const toggleMute = () => {
    const muted = musicEngine.toggleMute();
    setIsMuted(muted);
    // Try to init if not already, as a click is a user gesture
    musicEngine.init(); 
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
      <header className="mb-6 text-center">
        <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-purple-500 mb-2" style={{ fontFamily: 'monospace' }}>
          CHRONO LEAP
        </h1>
        <p className="text-slate-400 text-sm md:text-base max-w-lg mx-auto">
          Experimental temporal traversal engine loaded.
        </p>
      </header>

      <main className="relative w-full max-w-[800px] aspect-[4/3]">
        <GameCanvas key={gameKey} onGameStateChange={setGameState} />
        <UIOverlay gameState={gameState} onRestart={handleRestart} />
        
        {/* Mute Button */}
        <button 
          onClick={toggleMute}
          className="absolute top-4 right-4 bg-black/50 p-2 rounded-full hover:bg-black/80 transition-colors text-white border border-white/20"
          title="Toggle Sound"
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </main>

      <footer className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-slate-400 text-xs md:text-sm">
        <div className="flex items-center gap-2 bg-slate-800 p-3 rounded-lg border border-slate-700">
          <Keyboard className="w-5 h-5 text-amber-400" />
          <span><strong className="text-white">A / D</strong> to Move</span>
        </div>
        <div className="flex items-center gap-2 bg-slate-800 p-3 rounded-lg border border-slate-700">
          <Keyboard className="w-5 h-5 text-amber-400" />
          <span><strong className="text-white">SPACE</strong> to Jump</span>
        </div>
        <div className="flex items-center gap-2 bg-slate-800 p-3 rounded-lg border border-slate-700 col-span-2 md:col-span-2">
          <Rewind className="w-5 h-5 text-amber-400" />
          <span>Hold <strong className="text-white">SHIFT</strong> to Reverse Time</span>
        </div>
      </footer>
      
      <div className="mt-4 text-slate-600 text-xs flex items-center gap-1">
         <Info className="w-3 h-3" />
         <span>Tip: If you fall or hit spikes, hold Shift immediately to try again. Audio requires interaction to start.</span>
      </div>
    </div>
  );
};

export default App;
