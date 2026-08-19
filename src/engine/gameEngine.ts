import {
  Animal,
  CameraState,
  CountryBall,
  CountryData,
  GameMode,
  GameState,
  LevelConfig,
  Particle,
  TournamentStats
} from '../types/game';
import { ALL_195_COUNTRIES } from '../data/countries';
import { generateLevel } from './levelGenerator';
import { updatePhysics } from './physics';
import { updateAnimalAI } from './animalAi';
import { createCamera, updateCamera, triggerCameraShake } from './camera';
import { renderGame } from './renderer';
import { soundEngine } from './audio';
import { WeatherState, createWeatherState, updateWeather } from './weather';

export interface GameEngineCallbacks {
  onStateChange: (state: GameState) => void;
  onLevelChange: (level: LevelConfig, survivorsCount: number, totalCount: number) => void;
  onChampion: (champion: CountryData, stats: TournamentStats) => void;
  onStatsUpdate: (stats: TournamentStats) => void;
  onElimination: (ball: CountryBall, animalName: string) => void;
}

export class GameEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private animFrameId: number | null = null;
  private lastTimestamp: number = 0;

  // Game Configuration & State
  public state: GameState = 'MENU';
  public mode: GameMode = 'FULL_WORLD';
  public tournamentNumber: number = 1;
  public seed: number = Date.now();
  public currentLevelNumber: number = 1;
  public speedMultiplier: number = 1.0;
  public isCinematic: boolean = false;

  // Level & Physics Entities
  public currentLevel: LevelConfig | null = null;
  public countryBalls: CountryBall[] = [];
  public particles: Particle[] = [];
  public weather: WeatherState | null = null;
  public camera: CameraState = createCamera();
  public levelTimeRemaining: number = 30;
  public levelTotalDuration: number = 30;
  public stateTimer: number = 0;

  // Stats & Callbacks
  public stats: TournamentStats;
  private callbacks: GameEngineCallbacks;

  constructor(callbacks: GameEngineCallbacks) {
    this.callbacks = callbacks;
    this.stats = this.createInitialStats();
  }

  private createInitialStats(): TournamentStats {
    return {
      tournamentNumber: this.tournamentNumber,
      seed: this.seed,
      mode: this.mode,
      startTime: Date.now(),
      totalLevels: 1,
      initialCountriesCount: 195,
      eliminationsByAnimal: {},
      eliminationLog: []
    };
  }

  public bindCanvas(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  public startTournament(mode: GameMode = 'FULL_WORLD', customSeed?: number) {
    this.mode = mode;
    this.seed = customSeed || Math.floor(Math.random() * 100000000);
    this.currentLevelNumber = 1;
    this.stats = this.createInitialStats();

    // Start background music loop
    soundEngine.startBackgroundMusic();

    // Determine initial ball count
    const pool = mode === 'QUICK_RACE' ? ALL_195_COUNTRIES.slice(0, 40) : ALL_195_COUNTRIES;
    this.stats.initialCountriesCount = pool.length;

    // Generate Level 1
    this.currentLevel = generateLevel(1, this.seed, pool.length, mode);
    this.levelTotalDuration = this.currentLevel.duration;
    this.levelTimeRemaining = this.currentLevel.duration;

    // Spawn Initial Country Balls
    this.countryBalls = this.spawnBalls(pool, this.currentLevel);
    this.particles = [];
    this.weather = createWeatherState(this.currentLevel);
    this.camera = createCamera();

    // Immediately play with seamless physics
    this.setState('PLAYING');

    this.callbacks.onLevelChange(
      this.currentLevel,
      this.countryBalls.length,
      this.stats.initialCountriesCount
    );

    this.startLoop();
  }

  private spawnBalls(countries: CountryData[], level: LevelConfig): CountryBall[] {
    const balls: CountryBall[] = [];
    const sz = level.spawnZone;
    const cols = Math.ceil(Math.sqrt(countries.length * 1.5));
    const spacingX = sz.width / Math.max(1, cols);
    const spacingY = 22;

    for (let i = 0; i < countries.length; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const bx = sz.x + col * spacingX + (Math.random() - 0.5) * 8;
      const by = sz.y + row * spacingY + (Math.random() - 0.5) * 8;

      const mass = 1.0 + (Math.random() - 0.5) * 0.15;
      const restitution = 0.76 + (Math.random() - 0.5) * 0.08;
      const friction = 0.992 + (Math.random() - 0.5) * 0.005;

      balls.push({
        id: countries[i].id,
        country: countries[i],
        x: bx,
        y: by,
        vx: (Math.random() - 0.5) * 60 + 50,
        vy: (Math.random() - 0.5) * 40 + 30,
        radius: 14.5,
        mass,
        restitution,
        friction,
        isAlive: true,
        isEscaped: false,
        trail: [],
        highlight: false,
        stuckTimer: 0,
        color: countries[i].colors[0] || '#ffffff'
      });
    }

    return balls;
  }

  public setSpeed(multiplier: number) {
    this.speedMultiplier = multiplier;
  }

  public togglePause() {
    if (this.state === 'PAUSED') {
      this.setState('PLAYING');
    } else if (this.state === 'PLAYING' || this.state === 'FINAL_CHASE') {
      this.setState('PAUSED');
    }
  }

  public toggleCinematic() {
    this.isCinematic = !this.isCinematic;
  }

  public skipToNextLevel() {
    if (this.state === 'PLAYING' || this.state === 'FINAL_CHASE') {
      this.finishCurrentLevel();
    }
  }

  public stopToMenu() {
    this.setState('MENU');
    soundEngine.stopBackgroundMusic();
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  private setState(newState: GameState) {
    this.state = newState;
    this.stateTimer = 0;
    this.callbacks.onStateChange(newState);
  }

  private startLoop() {
    if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
    this.lastTimestamp = performance.now();

    const loop = (timestamp: number) => {
      const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.1);
      this.lastTimestamp = timestamp;

      this.update(dt);
      this.render();

      if (this.state !== 'MENU') {
        this.animFrameId = requestAnimationFrame(loop);
      }
    };

    this.animFrameId = requestAnimationFrame(loop);
  }

  private update(dt: number) {
    if (this.state === 'PAUSED' || !this.currentLevel) return;

    this.stateTimer += dt;
    const viewW = this.canvas?.width || 1440;
    const viewH = this.canvas?.height || 900;
    const elapsedLevelTime = Math.max(0, this.levelTotalDuration - this.levelTimeRemaining);

    switch (this.state) {
      case 'PLAYING':
      case 'FINAL_CHASE': {
        this.levelTimeRemaining -= dt * this.speedMultiplier;

        // Trigger final rush if time is running low
        if (this.state === 'PLAYING' && this.levelTimeRemaining <= 8) {
          this.setState('FINAL_CHASE');
          triggerCameraShake(this.camera, 4);
        }

        // Update Physics & Collisions
        updatePhysics(
          this.countryBalls,
          this.currentLevel,
          this.particles,
          dt,
          this.speedMultiplier
        );

        // Update Wildlife AI (Predators & Interval Entry Neutral Animals)
        updateAnimalAI(
          this.currentLevel.animals,
          this.countryBalls,
          this.currentLevel,
          this.particles,
          dt,
          this.speedMultiplier,
          elapsedLevelTime
        );

        // Update Dynamic Weather System
        if (this.weather) {
          updateWeather(
            this.weather,
            this.currentLevel.worldWidth,
            this.currentLevel.worldHeight,
            dt * this.speedMultiplier,
            performance.now()
          );
        }

        // Check Survivors
        const activeBalls = this.countryBalls.filter(b => b.isAlive);
        const aliveAndUnescaped = activeBalls.filter(b => !b.isEscaped);

        // Track Eliminations
        for (const b of this.countryBalls) {
          if (!b.isAlive && b.eliminatedAtLevel === this.currentLevel.levelNumber && !b.highlight) {
            b.highlight = true;
            const animalName = b.eliminatedBy || 'The Wild';
            this.stats.eliminationsByAnimal[animalName] =
              (this.stats.eliminationsByAnimal[animalName] || 0) + 1;
            this.stats.eliminationLog.unshift({
              level: this.currentLevel.levelNumber,
              country: b.country,
              animal: animalName,
              time: Date.now()
            });
            this.callbacks.onElimination(b, animalName);
          }
        }

        // Check Victory / Champion Condition
        if (activeBalls.length === 1) {
          this.handleChampionVictory(activeBalls[0].country);
          return;
        }

        // Move seamlessly to next level immediately when timer finishes or all escaped
        if (aliveAndUnescaped.length === 0 || this.levelTimeRemaining <= 0) {
          this.finishCurrentLevel();
          return;
        }

        break;
      }

      case 'CHAMPION': {
        // Automatically start next tournament with all 195 countries after 4.5s celebration
        if (this.stateTimer > 4.5) {
          this.tournamentNumber++;
          this.startTournament(this.mode);
        }
        break;
      }

      default:
        break;
    }

    // Update Camera
    updateCamera(this.camera, this.countryBalls, this.currentLevel, viewW, viewH, dt);
  }

  private finishCurrentLevel() {
    if (!this.currentLevel) return;

    // Filter surviving balls
    const survivors = this.countryBalls.filter(b => b.isAlive);

    // Safeguard: if zero survived in an impossible edge case, rescue top 2 so loop never stops
    if (survivors.length === 0 && this.countryBalls.length > 0) {
      this.countryBalls[0].isAlive = true;
      this.countryBalls[0].isEscaped = false;
      if (this.countryBalls[1]) {
        this.countryBalls[1].isAlive = true;
        this.countryBalls[1].isEscaped = false;
      }
    }

    const aliveCount = this.countryBalls.filter(b => b.isAlive).length;

    if (aliveCount === 1) {
      const sole = this.countryBalls.find(b => b.isAlive)!;
      this.handleChampionVictory(sole.country);
      return;
    }

    // Direct, seamless transition into next level (NO modal, NO pause)
    this.transitionToNextLevel();
  }

  private transitionToNextLevel() {
    this.currentLevelNumber++;
    this.stats.totalLevels = this.currentLevelNumber;

    // Filter surviving country balls for next round
    const survivorBalls = this.countryBalls.filter(b => b.isAlive);
    const survivorCountries = survivorBalls.map(b => b.country);

    // Generate New Endless Procedural Level
    this.currentLevel = generateLevel(
      this.currentLevelNumber,
      this.seed,
      survivorCountries.length,
      this.mode
    );
    this.levelTotalDuration = this.currentLevel.duration;
    this.levelTimeRemaining = this.currentLevel.duration;

    // Spawn Survivors into the new environment
    this.countryBalls = this.spawnBalls(survivorCountries, this.currentLevel);
    this.particles = [];
    this.weather = createWeatherState(this.currentLevel);

    // Directly continue playing
    this.setState('PLAYING');

    this.callbacks.onLevelChange(
      this.currentLevel,
      this.countryBalls.length,
      this.stats.initialCountriesCount
    );
    this.callbacks.onStatsUpdate(this.stats);
  }

  private handleChampionVictory(championCountry: CountryData) {
    this.stats.champion = championCountry;
    this.stats.endTime = Date.now();

    // Save to local storage history
    this.saveTournamentHistory(this.stats);

    soundEngine.playChampionshipFanfare();
    this.setState('CHAMPION');
    this.callbacks.onChampion(championCountry, this.stats);
  }

  private saveTournamentHistory(stats: TournamentStats) {
    try {
      const raw = localStorage.getItem('world_wild_survival_history');
      const list: TournamentStats[] = raw ? JSON.parse(raw) : [];
      list.unshift(stats);
      if (list.length > 50) list.pop();
      localStorage.setItem('world_wild_survival_history', JSON.stringify(list));
    } catch {
      // LocalStorage fallback
    }
  }

  private render() {
    if (!this.ctx || !this.canvas || !this.currentLevel) return;
    renderGame(
      this.ctx,
      this.canvas.width,
      this.canvas.height,
      this.currentLevel,
      this.countryBalls,
      this.currentLevel.animals,
      this.particles,
      this.camera,
      performance.now(),
      this.weather
    );
  }
}
