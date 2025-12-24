
import React from 'react';
import { MorphState } from '../constants';

interface OverlayUIProps {
  currentState: MorphState;
  onToggle: () => void;
}

export const OverlayUI: React.FC<OverlayUIProps> = ({ currentState, onToggle }) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 md:p-12 z-10">
      <header className="flex justify-between items-start animate-[fadeIn_1s_ease-out]">
        <div className="flex flex-col">
          <h1 className="text-4xl md:text-6xl font-cinzel tracking-[0.1em] text-[#d4af37] drop-shadow-[0_2px_10px_rgba(212,175,55,0.3)]">
            ARIX
          </h1>
          <p className="text-xs md:text-sm tracking-[0.3em] uppercase text-[#fffaf0]/80 font-medium mt-2">
            Signature Serenity
          </p>
        </div>
        <div className="hidden md:block text-right">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#d4af37]">PRIVATE COLLECTION</p>
          <div className="w-full h-[1px] bg-[#d4af37]/20 my-1" />
          <p className="text-[10px] uppercase tracking-widest text-[#fffaf0]/40">Soft Construct</p>
        </div>
      </header>

      {currentState === MorphState.SCATTERED && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center transition-all duration-700">
           <p className="text-[#f4e1a1] font-cinzel text-xl md:text-2xl animate-pulse tracking-[0.4em] uppercase opacity-70">
            Celestial Warmth
          </p>
        </div>
      )}

      <footer className="flex flex-col md:flex-row justify-between items-end gap-6 pointer-events-auto">
        <div className="max-w-xs space-y-2 mb-4 md:mb-0">
          <h2 className="text-[#d4af37] font-cinzel text-xl uppercase tracking-wider">
            {currentState === MorphState.TREE_SHAPE ? 'Grand Synthesis' : 'Deconstructed'}
          </h2>
          <p className="text-[#fffaf0]/70 text-[11px] font-normal leading-relaxed">
            {currentState === MorphState.TREE_SHAPE 
              ? 'An elegant fusion of moss emerald, warm ruby, and champagne gold forming a monolithic festive spire.'
              : 'The structural core dissolved into a gentle nebula of warm fragments and soft light.'}
          </p>
        </div>

        <button 
          onClick={onToggle}
          className="group relative px-10 py-4 bg-white/5 border border-[#d4af37]/40 backdrop-blur-md overflow-hidden transition-all hover:border-[#d4af37] hover:bg-white/10 active:scale-95"
        >
          <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 bg-gradient-to-r from-transparent via-[#d4af37]/20 to-transparent" />
          <span className="relative text-[#d4af37] font-cinzel text-sm font-bold tracking-[0.2em] uppercase">
            {currentState === MorphState.TREE_SHAPE ? 'Dissolve' : 'Assemble'}
          </span>
        </button>
      </footer>

      <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-[#d4af37]/20" />
      <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-[#d4af37]/20" />
      <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-[#d4af37]/20" />
      <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-[#d4af37]/20" />
    </div>
  );
};
