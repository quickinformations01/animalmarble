export interface CountryData {
  id: string; // ISO 3-letter code e.g. "USA", "BRA", "JPN"
  name: string;
  continent: 'Europe' | 'Asia' | 'Africa' | 'Americas' | 'Oceania';
  colors: [string, string, string?]; // 2 or 3 primary flag colors
  flagStyle: 'tricolor-h' | 'tricolor-v' | 'bicolor-h' | 'bicolor-v' | 'cross' | 'circle' | 'stripes' | 'saltire' | 'sun' | 'star' | 'custom';
  symbol?: string; // e.g. '★', '☀', '☘', '🦅', '🍁', '✝', '☽'
  symbolColor?: string;
}

export interface CountryBall {
  id: string;
  country: CountryData;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  mass: number;
  restitution: number;
  friction: number;
  isAlive: boolean;
  isEscaped: boolean;
  eliminatedAtLevel?: number;
  eliminatedBy?: string;
  trail: { x: number; y: number; alpha: number }[];
  highlight: boolean;
  stuckTimer: number;
  color: string;
  cachedCanvas?: HTMLCanvasElement;
}

export type AnimalType =
  // Apex Predators
  | 'whale'
  | 'shark'
  | 'orca'
  | 'crocodile'
  | 'frog'
  | 'eagle'
  | 'octopus'
  | 'pelican'
  | 'dinosaur'
  | 'snake'
  | 'lion'
  | 'polar_bear'
  | 'spider'
  | 'bat'
  | 'crab'
  | 'chameleon'
  | 'dragon'
  | 'wolf'
  | 'rhino'
  | 'kraken'
  // Neutral & Interactive Animals
  | 'capybara'
  | 'turtle'
  | 'dolphin'
  | 'elephant'
  | 'panda'
  | 'jellyfish'
  | 'kangaroo'
  | 'penguin';

export type EnvironmentTheme =
  | 'ocean'
  | 'coral_reef'
  | 'swamp'
  | 'jungle'
  | 'ice'
  | 'sky'
  | 'cave'
  | 'savannah'
  | 'beach'
  | 'volcano'
  | 'space'
  | 'desert'
  | 'ancient_ruins';

export interface Animal {
  id: string;
  type: AnimalType;
  name: string;
  role: 'predator' | 'neutral';
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  targetAngle: number;
  width: number;
  height: number;
  speed: number;
  maxSpeed: number;
  turnSpeed: number;
  reachRadius: number;
  isBoss: boolean;
  color: string;
  secondaryColor: string;
  state: 'patrolling' | 'hunting' | 'attacking' | 'recovering' | 'roaring' | 'entering' | 'neutral_acting';
  stateTimer: number;
  animationPhase: number;
  mouthOpen: number; // 0 to 1
  eyeAngle: number;
  targetBallId: string | null;
  entryTime: number; // In seconds into the level when this entity enters
  entered: boolean;
  spawnLocation?: 'edge_left' | 'edge_right' | 'edge_top' | 'edge_bottom' | 'burrow' | 'sky_dive';
  neutralBehavior?: 'herd' | 'bounce_shell' | 'boost_current' | 'wind_blow' | 'shockwave_jump' | 'roll_strike' | 'jelly_bounce';
  actionCooldown?: number;
  segments?: { x: number; y: number; radius: number; angle: number }[];
  tentacles?: { segments: { x: number; y: number }[]; tipTarget: { x: number; y: number }; length: number }[];
  tongue?: { active: boolean; targetX: number; targetY: number; currentX: number; currentY: number; progress: number; caughtBallId?: string };
  wings?: { flapAngle: number; flapSpeed: number };
  claws?: { leftAngle: number; rightAngle: number; snapProgress: number };
  webPositions?: { x: number; y: number; radius: number }[];
}

export type ObstacleType =
  | 'wall'
  | 'bumper'
  | 'spinner'
  | 'pendulum'
  | 'piston'
  | 'funnel'
  | 'ramp'
  | 'current_zone'
  | 'wind_gust'
  | 'whirlpool'
  | 'portal'
  | 'sticky_web'
  | 'ice_patch'
  | 'mud_pit'
  | 'collapsible_platform';

export interface Obstacle {
  id: string;
  type: ObstacleType;
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
  angle?: number;
  angularVelocity?: number;
  vx?: number;
  vy?: number;
  minX?: number;
  maxX?: number;
  minY?: number;
  maxY?: number;
  direction?: 1 | -1;
  force?: { x: number; y: number };
  strength?: number;
  color?: string;
  health?: number;
  maxHealth?: number;
  active?: boolean;
  points?: { x: number; y: number }[];
}

export type WeatherType =
  | 'clear'
  | 'rain'
  | 'thunderstorm'
  | 'snow'
  | 'blizzard'
  | 'volcanic_ash'
  | 'sandstorm'
  | 'pollen_drift'
  | 'cosmic_aurora'
  | 'deep_bubbles';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  type:
    | 'bubble'
    | 'spark'
    | 'smoke'
    | 'splash'
    | 'feather'
    | 'star'
    | 'bloodless_pop'
    | 'dust'
    | 'speed_line'
    | 'shockwave'
    | 'confetti'
    | 'ember'
    | 'rain_drop'
    | 'snow_flake'
    | 'leaf'
    | 'spore'
    | 'shard';
  rotation?: number;
  rotationSpeed?: number;
  width?: number;
  height?: number;
  secondaryColor?: string;
  glow?: boolean;
}

export interface LevelConfig {
  levelNumber: number;
  title: string;
  subtitle: string;
  theme: EnvironmentTheme;
  weather?: WeatherType;
  animals: Animal[];
  obstacles: Obstacle[];
  gravity: { x: number; y: number };
  friction: number;
  waterDrag: number;
  worldWidth: number;
  worldHeight: number;
  spawnZone: { x: number; y: number; width: number; height: number };
  exitZone: { x: number; y: number; width: number; height: number };
  duration: number; // in seconds
  isBossLevel: boolean;
  isMultiAnimal: boolean;
  specialEventTitle?: string;
  musicMood: 'peaceful' | 'tense' | 'chaotic' | 'boss' | 'triumphant';
}

export type GameState =
  | 'MENU'
  | 'LEVEL_INTRO'
  | 'PLAYING'
  | 'FINAL_CHASE'
  | 'LEVEL_COMPLETE'
  | 'TRANSITION'
  | 'CHAMPION'
  | 'PAUSED';

export type GameMode = 'FULL_WORLD' | 'MARATHON' | 'QUICK_RACE' | 'CHAOS';

export interface TournamentStats {
  tournamentNumber: number;
  seed: number;
  mode: GameMode;
  startTime: number;
  endTime?: number;
  totalLevels: number;
  initialCountriesCount: number;
  champion?: CountryData;
  runnerUp?: CountryData;
  thirdPlace?: CountryData;
  eliminationsByAnimal: Record<string, number>;
  eliminationLog: { level: number; country: CountryData; animal: string; time: number }[];
}

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
  targetX: number;
  targetY: number;
  targetZoom: number;
  shakeIntensity: number;
  focusedBallId: string | null;
}
