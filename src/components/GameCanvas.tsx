import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../engine/gameEngine';
import { GameState, LevelConfig, TournamentStats, CountryData } from '../types/game';
import { CinematicHud } from './CinematicHud';
import { LevelAnnouncement } from './LevelAnnouncement';
import { ChampionModal } from './ChampionModal';
import { HistoryModal } from './HistoryModal';
import { SettingsModal } from './SettingsModal';
import { StartScreen } from './StartScreen';
import { soundEngine } from '../engine/audio';
import { RotateCw } from 'lucide-react';

export const GameCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  // React UI State mirror
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [currentLevel, setCurrentLevel] = useState<LevelConfig | null>(null);
  const [survivorCount, setSurvivorCount] = useState<number>(195);
  const [totalInitialCount, setTotalInitialCount] = useState<number>(195);
  const [champion, setChampion] = useState<CountryData | null>(null);
  const [currentStats, setCurrentStats] = useState<TournamentStats | null>(null);
  const [latestEliminations, setLatestEliminations] = useState<{ id: string; text: string; time: number }[]>([]);
  const [speed, setSpeed] = useState<number>(1.0);
  const [isCinematic, setIsCinematic] = useState<boolean>(false);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [timeRemaining, setTimeRemaining] = useState<number>(30);
  const [isPortraitMobile, setIsPortraitMobile] = useState<boolean>(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Initialize Game Engine with reactive callbacks
    const engine = new GameEngine({
      onStateChange: (state) => setGameState(state),
      onLevelChange: (level, survivors, total) => {
        setCurrentLevel(level);
        setSurvivorCount(survivors);
        setTotalInitialCount(total);
        setTimeRemaining(level.duration);
      },
      onChampion: (champ, stats) => {
        setChampion(champ);
        setCurrentStats(stats);
      },
      onStatsUpdate: (stats) => setCurrentStats(stats),
      onElimination: (ball, animalName) => {
        setSurvivorCount(prev => Math.max(0, prev - 1));
        const item = {
          id: `${ball.id}_${Date.now()}`,
          text: `${ball.country.name} was caught by ${animalName}`,
          time: Date.now()
        };
        setLatestEliminations(prev => [item, ...prev.slice(0, 3)]);
      }
    });

    engine.bindCanvas(canvasRef.current);
    engineRef.current = engine;

    // ResizeObserver for canvas resolution matching container dynamically
    const handleResize = () => {
      if (!containerRef.current || !canvasRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasRef.current.width = Math.round(rect.width * dpr);
      canvasRef.current.height = Math.round(rect.height * dpr);

      // Check portrait mobile
      setIsPortraitMobile(window.innerHeight > window.innerWidth && window.innerWidth < 768);
    };

    const ro = new ResizeObserver(handleResize);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', handleResize);
    handleResize();

    // Auto-boot into endless automated level-by-level simulation on load
    engine.startTournament('FULL_WORLD');

    // Periodic time remaining update ticker
    const ticker = setInterval(() => {
      if (engineRef.current && (engineRef.current.state === 'PLAYING' || engineRef.current.state === 'FINAL_CHASE')) {
        setTimeRemaining(Math.max(0, Math.ceil(engineRef.current.levelTimeRemaining)));
      }
    }, 200);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', handleResize);
      clearInterval(ticker);
      engine.stopToMenu();
    };
  }, []);

  const handleStart = (mode: 'FULL_WORLD' | 'MARATHON' | 'QUICK_RACE' | 'CHAOS', customSeed?: number) => {
    setChampion(null);
    setLatestEliminations([]);
    soundEngine.initCtx();
    soundEngine.startBackgroundMusic();
    engineRef.current?.startTournament(mode, customSeed);
  };

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    engineRef.current?.setSpeed(newSpeed);
  };

  const handleTogglePause = () => {
    soundEngine.initCtx();
    engineRef.current?.togglePause();
  };

  const handleSkipLevel = () => {
    soundEngine.initCtx();
    engineRef.current?.skipToNextLevel();
  };

  const handleStopToMenu = () => {
    engineRef.current?.stopToMenu();
    setGameState('MENU');
    setChampion(null);
  };

  const handleToggleCinematic = () => {
    const next = !isCinematic;
    setIsCinematic(next);
    engineRef.current?.toggleCinematic();
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleContainerInteraction = () => {
    // Unlock and play full sound audio on any click/touch
    soundEngine.initCtx();
    if (soundEngine.isMusicOn()) {
      soundEngine.startBackgroundMusic();
    }
  };

  return (
    <div
      ref={containerRef}
      id="world-wild-survival-container"
      onClick={handleContainerInteraction}
      onTouchStart={handleContainerInteraction}
      className="relative w-full h-full min-h-0 flex items-center justify-center bg-[#050507] overflow-hidden select-none font-mono text-[#94A3B8]"
    >
      {/* Primary Horizontal Simulation Canvas */}
      <canvas
        ref={canvasRef}
        id="survival-game-canvas"
        className="w-full h-full block"
      />

      {/* Main Menu Overlay */}
      {gameState === 'MENU' && (
        <StartScreen
          onStart={handleStart}
          onOpenHistory={() => setShowHistory(true)}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {/* Broadcast Cinematic HUD (Visible during gameplay, no pipeline/stream boxes) */}
      {gameState !== 'MENU' && currentLevel && (
        <CinematicHud
          level={currentLevel}
          survivorCount={survivorCount}
          totalCount={totalInitialCount}
          tournamentNumber={engineRef.current?.tournamentNumber || 1}
          seed={engineRef.current?.seed || 0}
          timeRemaining={timeRemaining}
          speed={speed}
          isPaused={gameState === 'PAUSED'}
          isFinalChase={gameState === 'FINAL_CHASE'}
          isCinematic={isCinematic}
          eliminations={latestEliminations}
          onSpeedChange={handleSpeedChange}
          onTogglePause={handleTogglePause}
          onSkipLevel={handleSkipLevel}
          onStopToMenu={handleStopToMenu}
          onToggleCinematic={handleToggleCinematic}
          onToggleFullscreen={handleToggleFullscreen}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {/* Level Intro & Complete Banner Announcement */}
      {(gameState === 'LEVEL_INTRO' || gameState === 'LEVEL_COMPLETE') && currentLevel && (
        <LevelAnnouncement
          state={gameState}
          level={currentLevel}
          survivorCount={survivorCount}
        />
      )}

      {/* Champion Victory Announcement Banner */}
      {gameState === 'CHAMPION' && champion && (
        <ChampionModal
          champion={champion}
          stats={currentStats}
          mode={engineRef.current?.mode || 'FULL_WORLD'}
          onRestartNext={() => handleStart(engineRef.current?.mode || 'FULL_WORLD')}
          onReturnMenu={handleStopToMenu}
        />
      )}

      {/* History Modal */}
      {showHistory && (
        <HistoryModal onClose={() => setShowHistory(false)} />
      )}

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}

      {/* Mobile Landscape Recommendation Banner */}
      {isPortraitMobile && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-30 px-3 py-1 bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] uppercase font-bold flex items-center gap-1.5 backdrop-blur-md pointer-events-none animate-pulse">
          <RotateCw className="w-3 h-3 animate-spin" />
          Rotate Device to Horizontal Landscape for Best View
        </div>
      )}
    </div>
  );
};
