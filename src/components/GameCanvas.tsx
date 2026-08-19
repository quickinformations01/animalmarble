import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../engine/gameEngine';
import { GameState, LevelConfig, TournamentStats, CountryData, CountryBall } from '../types/game';
import { CinematicHud } from './CinematicHud';
import { LevelAnnouncement } from './LevelAnnouncement';
import { ChampionModal } from './ChampionModal';
import { HistoryModal } from './HistoryModal';
import { SettingsModal } from './SettingsModal';
import { StartScreen } from './StartScreen';
import { soundEngine } from '../engine/audio';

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

    // ResizeObserver for canvas resolution matching container 16:9
    const handleResize = () => {
      if (!containerRef.current || !canvasRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasRef.current.width = Math.round(rect.width * dpr);
      canvasRef.current.height = Math.round(rect.height * dpr);
    };

    const ro = new ResizeObserver(handleResize);
    if (containerRef.current) ro.observe(containerRef.current);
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
      clearInterval(ticker);
      engine.stopToMenu();
    };
  }, []);

  const handleStart = (mode: 'FULL_WORLD' | 'MARATHON' | 'QUICK_RACE' | 'CHAOS', customSeed?: number) => {
    setChampion(null);
    setLatestEliminations([]);
    engineRef.current?.startTournament(mode, customSeed);
  };

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    engineRef.current?.setSpeed(newSpeed);
  };

  const handleTogglePause = () => {
    engineRef.current?.togglePause();
  };

  const handleSkipLevel = () => {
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

  return (
    <div
      ref={containerRef}
      id="world-wild-survival-container"
      className="relative w-full h-full min-h-[600px] flex items-center justify-center bg-[#050507] overflow-hidden select-none font-mono text-[#94A3B8]"
    >
      {/* Primary Simulation Canvas */}
      <canvas
        ref={canvasRef}
        id="survival-game-canvas"
        className="w-full h-full object-contain block"
      />

      {/* Main Menu Overlay */}
      {gameState === 'MENU' && (
        <StartScreen
          onStart={handleStart}
          onOpenHistory={() => setShowHistory(true)}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {/* Broadcast Cinematic HUD (Visible during gameplay) */}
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

      {/* Champion Victory Podium Modal */}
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
    </div>
  );
};
