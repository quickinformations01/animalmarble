import { LevelConfig, EnvironmentTheme, AnimalType, GameMode, Obstacle } from '../types/game';
import { ALL_ANIMAL_TYPES, createAnimal } from './animals';
import { generateProceduralWildlife } from './wildlifeGenerator';
import { inferWeatherForTheme } from './weather';

// Deterministic PRNG seeded random helper
class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed % 2147483647;
    if (this.seed <= 0) this.seed += 2147483646;
  }

  public next(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }

  public range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  public choice<T>(arr: T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
}

const THEME_LIST: EnvironmentTheme[] = [
  'ocean',
  'coral_reef',
  'jungle',
  'swamp',
  'ice',
  'sky',
  'cave',
  'savannah',
  'beach',
  'volcano',
  'space',
  'desert',
  'ancient_ruins'
];

export function generateLevel(
  levelNumber: number,
  tournamentSeed: number,
  remainingBallsCount: number,
  mode: GameMode = 'FULL_WORLD'
): LevelConfig {
  const levelSeed = (tournamentSeed * 10007 + levelNumber * 9973) % 2147483647;
  const rng = new SeededRandom(levelSeed);

  // 1. Determine Level Milestone & Boss State
  const isBossLevel = levelNumber % 25 === 0 || (levelNumber > 10 && rng.next() < 0.08);
  const isMultiAnimal = mode === 'CHAOS' || (levelNumber > 15 && rng.next() < 0.35);

  // 2. Select Theme
  let theme = rng.choice(THEME_LIST);
  // Ensure variety across consecutive levels
  if (levelNumber === 1) theme = 'ocean';

  const worldWidth = 1440;
  const worldHeight = 900;
  const duration = remainingBallsCount > 100 ? 28 : remainingBallsCount > 30 ? 34 : 40;

  // 3. Generate Procedural Wildlife Timeline with Interval Entries (Predators & Neutrals)
  const animals = generateProceduralWildlife({
    theme,
    levelNumber,
    seed: levelSeed,
    worldWidth,
    worldHeight,
    duration
  });

  // 4. Determine Physics Defaults per Theme
  let gravity = { x: 0, y: 380 };
  let friction = 0.992;
  let waterDrag = 0.99;

  switch (theme) {
    case 'ocean':
    case 'coral_reef':
    case 'ancient_ruins':
      gravity = { x: 0, y: 140 };
      waterDrag = 0.985;
      break;
    case 'ice':
      gravity = { x: 0, y: 420 };
      friction = 0.9995;
      break;
    case 'swamp':
      gravity = { x: 0, y: 300 };
      friction = 0.96;
      break;
    case 'sky':
      gravity = { x: 0, y: 160 };
      friction = 0.994;
      break;
    case 'space':
      gravity = { x: 0, y: 40 };
      friction = 0.9999;
      break;
    case 'desert':
      gravity = { x: 0, y: 380 };
      friction = 0.975;
      break;
    default:
      break;
  }

  // 5. Generate Obstacles based on Archetype
  const obstacles: Obstacle[] = [];
  const archetypeIndex = Math.floor(rng.range(0, 6));

  // Outer safety boundary walls
  obstacles.push(
    { id: 'wall_t', type: 'wall', x: 0, y: 0, width: worldWidth, height: 20 },
    { id: 'wall_b', type: 'wall', x: 0, y: worldHeight - 20, width: worldWidth, height: 20 },
    { id: 'wall_l', type: 'wall', x: 0, y: 0, width: 20, height: worldHeight },
    { id: 'wall_r', type: 'wall', x: worldWidth - 20, y: 0, width: 20, height: worldHeight }
  );

  // Spawn Zone & Exit Zone configuration
  let spawnZone = { x: 80, y: 80, width: 280, height: 180 };
  let exitZone = { x: worldWidth - 260, y: worldHeight - 220, width: 200, height: 160 };

  // Generate dynamic obstacles
  switch (archetypeIndex) {
    case 0: {
      // Pinball Chamber: Bumpers + Spinners
      const numBumpers = Math.floor(rng.range(6, 12));
      for (let i = 0; i < numBumpers; i++) {
        obstacles.push({
          id: `bumper_${i}`,
          type: 'bumper',
          x: rng.range(250, worldWidth - 250),
          y: rng.range(150, worldHeight - 150),
          width: 50,
          height: 50,
          radius: rng.range(22, 34),
          color: rng.choice(['#ff3366', '#00e5ff', '#ffea00', '#76ff03'])
        });
      }
      obstacles.push({
        id: 'spinner_center',
        type: 'spinner',
        x: worldWidth / 2,
        y: worldHeight / 2,
        width: 220,
        height: 24,
        angle: 0,
        angularVelocity: rng.choice([1.8, -1.8, 2.5, -2.5])
      });
      break;
    }

    case 1: {
      // Cascade Slalom: Angled Ramps & Piston Gates
      const numRamps = 4;
      const rampHeight = (worldHeight - 200) / numRamps;
      for (let i = 0; i < numRamps; i++) {
        const isLeft = i % 2 === 0;
        const rampW = worldWidth * 0.65;
        const rx = isLeft ? 40 : worldWidth - rampW - 40;
        const ry = 160 + i * rampHeight;
        obstacles.push({
          id: `ramp_${i}`,
          type: 'wall',
          x: rx,
          y: ry,
          width: rampW,
          height: 22
        });
      }
      // Moving pistons in the gaps
      obstacles.push({
        id: 'piston_1',
        type: 'piston',
        x: worldWidth * 0.45,
        y: worldHeight * 0.4,
        width: 30,
        height: 140,
        vx: 80,
        minX: worldWidth * 0.25,
        maxX: worldWidth * 0.75
      });
      break;
    }

    case 2: {
      // Whirlpool / Current River Run
      if (theme === 'ocean' || theme === 'coral_reef' || theme === 'ancient_ruins') {
        obstacles.push({
          id: 'whirlpool_1',
          type: 'whirlpool',
          x: worldWidth * 0.4,
          y: worldHeight * 0.5,
          width: 260,
          height: 260,
          radius: 130,
          strength: 220
        });
        obstacles.push({
          id: 'current_1',
          type: 'current_zone',
          x: 100,
          y: worldHeight * 0.7,
          width: worldWidth - 200,
          height: 120,
          force: { x: 180, y: 0 }
        });
      } else {
        // Wind tunnel for Sky/Mountain
        obstacles.push({
          id: 'wind_1',
          type: 'wind_gust',
          x: 150,
          y: 200,
          width: worldWidth - 300,
          height: 160,
          force: { x: 220, y: -60 }
        });
      }
      break;
    }

    case 3: {
      // Double Spinners & Rotating Gate Maze
      obstacles.push(
        {
          id: 'spinner_left',
          type: 'spinner',
          x: worldWidth * 0.35,
          y: worldHeight * 0.45,
          width: 180,
          height: 22,
          angularVelocity: 2.0
        },
        {
          id: 'spinner_right',
          type: 'spinner',
          x: worldWidth * 0.65,
          y: worldHeight * 0.45,
          width: 180,
          height: 22,
          angularVelocity: -2.0
        }
      );
      // Center bouncers
      obstacles.push({
        id: 'bumper_c1',
        type: 'bumper',
        x: worldWidth / 2,
        y: worldHeight * 0.25,
        width: 60,
        height: 60,
        radius: 30,
        color: '#ff0055'
      });
      break;
    }

    case 4: {
      // Web Maze / Ice Slide Run
      if (theme === 'ice') {
        obstacles.push({
          id: 'ice_patch_1',
          type: 'ice_patch',
          x: 150,
          y: 150,
          width: worldWidth - 300,
          height: worldHeight - 300
        });
      } else {
        // Web maze
        for (let i = 0; i < 4; i++) {
          obstacles.push({
            id: `web_${i}`,
            type: 'sticky_web',
            x: rng.range(300, worldWidth - 300),
            y: rng.range(200, worldHeight - 200),
            width: 120,
            height: 120,
            radius: 60
          });
        }
      }
      break;
    }

    default: {
      // Funnel & Pendulum Gauntlet
      obstacles.push(
        {
          id: 'pendulum_1',
          type: 'pendulum',
          x: worldWidth * 0.5,
          y: 120,
          width: 30,
          height: 200,
          direction: 1
        }
      );
      break;
    }
  }

  // 6. Generate Titles and Atmosphere
  const primaryName = animals[0].name;
  let title = `LEVEL ${levelNumber}`;
  let subtitle = `${primaryName.toUpperCase()} IN THE ${theme.replace('_', ' ').toUpperCase()}`;

  if (isBossLevel) {
    title = `LEVEL ${levelNumber} • BOSS SURVIVAL`;
    subtitle = `CAN ANY COUNTRY SURVIVE THE ${animals[0].name.toUpperCase()}?`;
  } else if (isMultiAnimal) {
    title = `LEVEL ${levelNumber} • DUAL PREDATOR CHASE`;
    subtitle = `${animals[0].name} & ${animals[1].name}`;
  }

  return {
    levelNumber,
    title,
    subtitle,
    theme,
    weather: inferWeatherForTheme(theme, levelNumber),
    animals,
    obstacles,
    gravity,
    friction,
    waterDrag,
    worldWidth,
    worldHeight,
    spawnZone,
    exitZone,
    duration,
    isBossLevel,
    isMultiAnimal,
    musicMood: isBossLevel ? 'boss' : isMultiAnimal ? 'chaotic' : 'tense'
  };
}
