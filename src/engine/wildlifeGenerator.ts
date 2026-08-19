import { Animal, AnimalType, EnvironmentTheme, LevelConfig } from '../types/game';
import { createAnimal, ANIMAL_DEFINITIONS } from './animals';

export interface WildlifeSpawnSchedule {
  theme: EnvironmentTheme;
  levelNumber: number;
  seed: number;
  worldWidth: number;
  worldHeight: number;
  duration: number;
}

// Animal pools categorized by habitat and role
export const THEME_WILDLIFE_ROSTER: Record<
  EnvironmentTheme,
  { predators: AnimalType[]; neutrals: AnimalType[] }
> = {
  ocean: {
    predators: ['whale', 'shark', 'orca', 'kraken', 'octopus', 'pelican'],
    neutrals: ['dolphin', 'turtle', 'jellyfish']
  },
  coral_reef: {
    predators: ['shark', 'crab', 'octopus', 'pelican'],
    neutrals: ['dolphin', 'turtle', 'jellyfish']
  },
  swamp: {
    predators: ['crocodile', 'frog', 'snake', 'spider', 'chameleon'],
    neutrals: ['capybara', 'turtle']
  },
  jungle: {
    predators: ['snake', 'lion', 'spider', 'chameleon', 'eagle', 'dinosaur'],
    neutrals: ['panda', 'capybara', 'elephant']
  },
  ice: {
    predators: ['polar_bear', 'orca', 'wolf'],
    neutrals: ['penguin', 'turtle']
  },
  sky: {
    predators: ['eagle', 'bat', 'dragon', 'pelican'],
    neutrals: ['jellyfish', 'dolphin']
  },
  cave: {
    predators: ['bat', 'spider', 'snake', 'dragon'],
    neutrals: ['jellyfish', 'turtle']
  },
  savannah: {
    predators: ['lion', 'rhino', 'eagle', 'snake', 'wolf'],
    neutrals: ['elephant', 'kangaroo', 'capybara']
  },
  beach: {
    predators: ['crab', 'pelican', 'shark'],
    neutrals: ['turtle', 'dolphin', 'capybara']
  },
  volcano: {
    predators: ['dragon', 'dinosaur', 'rhino', 'spider'],
    neutrals: ['turtle', 'kangaroo']
  },
  space: {
    predators: ['kraken', 'dragon', 'bat'],
    neutrals: ['jellyfish', 'dolphin']
  },
  desert: {
    predators: ['snake', 'spider', 'eagle', 'lion', 'rhino'],
    neutrals: ['kangaroo', 'elephant']
  },
  ancient_ruins: {
    predators: ['dinosaur', 'dragon', 'snake', 'spider', 'kraken'],
    neutrals: ['capybara', 'panda', 'turtle']
  }
};

/**
 * Procedural Wildlife Generator
 * Schedules predators and neutral interactive animals to enter the arena at specific time intervals
 */
