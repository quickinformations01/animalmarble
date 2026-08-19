import React, { useEffect } from 'react';
import {
  Play,
  Pause,
  FastForward,
  Maximize2,
  Tv,
  Settings,
  Flame,
  SkipForward,
  Home,
  Activity,
  Terminal,
  Layers,
  Radio
} from 'lucide-react';
import { LevelConfig } from '../types/game';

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
  eliminations,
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
  const eliminatedCount = totalCount - survivorCount;

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if typing in an input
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

  // Clean cinematic overlay (minimal)
  if (isCinematic) {
    return (
      <div
        id="cinematic-hud-minimal"
        className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-4 font-mono text-[#94A3B8]"
      >
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3 bg-[#0A0B0E]/90 border border-[#1E2128] px-3 py-1.5 pointer-events-auto">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)] animate-pulse" />
            <span className="text-white font-bold text-xs uppercase tracking-tight">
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
          <div className="bg-[#0A0B0E]/90 border border-[#1E2128] px-3 py-1.5 text-xs">
            <span className="text-emerald-400 font-bold">{survivorCount}</span>
            <span className="text-[#64748B]"> / {totalCount} SURVIVORS</span>
          </div>
          <div className="bg-[#0A0B0E]/90 border border-[#1E2128] px-3 py-1.5 text-xs text-amber-400 font-bold">
            TIME_REMAINING: {timeRemaining}S
          </div>
        </div>
      </div>
    );
  }

  // High Density Telemetry HUD
  return (
    <div
      id="cinematic-hud-overlay"
      className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between font-mono text-[#94A3B8] select-none"
    >
      {/* High Density Header Bar */}
      <header className="h-12 border-b border-[#1E2128] flex items-center justify-between px-4 sm:px-6 bg-[#0F1117]/95 backdrop-blur-md pointer-events-auto">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)] animate-pulse" />
          <h1 className="text-white font-bold tracking-tight text-xs sm:text-sm uppercase">
            WORLD_WILD_SURVIVAL // AUTO-RUN_v4.02
          </h1>
          <span className="hidden md:inline-block px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] uppercase font-bold">
            PIPELINE_ACTIVE
          </span>
        </div>

        {/* Real-time Telemetry Metrics */}
        <div className="flex items-center gap-4 sm:gap-8 text-[11px]">
          <div className="flex flex-col">
            <span className="opacity-50 text-[9px] uppercase tracking-wider">LEVEL_ID</span>
            <span className="text-amber-400 font-bold">
              LVL_{level.levelNumber.toString().padStart(2, '0')}_{level.theme.slice(0, 8)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="opacity-50 text-[9px] uppercase tracking-wider">SURVIVAL_RATE</span>
            <span className="text-emerald-400 font-bold">{survivalRate}%</span>
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="opacity-50 text-[9px] uppercase tracking-wider">SEED_HASH</span>
            <span className="text-white font-bold">{seed.toString().slice(0, 8)}</span>
          </div>
          <div className="hidden md:flex flex-col">
            <span className="opacity-50 text-[9px] uppercase tracking-wider">TOUR_INDEX</span>
            <span className="text-white font-bold">#{tournamentNumber.toString().padStart(2, '0')}</span>
          </div>
        </div>
      </header>

      {/* Middle Floating High Density Telemetry Feeds */}
      <div className="flex-1 flex items-center justify-between p-4 sm:p-6 overflow-hidden pointer-events-none">
        {/* Left Side: Live Level Progression Queue & Telemetry */}
        <div className="hidden lg:flex flex-col w-56 border border-[#1E2128] bg-[#0A0B0E]/90 backdrop-blur-sm pointer-events-auto">
          <div className="p-2.5 border-b border-[#1E2128] bg-[#0F1117] flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[#64748B]">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3 h-3 text-emerald-400" />
              Level Pipeline
            </span>
            <span className="text-emerald-400">OK</span>
          </div>
          <div className="p-2 space-y-1 text-[10px]">
            {Array.from({ length: 6 }).map((_, i) => {
              const lvlNum = Math.max(1, level.levelNumber - 2 + i);
              const isCurrent = lvlNum === level.levelNumber;
              const isPast = lvlNum < level.levelNumber;
              return (
                <div
                  key={lvlNum}
                  className={`px-2.5 py-1 flex items-center justify-between border-l-2 text-[10px] ${
                    isCurrent
                      ? 'bg-amber-500/15 text-amber-400 border-amber-500 font-bold'
                      : isPast
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500'
                      : 'text-[#64748B] border-[#1E2128] opacity-60'
                  }`}
                >
                  <span className="w-4">{lvlNum.toString().padStart(2, '0')}</span>
                  <span className="truncate max-w-[90px]">
                    {isCurrent ? level.animals[0]?.type || 'BEAST' : `STAGE_${lvlNum}`}
                  </span>
                  <span className="font-bold text-[9px]">
                    {isCurrent ? 'RUN' : isPast ? 'OK' : 'QUE'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Elimination Log Terminal Feed */}
        <div className="flex flex-col gap-2 max-w-xs self-start lg:self-center ml-auto">
          {isFinalChase && (
            <div className="px-3 py-1.5 bg-rose-500/20 border border-rose-500 text-rose-400 text-xs font-bold uppercase tracking-wider flex items-center gap-2 animate-pulse shadow-[0_0_12px_rgba(239,68,68,0.3)]">
              <Flame className="w-4 h-4" />
              FINAL_CHASE // APEX_RUSH
            </div>
          )}

          <div className="border border-[#1E2128] bg-[#0A0B0E]/90 backdrop-blur-sm p-3 w-72 pointer-events-auto">
            <div className="flex items-center justify-between border-b border-[#1E2128] pb-1.5 mb-2 text-[10px] text-[#64748B] uppercase font-bold tracking-wider">
              <span className="flex items-center gap-1.5">
                <Terminal className="w-3 h-3 text-amber-400" />
                Live Incident Stream
              </span>
              <span className="text-rose-400">-{eliminatedCount}</span>
            </div>
            <div className="space-y-1.5 text-[10px]">
              {eliminations.length === 0 ? (
                <div className="text-[#475569] text-[9px] italic">&gt; ARENA_CLEAR // ALL_SYSTEMS_NOMINAL</div>
              ) : (
                eliminations.map(elm => (
                  <div key={elm.id} className="text-rose-400/90 leading-tight">
                    <span className="text-white font-bold">&gt; TARGET_LOST:</span> {elm.text}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Telemetry & Tactical Control Section */}
      <div className="flex flex-col pointer-events-auto">
        {/* Progress & Quick Stats Bar */}
        <div className="h-1 bg-[#1E2128] overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              isFinalChase ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="bg-[#0F1117]/95 backdrop-blur-md border-t border-[#1E2128] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Left Stats Indicator */}
          <div className="flex items-center gap-4 text-[11px]">
            <div className="flex items-center gap-2">
              <span className="text-[#64748B] text-[10px] uppercase font-bold">SURVIVORS:</span>
              <span className="text-emerald-400 font-bold text-sm">{survivorCount}</span>
              <span className="text-[#475569]">/ {totalCount}</span>
            </div>
            <div className="h-4 w-px bg-[#1E2128]" />
            <div className="flex items-center gap-2">
              <span className="text-[#64748B] text-[10px] uppercase font-bold">TIME_REMAINING:</span>
              <span className={`font-bold ${isFinalChase ? 'text-rose-400' : 'text-amber-400'}`}>
                {timeRemaining}S
              </span>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            {/* Speed Selector */}
            <div className="flex items-center bg-[#0A0B0E] border border-[#1E2128] p-0.5">
              {speedOptions.map(spd => (
                <button
                  key={spd}
                  onClick={() => onSpeedChange(spd)}
                  className={`px-2 py-0.5 text-[10px] font-bold transition ${
                    speed === spd
                      ? 'bg-amber-500 text-[#0A0B0E]'
                      : 'text-[#64748B] hover:text-white'
                  }`}
                >
                  {spd}X
                </button>
              ))}
            </div>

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

        {/* Terminal Command Status Footer Bar */}
        <footer className="h-6 bg-[#0A0B0E] border-t border-[#1E2128] flex items-center px-4 justify-between text-[9px] text-[#475569]">
          <div className="flex items-center gap-4">
            <span>SHORTCUTS: [SPACE] PAUSE • [S] SKIP • [C] CINEMATIC • [F] FULLSCREEN • [1-5] SPEED</span>
          </div>
          <div className="flex items-center gap-4 uppercase">
            <span className="text-[#64748B]">STATUS: EXECUTING</span>
            <span>ENGINE: v24.11.2-STABLE</span>
          </div>
        </footer>
      </div>
    </div>
  );
};
