import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, Globe, Flame, Sparkles } from 'lucide-react';
import { CountryData, TournamentStats } from '../types/game';
import { getOrCreateCountryBallTexture } from '../data/countries';

interface ChampionModalProps {
  champion: CountryData;
  stats: TournamentStats | null;
  mode?: string;
  onRestartNext?: () => void;
  onReturnMenu?: () => void;
}

export const ChampionModal: React.FC<ChampionModalProps> = ({
  champion,
  stats
}) => {
  useEffect(() => {
    // Quick festive victory burst
    confetti({
      particleCount: 70,
      spread: 70,
      origin: { y: 0.3 }
    });
  }, []);

  const flagTexture = getOrCreateCountryBallTexture(champion, 96);
  const flagUrl = flagTexture.toDataURL();

  return (
    <div
      id="winner-announcement-banner"
      className="absolute top-16 left-1/2 -translate-x-1/2 pointer-events-none z-40 flex items-center justify-center font-mono text-[#94A3B8] animate-in fade-in slide-in-from-top-4 duration-300"
    >
      <div className="flex items-center gap-4 px-6 py-3 bg-[#0F1117]/95 border-2 border-amber-400/80 shadow-[0_0_30px_rgba(245,158,11,0.25)] backdrop-blur-md">
        {/* Flag Icon */}
        <div className="relative flex-shrink-0">
          <img
            src={flagUrl}
            alt={champion.name}
            className="w-12 h-12 rounded-full border border-amber-400 p-0.5 bg-[#0A0B0E] shadow-md"
          />
        </div>

        {/* Text Details */}
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-400 uppercase tracking-widest">
            <Trophy className="w-3.5 h-3.5" />
            TOURNAMENT WINNER // SOLE SURVIVOR
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
            {champion.name}
          </h2>
          <div className="text-[10px] text-[#64748B] uppercase tracking-wider">
            {champion.continent} • SURVIVED ALL HAZARDS & PREDATORS
          </div>
        </div>

        <div className="hidden sm:flex flex-col items-end pl-4 border-l border-[#1E2128]">
          <span className="text-[9px] uppercase font-bold text-[#64748B]">NEXT RUN</span>
          <span className="text-xs font-bold text-emerald-400 mt-0.5 animate-pulse">AUTO-STARTING...</span>
        </div>
      </div>
    </div>
  );
};
