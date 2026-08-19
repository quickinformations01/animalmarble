import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  Maximize2,
  Tv,
  Settings,
  Flame,
  SkipForward,
  Home,
  Volume2,
  VolumeX,
  Music
} from 'lucide-react';
import { LevelConfig } from '../types/game';
import { soundEngine } from '../engine/audio';

interface CinematicHudProps {
  level: LevelConfig;
  survivorCount: number;
  totalCount: number;
  tournamentNumber: number;
  seed: number;
  timeRemaining: number;
  speed: number;
  isPaused: boolean;
  isFinalChase: boolean;
  isCinematic: boolean;
  eliminations: { id: string; text: string; time: number }[];
  onSpeedChange: (speed: number) => void;
  onTogglePause: () => void;
  onSkipLevel: () => void;
  onStopToMenu: () => void;
  onToggleCinematic: () => void;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
}

export const CinematicHud: React.FC<CinematicHudProps> = ({
  level,
  survivorCount,
  totalCount,
  tournamentNumber,
  seed,
  timeRemaining,
  speed,
  isPaused,
  isFinalChase,
  isCinematic,
  onSpeedChange,
  onTogglePause,
  onSkipLevel,
  onStopToMenu,
  onToggleCinematic,
  onToggleFullscreen,
  onOpenSettings
}) => {
  const speedOptions = [0.5, 1.0, 2.0, 4.0, 8.0];
  const progressPct = Math.max(0, Math.min(100, (timeRemaining / level.duration) * 100));
  const survivalRate = ((survivorCount / Math.max(1, totalCount)) * 100).toFixed(1);

  const [soundOn, setSoundOn] = useState<boolean>(soundEngine.isSoundOn());
  const [musicOn, setMusicOn] = useState<boolean>(soundEngine.isMusicOn());

  const handleToggleSound = () => {
    const next = soundEngine.toggleSound();
    setSoundOn(next);
  };

  const handleToggleMusic = () => {
    const next = soundEngine.toggleMusic();
    setMusicOn(next);
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === 'Space') {
        e.preventDefault();
        onTogglePause();
      } else if (e.key === 's' || e.key === 'S') {
        onSkipLevel();
      } else if (e.key === 'c' || e.key === 'C') {
        onToggleCinematic();
      } else if (e.key === 'f' || e.key === 'F') {
        onToggleFullscreen();
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleMusic();
      } else if (e.key === '1') {
        onSpeedChange(0.5);
      } else if (e.key === '2') {
        onSpeedChange(1.0);
      } else if (e.key === '3') {
        onSpeedChange(2.0);
      } else if (e.key === '4') {
        onSpeedChange(4.0);
      } else if (e.key === '5') {
        onSpeedChange(8.0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onTogglePause, onSkipLevel, onToggleCinematic, onToggleFullscreen, onSpeedChange]);

  // Clean cinematic overlay (minimal mode)
  if (isCinematic) {
    return (
      <div
        id="cinematic-hud-minimal"
        className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-3 sm:p-4 font-mono text-[#94A3B8]"
      >
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2 bg-[#0A0B0E]/90 border border-[#1E2128] px-3 py-1.5 pointer-events-auto">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)] animate-pulse" />
            <span className="text-white font-bold text-[11px] sm:text-xs uppercase tracking-tight">
              WORLD_WILD_SURVIVAL // LVL_{level.levelNumber.toString().padStart(2, '0')}
            </span>
          </div>
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              onClick={onToggleCinematic}
              className="bg-[#0F1117] hover:bg-[#1E2128] border border-[#1E2128] text-white px-2.5 py-1 text-xs uppercase font-bold transition"
            >
              [C] EXIT CINEMATIC
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between w-full">
          <div className="bg-[#0A0B0E]/90 border border-[#1E2128] px-3 py-1 text-xs">
            <span className="text-emerald-400 font-bold">{survivorCount}</span>
            <span className="text-[#64748B]"> / {totalCount} SURVIVORS</span>
          </div>
          <div className="bg-[#0A0B0E]/90 border border-[#1E2128] px-3 py-1 text-xs text-amber-400 font-bold">
            TIME: {timeRemaining}S
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      id="cinematic-hud-overlay"
      className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between font-mono text-[#94A3B8] select-none"
    >
      {/* Sleek Top Telemetry Bar */}
      <header className="h-11 sm:h-12 border-b border-[#1E2128] flex items-center justify-between px-3 sm:px-6 bg-[#0F1117]/95 backdrop-blur-md pointer-events-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)] animate-pulse" />
          <h1 className="text-white font-bold tracking-tight text-xs sm:text-sm uppercase">
            WORLD_WILD_SURVIVAL
          </h1>
          <span className="hidden sm:inline-block text-[#64748B] text-xs">
            // STAGE {level.levelNumber}
          </span>
        </div>

        {/* Real-time Telemetry Metrics */}
        <div className="flex items-center gap-3 sm:gap-6 text-[10px] sm:text-[11px]">
          <div className="flex flex-col">
            <span className="opacity-50 text-[8px] sm:text-[9px] uppercase tracking-wider">BIOME</span>
            <span className="text-amber-400 font-bold uppercase truncate max-w-[90px] sm:max-w-none">
              {level.theme.replace('_', ' ')}
            </span>
          </div>
          {level.weather && (
            <div className="hidden sm:flex flex-col">
              <span className="opacity-50 text-[8px] sm:text-[9px] uppercase tracking-wider">WEATHER</span>
              <span className="text-cyan-400 font-bold uppercase truncate">
                {level.weather.replace('_', ' ')}
              </span>
            </div>
          )}
          <div className="flex flex-col">
            <span className="opacity-50 text-[8px] sm:text-[9px] uppercase tracking-wider">SURVIVAL</span>
            <span className="text-emerald-400 font-bold">{survivalRate}%</span>
          </div>
          <div className="hidden md:flex flex-col">
            <span className="opacity-50 text-[9px] uppercase tracking-wider">TOUR</span>
            <span className="text-white font-bold">#{tournamentNumber.toString().padStart(2, '0')}</span>
          </div>
        </div>
      </header>

      {/* Middle Arena Notice (Final Chase alert only, no blocking boxes) */}
      <div className="flex-1 flex flex-col items-center justify-start pt-3 pointer-events-none">
        {isFinalChase && (
          <div className="px-3.5 py-1 bg-rose-500/20 border border-rose-500 text-rose-400 text-xs font-bold uppercase tracking-wider flex items-center gap-2 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.35)] backdrop-blur-sm">
            <Flame className="w-4 h-4 text-rose-400" />
            FINAL CHASE // APEX RUSH
          </div>
        )}
      </div>

      {/* Bottom Telemetry & Responsive Control Section */}
      <div className="flex flex-col pointer-events-auto">
        {/* Progress Timeline Bar */}
        <div className="h-1 bg-[#1E2128] overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              isFinalChase ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="bg-[#0F1117]/95 backdrop-blur-md border-t border-[#1E2128] px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          {/* Left Stats Indicator */}
          <div className="flex items-center gap-3 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="text-[#64748B] text-[10px] uppercase font-bold">SURVIVORS:</span>
              <span className="text-emerald-400 font-bold text-sm">{survivorCount}</span>
              <span className="text-[#475569]">/{totalCount}</span>
            </div>
            <div className="h-3.5 w-px bg-[#1E2128]" />
            <div className="flex items-center gap-1.5">
              <span className="text-[#64748B] text-[10px] uppercase font-bold">TIME:</span>
              <span className={`font-bold ${isFinalChase ? 'text-rose-400' : 'text-amber-400'}`}>
                {timeRemaining}S
              </span>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Speed Selector */}
            <div className="flex items-center bg-[#0A0B0E] border border-[#1E2128] p-0.5">
              {speedOptions.map(spd => (
                <button
                  key={spd}
                  onClick={() => onSpeedChange(spd)}
                  className={`px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold transition ${
                    speed === spd
                      ? 'bg-amber-500 text-[#0A0B0E]'
                      : 'text-[#64748B] hover:text-white'
                  }`}
                >
                  {spd}X
                </button>
              ))}
            </div>

            {/* Music Full Sound Toggle */}
            <button
              id="btn-toggle-music"
              onClick={handleToggleMusic}
              className={`p-1.5 border transition ${
                musicOn
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                  : 'bg-[#0A0B0E] border-[#1E2128] text-[#64748B] hover:text-white'
              }`}
              title={musicOn ? 'Mute Music [M]' : 'Unmute Music [M]'}
            >
              <Music className="w-3.5 h-3.5" />
            </button>

            {/* Sound FX Toggle */}
            <button
              id="btn-toggle-sound"
              onClick={handleToggleSound}
              className={`p-1.5 border transition ${
                soundOn
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                  : 'bg-[#0A0B0E] border-[#1E2128] text-[#64748B] hover:text-white'
              }`}
              title={soundOn ? 'Mute SFX' : 'Unmute SFX'}
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            {/* Pause / Resume Button */}
            <button
              id="btn-toggle-pause"
              onClick={onTogglePause}
              className={`p-1.5 border transition ${
                isPaused
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                  : 'bg-[#0A0B0E] border-[#1E2128] text-white hover:bg-[#1E2128]'
              }`}
              title={isPaused ? 'Resume [SPACE]' : 'Pause [SPACE]'}
            >
              {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
            </button>

            {/* Skip Level Button */}
            <button
              id="btn-skip-level"
              onClick={onSkipLevel}
              className="p-1.5 bg-[#0A0B0E] border border-[#1E2128] text-white hover:bg-[#1E2128] transition"
              title="Skip Level [S]"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            {/* Cinematic Mode Toggle */}
            <button
              id="btn-toggle-cinematic"
              onClick={onToggleCinematic}
              className="p-1.5 bg-[#0A0B0E] border border-[#1E2128] text-[#94A3B8] hover:text-white transition"
              title="Toggle Cinematic Mode [C]"
            >
              <Tv className="w-3.5 h-3.5" />
            </button>

            {/* Fullscreen Toggle */}
            <button
              id="btn-toggle-fullscreen"
              onClick={onToggleFullscreen}
              className="p-1.5 bg-[#0A0B0E] border border-[#1E2128] text-[#94A3B8] hover:text-white transition"
              title="Fullscreen [F]"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>

            {/* Settings Modal */}
            <button
              id="btn-settings-hud"
              onClick={onOpenSettings}
              className="p-1.5 bg-[#0A0B0E] border border-[#1E2128] text-[#94A3B8] hover:text-white transition"
              title="Simulation Config"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>

            {/* Stop / Return to Menu */}
            <button
              id="btn-return-menu"
              onClick={onStopToMenu}
              className="p-1.5 bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 transition"
              title="Return to Menu"
            >
              <Home className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Responsive Footer Shortcut Bar */}
        <footer className="hidden sm:flex h-5 bg-[#0A0B0E] border-t border-[#1E2128] items-center px-4 justify-between text-[9px] text-[#475569]">
          <div className="flex items-center gap-3">
            <span>SHORTCUTS: [SPACE] PAUSE • [S] SKIP • [M] MUSIC • [C] CINEMATIC • [F] FULLSCREEN</span>
          </div>
          <div className="flex items-center gap-3 uppercase">
            <span className="text-[#64748B]">STATUS: EXECUTING</span>
            <span>ENDLESS ENGINE</span>
          </div>
        </footer>
      </div>
    </div>
  );
};