export function generateProceduralWildlife(schedule: WildlifeSpawnSchedule): Animal[] {
  const { theme, levelNumber, seed, worldWidth, worldHeight, duration } = schedule;
  const roster = THEME_WILDLIFE_ROSTER[theme] || THEME_WILDLIFE_ROSTER.ocean;
  const isBossLevel = levelNumber % 5 === 0;

  // PRNG helper
  let rngState = Math.abs(seed + levelNumber * 7919) % 2147483647;
  const random = () => {
    rngState = (rngState * 16807) % 2147483647;
    return (rngState - 1) / 2147483646;
  };

  const animals: Animal[] = [];

  // Helper for entry positions (around screen perimeter)
  const getSpawnLocation = (loc: 'edge_left' | 'edge_right' | 'edge_top' | 'edge_bottom' | 'burrow' | 'sky_dive') => {
    switch (loc) {
      case 'edge_left':
        return { x: -120, y: worldHeight * (0.2 + random() * 0.6) };
      case 'edge_right':
        return { x: worldWidth + 120, y: worldHeight * (0.2 + random() * 0.6) };
      case 'edge_top':
      case 'sky_dive':
        return { x: worldWidth * (0.2 + random() * 0.6), y: -120 };
      case 'edge_bottom':
      case 'burrow':
        return { x: worldWidth * (0.2 + random() * 0.6), y: worldHeight + 120 };
    }
  };

  // --- 1. Primary Starter Entity (Enters immediately at t = 0s) ---
  const primaryPredatorType = isBossLevel
    ? (theme === 'ocean' || theme === 'coral_reef' ? 'kraken' : theme === 'jungle' || theme === 'ancient_ruins' ? 'dinosaur' : 'dragon')
    : roster.predators[Math.floor(random() * roster.predators.length)] || 'shark';

  const primarySpawnPos = { x: worldWidth * 0.5, y: worldHeight * 0.45 };
  const primaryAnimal = createAnimal(primaryPredatorType, primarySpawnPos.x, primarySpawnPos.y, isBossLevel);
  primaryAnimal.entryTime = 0;
  primaryAnimal.entered = true;
  primaryAnimal.state = 'hunting';
  animals.push(primaryAnimal);

  // --- 2. Wave 1: Interval Entry Wildlife (Enters at t = 4s - 7s) ---
  // Either a neutral companion/helper or a secondary predator
  const wave1IsNeutral = random() > 0.45;
  const wave1Type = wave1IsNeutral
    ? (roster.neutrals[Math.floor(random() * roster.neutrals.length)] || 'capybara')
    : (roster.predators[Math.floor(random() * roster.predators.length)] || 'frog');

  const wave1Locs: ('edge_left' | 'edge_right' | 'edge_top' | 'edge_bottom')[] = ['edge_left', 'edge_right', 'edge_top', 'edge_bottom'];
  const wave1Loc = wave1Locs[Math.floor(random() * wave1Locs.length)];
  const wave1Pos = getSpawnLocation(wave1Loc);
  const wave1Animal = createAnimal(wave1Type, wave1Pos.x, wave1Pos.y, false);
  wave1Animal.entryTime = 5 + random() * 3; // 5s to 8s
  wave1Animal.entered = false;
  wave1Animal.spawnLocation = wave1Loc;
  wave1Animal.state = 'entering';
  animals.push(wave1Animal);

  // --- 3. Wave 2: Mid-Level Wildlife Interaction (Enters at t = 13s - 16s) ---
  const wave2Type = !wave1IsNeutral
    ? (roster.neutrals[Math.floor(random() * roster.neutrals.length)] || 'turtle')
    : (roster.predators[Math.floor(random() * roster.predators.length)] || 'eagle');

  const wave2Loc = wave1Locs[Math.floor(random() * wave1Locs.length)];
  const wave2Pos = getSpawnLocation(wave2Loc);
  const wave2Animal = createAnimal(wave2Type, wave2Pos.x, wave2Pos.y, false);
  wave2Animal.entryTime = 13 + random() * 3; // 13s to 16s
  wave2Animal.entered = false;
  wave2Animal.spawnLocation = wave2Loc;
  wave2Animal.state = 'entering';
  animals.push(wave2Animal);

  // --- 4. Wave 3: Late Rush Surge (Enters at t = 22s - 25s for longer stages) ---
  if (duration > 26) {
    const wave3Type = roster.predators[Math.floor(random() * roster.predators.length)] || 'snake';
    const wave3Loc = wave1Locs[Math.floor(random() * wave1Locs.length)];
    const wave3Pos = getSpawnLocation(wave3Loc);
    const wave3Animal = createAnimal(wave3Type, wave3Pos.x, wave3Pos.y, false);
    wave3Animal.entryTime = 22 + random() * 3;
    wave3Animal.entered = false;
    wave3Animal.spawnLocation = wave3Loc;
    wave3Animal.state = 'entering';
    animals.push(wave3Animal);
  }

  return animals;
}
