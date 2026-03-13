import React from 'react';
import { RotateCcw, PartyPopper, Skull } from 'lucide-react';

interface UIOverlayProps {
  gameState: 'playing' | 'dead' | 'won';
  onRestart?: () => void;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ gameState, onRestart }) => {
  if (gameState === 'playing') return null;

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-slate-800 p-8 rounded-2xl border-2 border-slate-600 shadow-2xl text-center max-w-md">
        {gameState === 'dead' && (
          <>
            <div className="flex justify-center mb-4">
               <Skull className="w-16 h-16 text-rose-500 animate-pulse" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Timeline Severed</h2>
            <p className="text-slate-400 mb-6">You have met your demise. But time is fluid...</p>
            <div className="flex items-center justify-center gap-2 text-amber-400 font-mono text-lg font-bold border-2 border-amber-400/30 bg-amber-400/10 p-3 rounded-lg animate-bounce">
                <RotateCcw className="w-5 h-5" />
                <span>HOLD 'SHIFT' TO REWIND</span>
            </div>
          </>
        )}

        {gameState === 'won' && (
          <>
            <div className="flex justify-center mb-4">
                <PartyPopper className="w-16 h-16 text-emerald-500 animate-bounce" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Anomaly Secured</h2>
            <p className="text-slate-400 mb-6">You have reached the extraction point.</p>
            <button 
                onClick={onRestart}
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded transition-colors"
            >
                Play Again
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default UIOverlay;