import { Animal, AnimalType } from '../types/game';

interface AnimalDef {
  name: string;
  role: 'predator' | 'neutral';
  neutralBehavior?: 'herd' | 'bounce_shell' | 'boost_current' | 'wind_blow' | 'shockwave_jump' | 'roll_strike' | 'jelly_bounce';
  width: number;
  height: number;
  speed: number;
  turnSpeed: number;
  reachRadius: number;
  color: string;
  secondaryColor: string;
  segmentsCount?: number;
  tentaclesCount?: number;
}

export const ANIMAL_DEFINITIONS: Record<AnimalType, AnimalDef> = {
  // --- APEX PREDATORS ---
  whale: {
    name: 'Giant Blue Whale',
    role: 'predator',
    width: 220,
    height: 110,
    speed: 135,
    turnSpeed: 1.8,
    reachRadius: 75,
    color: '#1a446c',
    secondaryColor: '#6898c8',
    segmentsCount: 8
  },
  shark: {
    name: 'Megalodon Shark',
    role: 'predator',
    width: 170,
    height: 80,
    speed: 190,
    turnSpeed: 3.2,
    reachRadius: 55,
    color: '#2a3b4c',
    secondaryColor: '#8a9ba8',
    segmentsCount: 6
  },
  orca: {
    name: 'Apex Killer Whale',
    role: 'predator',
    width: 185,
    height: 88,
    speed: 180,
    turnSpeed: 2.8,
    reachRadius: 60,
    color: '#111115',
    secondaryColor: '#ffffff',
    segmentsCount: 7
  },
  crocodile: {
    name: 'Giant Swamp Crocodile',
    role: 'predator',
    width: 190,
    height: 75,
    speed: 160,
    turnSpeed: 2.5,
    reachRadius: 58,
    color: '#244824',
    secondaryColor: '#6c8842',
    segmentsCount: 8
  },
  frog: {
    name: 'Giant Bullfrog',
    role: 'predator',
    width: 110,
    height: 95,
    speed: 145,
    turnSpeed: 4.0,
    reachRadius: 48,
    color: '#348c31',
    secondaryColor: '#bde038'
  },
  eagle: {
    name: 'Sky Apex Eagle',
    role: 'predator',
    width: 160,
    height: 120,
    speed: 215,
    turnSpeed: 3.5,
    reachRadius: 52,
    color: '#53341b',
    secondaryColor: '#e8c872'
  },
  octopus: {
    name: 'Ancient Kraken',
    role: 'predator',
    width: 140,
    height: 140,
    speed: 125,
    turnSpeed: 2.0,
    reachRadius: 70,
    color: '#8b2644',
    secondaryColor: '#e06d75',
    tentaclesCount: 8
  },
  pelican: {
    name: 'Giant Pouch Pelican',
    role: 'predator',
    width: 135,
    height: 90,
    speed: 155,
    turnSpeed: 2.8,
    reachRadius: 52,
    color: '#e6dfd8',
    secondaryColor: '#f2994a'
  },
  dinosaur: {
    name: 'Tyrannosaurus Rex',
    role: 'predator',
    width: 200,
    height: 120,
    speed: 175,
    turnSpeed: 2.2,
    reachRadius: 68,
    color: '#5b6b3e',
    secondaryColor: '#a29267',
    segmentsCount: 7
  },
  snake: {
    name: 'Titanoboa Python',
    role: 'predator',
    width: 240,
    height: 45,
    speed: 165,
    turnSpeed: 3.0,
    reachRadius: 45,
    color: '#2e5339',
    secondaryColor: '#d6a84f',
    segmentsCount: 14
  },
  lion: {
    name: 'Savannah King Lion',
    role: 'predator',
    width: 150,
    height: 95,
    speed: 205,
    turnSpeed: 3.8,
    reachRadius: 54,
    color: '#b87d3b',
    secondaryColor: '#532915'
  },
  polar_bear: {
    name: 'Glacier Polar Bear',
    role: 'predator',
    width: 170,
    height: 105,
    speed: 170,
    turnSpeed: 2.6,
    reachRadius: 62,
    color: '#dbe7f2',
    secondaryColor: '#8ea6bc'
  },
  spider: {
    name: 'Shadow Tarantula',
    role: 'predator',
    width: 140,
    height: 140,
    speed: 150,
    turnSpeed: 3.6,
    reachRadius: 55,
    color: '#1f1624',
    secondaryColor: '#9b59b6'
  },
  bat: {
    name: 'Dread Cave Bat',
    role: 'predator',
    width: 150,
    height: 90,
    speed: 200,
    turnSpeed: 4.2,
    reachRadius: 48,
    color: '#292b3a',
    secondaryColor: '#e74c3c'
  },
  crab: {
    name: 'Colossal Reef Crab',
    role: 'predator',
    width: 150,
    height: 110,
    speed: 140,
    turnSpeed: 2.8,
    reachRadius: 60,
    color: '#c0392b',
    secondaryColor: '#e67e22'
  },
  chameleon: {
    name: 'Camouflage Chameleon',
    role: 'predator',
    width: 130,
    height: 90,
    speed: 135,
    turnSpeed: 3.5,
    reachRadius: 50,
    color: '#2ecc71',
    secondaryColor: '#f1c40f',
    segmentsCount: 6
  },
  dragon: {
    name: 'Mythic Wyvern Dragon',
    role: 'predator',
    width: 210,
    height: 130,
    speed: 210,
    turnSpeed: 2.8,
    reachRadius: 72,
    color: '#7b1113',
    secondaryColor: '#f39c12'
  },
  wolf: {
    name: 'Alpha Tundra Wolf',
    role: 'predator',
    width: 140,
    height: 85,
    speed: 195,
    turnSpeed: 3.8,
    reachRadius: 52,
    color: '#4a5568',
    secondaryColor: '#cbd5e0'
  },
  rhino: {
    name: 'Thunder Rhino',
    role: 'predator',
    width: 175,
    height: 105,
    speed: 165,
    turnSpeed: 2.2,
    reachRadius: 64,
    color: '#4b5563',
    secondaryColor: '#9ca3af'
  },
  kraken: {
    name: 'Abyssal Leviathan Kraken',
    role: 'predator',
    width: 260,
    height: 240,
    speed: 130,
    turnSpeed: 1.8,
    reachRadius: 95,
    color: '#4a154b',
    secondaryColor: '#e056fd',
    tentaclesCount: 10
  },

  // --- NEUTRAL & INTERACTIVE ANIMALS ---
  capybara: {
    name: 'Gentle Capybara',
    role: 'neutral',
    neutralBehavior: 'herd',
    width: 130,
    height: 85,
    speed: 110,
    turnSpeed: 2.5,
    reachRadius: 50,
    color: '#8d6e63',
    secondaryColor: '#bcaaa4'
  },
  turtle: {
    name: 'Armored Tortoise',
    role: 'neutral',
    neutralBehavior: 'bounce_shell',
    width: 150,
    height: 120,
    speed: 95,
    turnSpeed: 1.5,
    reachRadius: 55,
    color: '#2e7d32',
    secondaryColor: '#81c784'
  },
  dolphin: {
    name: 'Playful Coastal Dolphin',
    role: 'neutral',
    neutralBehavior: 'boost_current',
    width: 160,
    height: 75,
    speed: 210,
    turnSpeed: 3.5,
    reachRadius: 55,
    color: '#0288d1',
    secondaryColor: '#81d4fa',
    segmentsCount: 6
  },
  elephant: {
    name: 'Gentle Savannah Elephant',
    role: 'neutral',
    neutralBehavior: 'wind_blow',
    width: 195,
    height: 130,
    speed: 105,
    turnSpeed: 1.6,
    reachRadius: 70,
    color: '#546e7a',
    secondaryColor: '#90a4ae'
  },
  panda: {
    name: 'Rolling Giant Panda',
    role: 'neutral',
    neutralBehavior: 'roll_strike',
    width: 135,
    height: 120,
    speed: 140,
    turnSpeed: 3.0,
    reachRadius: 52,
    color: '#212121',
    secondaryColor: '#ffffff'
  },
  jellyfish: {
    name: 'Glowing Neon Jellyfish',
    role: 'neutral',
    neutralBehavior: 'jelly_bounce',
    width: 120,
    height: 130,
    speed: 90,
    turnSpeed: 2.0,
    reachRadius: 50,
    color: '#8e24aa',
    secondaryColor: '#e1bee7',
    tentaclesCount: 6
  },
  kangaroo: {
    name: 'Red Outback Kangaroo',
    role: 'neutral',
    neutralBehavior: 'shockwave_jump',
    width: 125,
    height: 115,
    speed: 180,
    turnSpeed: 3.2,
    reachRadius: 52,
    color: '#d84315',
    secondaryColor: '#ffab91'
  },
  penguin: {
    name: 'Sliding Emperor Penguin',
    role: 'neutral',
    neutralBehavior: 'herd',
    width: 110,
    height: 85,
    speed: 190,
    turnSpeed: 3.4,
    reachRadius: 46,
    color: '#1a1f2c',
    secondaryColor: '#f39c12'
  }
};

export const ALL_ANIMAL_TYPES = Object.keys(ANIMAL_DEFINITIONS) as AnimalType[];

/**
 * Creates a fully initialized Animal object with appropriate rigs
 */
export function createAnimal(
  type: AnimalType,
  x: number,
  y: number,
  isBoss: boolean = false,
  customName?: string
): Animal {
  const def = ANIMAL_DEFINITIONS[type] || ANIMAL_DEFINITIONS.whale;
  const scale = isBoss ? 1.45 : 1.0;
  const speedScale = isBoss ? 1.2 : 1.0;

  const animal: Animal = {
    id: `animal_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    type,
    name: customName || (isBoss ? `BOSS ${def.name.toUpperCase()}` : def.name),
    role: def.role,
    neutralBehavior: def.neutralBehavior,
    x,
    y,
    vx: 0,
    vy: 0,
    angle: 0,
    targetAngle: 0,
    width: def.width * scale,
    height: def.height * scale,
    speed: def.speed * speedScale,
    maxSpeed: def.speed * 1.35 * speedScale,
    turnSpeed: def.turnSpeed,
    reachRadius: def.reachRadius * scale,
    isBoss,
    color: def.color,
    secondaryColor: def.secondaryColor,
    state: 'hunting',
    stateTimer: 0,
    animationPhase: Math.random() * Math.PI * 2,
    mouthOpen: 0,
    eyeAngle: 0,
    targetBallId: null,
    entryTime: 0,
    entered: true,
    actionCooldown: 0
  };

  // 1. Multi-segment spine rig for fish, whales, sharks, snakes, dinos, dolphins
  if (def.segmentsCount) {
    animal.segments = [];
    const segSpacing = (animal.width * 0.8) / def.segmentsCount;
    for (let i = 0; i < def.segmentsCount; i++) {
      const radius = (animal.height * 0.45) * (1 - (i / def.segmentsCount) * 0.6);
      animal.segments.push({
        x: x - i * segSpacing,
        y: y,
        radius,
        angle: 0
      });
    }
  }

  // 2. Tentacles rig for Octopus / Kraken / Jellyfish
  if (def.tentaclesCount) {
    animal.tentacles = [];
    const tCount = def.tentaclesCount;
    const baseLength = animal.width * 0.9;
    for (let t = 0; t < tCount; t++) {
      const angle = (t / tCount) * Math.PI * 2;
      const segments: { x: number; y: number }[] = [];
      const segsPerTentacle = 8;
      for (let s = 0; s < segsPerTentacle; s++) {
        const segDist = (baseLength / segsPerTentacle) * s;
        segments.push({
          x: x + Math.cos(angle) * segDist,
          y: y + Math.sin(angle) * segDist
        });
      }
      animal.tentacles.push({
        segments,
        tipTarget: { x: x + Math.cos(angle) * baseLength, y: y + Math.sin(angle) * baseLength },
        length: baseLength
      });
    }
  }

  // 3. Tongue projectile rig for Frog & Chameleon
  if (type === 'frog' || type === 'chameleon') {
    animal.tongue = {
      active: false,
      targetX: 0,
      targetY: 0,
      currentX: x,
      currentY: y,
      progress: 0
    };
  }

  // 4. Wings rig for Eagle, Bat, Dragon
  if (type === 'eagle' || type === 'bat' || type === 'dragon') {
    animal.wings = {
      flapAngle: 0,
      flapSpeed: type === 'bat' ? 12 : type === 'eagle' ? 8 : 6
    };
  }

  // 5. Claws rig for Crab
  if (type === 'crab') {
    animal.claws = {
      leftAngle: 0,
      rightAngle: 0,
      snapProgress: 0
    };
  }

  // 6. Web traps for Spider
  if (type === 'spider') {
    animal.webPositions = [];
  }

  return animal;
}
