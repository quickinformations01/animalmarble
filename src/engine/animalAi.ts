import { Animal, CountryBall, Particle, LevelConfig } from '../types/game';
import { soundEngine } from './audio';

/**
 * Updates AI behavior, movement, interval entries, kinematics, and interactions for all animals
 */
export function updateAnimalAI(
  animals: Animal[],
  balls: CountryBall[],
  level: LevelConfig,
  particles: Particle[],
  dt: number,
  speedMultiplier: number = 1,
  elapsedLevelTime: number = 0
) {
  const scaledDt = Math.min(dt, 0.05) * speedMultiplier;
  const activeBalls = balls.filter(b => b.isAlive && !b.isEscaped);

  for (const animal of animals) {
    // 0. Interval Entry Check
    if (!animal.entered) {
      if (elapsedLevelTime >= animal.entryTime) {
        animal.entered = true;
        animal.state = 'entering';
        animal.stateTimer = 0;

        // Entry announcement sounds & VFX
        if (animal.role === 'predator') {
          soundEngine.playAnimalRoar(animal.type);
        } else {
          soundEngine.playBounce(1.5);
        }

        // Spawn entry splash / dust particles
        for (let i = 0; i < 15; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 60 + Math.random() * 90;
          particles.push({
            x: animal.x,
            y: animal.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 4 + Math.random() * 6,
            color: animal.secondaryColor || '#ffffff',
            alpha: 1,
            life: 0,
            maxLife: 0.6,
            type: animal.type === 'whale' || animal.type === 'shark' || animal.type === 'dolphin' ? 'splash' : 'dust'
          });
        }
      } else {
        // Not yet entered arena
        continue;
      }
    }

    animal.animationPhase += scaledDt * 3.5;
    animal.stateTimer += scaledDt;
    if (animal.actionCooldown && animal.actionCooldown > 0) {
      animal.actionCooldown -= scaledDt;
    }

    // 1. Target Selection (Cluster centroid or nearest prey/ally)
    selectTarget(animal, activeBalls);

    // 2. State Machine & Steering
    executeMovement(animal, activeBalls, level, scaledDt);

    // 3. Update Procedural Rigs (Segments, Tentacles, Wings, Tongue, Claws)
    updateProceduralRigs(animal, activeBalls, scaledDt, particles);

    // 4. Capture (Predators) or Interactive Physical Effects (Neutral Animals)
    if (animal.role === 'predator') {
      checkPredatorCapture(animal, balls, level, particles);
    } else {
      executeNeutralInteraction(animal, activeBalls, level, particles, scaledDt);
    }
  }
}

function selectTarget(animal: Animal, activeBalls: CountryBall[]) {
  if (activeBalls.length === 0) {
    animal.targetBallId = null;
    return;
  }

  // Check if current target is still valid
  if (animal.targetBallId) {
    const curr = activeBalls.find(b => b.id === animal.targetBallId);
    if (curr) {
      const dist = Math.hypot(curr.x - animal.x, curr.y - animal.y);
      if (dist < 400 && Math.random() > 0.02) {
        return; // Keep pursuing current target
      }
    }
  }

  // Find nearest ball or highest-density cluster
  let bestDist = Infinity;
  let bestId: string | null = null;

  for (const b of activeBalls) {
    const dist = Math.hypot(b.x - animal.x, b.y - animal.y);
    if (dist < bestDist) {
      bestDist = dist;
      bestId = b.id;
    }
  }

  animal.targetBallId = bestId;
}

function executeMovement(
  animal: Animal,
  activeBalls: CountryBall[],
  level: LevelConfig,
  dt: number
) {
  let targetX = level.worldWidth / 2;
  let targetY = level.worldHeight / 2;

  if (animal.targetBallId) {
    const targetBall = activeBalls.find(b => b.id === animal.targetBallId);
    if (targetBall) {
      targetX = targetBall.x;
      targetY = targetBall.y;
    }
  }

  const dx = targetX - animal.x;
  const dy = targetY - animal.y;
  const dist = Math.hypot(dx, dy) || 1;

  // Desired angle towards target
  animal.targetAngle = Math.atan2(dy, dx);

  // Smooth turn towards target
  let angleDiff = animal.targetAngle - animal.angle;
  while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
  while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

  const maxTurn = animal.turnSpeed * dt;
  animal.angle += Math.max(-maxTurn, Math.min(maxTurn, angleDiff));

  // Determine current speed based on behavior
  let currentSpeed = animal.speed;

  if (animal.role === 'predator') {
    switch (animal.type) {
      case 'shark':
      case 'orca': {
        if (dist < 200) {
          currentSpeed = animal.maxSpeed * 1.25;
          animal.mouthOpen = Math.min(1, animal.mouthOpen + dt * 6);
        } else {
          animal.mouthOpen = Math.max(0, animal.mouthOpen - dt * 3);
        }
        break;
      }
      case 'whale': {
        animal.mouthOpen = 0.5 + Math.sin(animal.animationPhase * 1.5) * 0.45;
        currentSpeed = animal.speed * (0.8 + Math.sin(animal.animationPhase * 0.8) * 0.2);
        break;
      }
      case 'crocodile': {
        if (dist < 150) {
          currentSpeed = animal.maxSpeed * 1.35;
          animal.mouthOpen = 1;
        } else {
          currentSpeed = animal.speed * 0.7;
          animal.mouthOpen = 0.2;
        }
        break;
      }
      case 'dinosaur':
      case 'dragon': {
        if (dist < 250) {
          currentSpeed = animal.maxSpeed * 1.15;
          animal.mouthOpen = Math.min(1, animal.mouthOpen + dt * 4);
        }
        break;
      }
      default: {
        animal.mouthOpen = 0.3 + Math.sin(animal.animationPhase) * 0.3;
        break;
      }
    }
  } else {
    // Neutral animal gentle roaming
    animal.mouthOpen = 0.1;
    currentSpeed = animal.speed * (0.85 + Math.sin(animal.animationPhase) * 0.25);
  }

  // Update Velocity & Position
  animal.vx = Math.cos(animal.angle) * currentSpeed;
  animal.vy = Math.sin(animal.angle) * currentSpeed;

  animal.x += animal.vx * dt;
  animal.y += animal.vy * dt;

  // Arena bounds soft rebound
  const pad = 40;
  if (animal.x < pad) animal.x = pad;
  if (animal.x > level.worldWidth - pad) animal.x = level.worldWidth - pad;
  if (animal.y < pad) animal.y = pad;
  if (animal.y > level.worldHeight - pad) animal.y = level.worldHeight - pad;
}

function updateProceduralRigs(
  animal: Animal,
  activeBalls: CountryBall[],
  dt: number,
  particles: Particle[]
) {
  // 1. Spine kinematics for multi-segment bodies
  if (animal.segments && animal.segments.length > 0) {
    let prevX = animal.x;
    let prevY = animal.y;
    let prevAngle = animal.angle;

    const segSpacing = (animal.width * 0.75) / animal.segments.length;

    for (let i = 0; i < animal.segments.length; i++) {
      const seg = animal.segments[i];
      const dx = seg.x - prevX;
      const dy = seg.y - prevY;
      const dist = Math.hypot(dx, dy) || 1;

      // Natural undulation sway
      const swayOffset = Math.sin(animal.animationPhase - i * 0.6) * (4 + i * 1.2);
      const perpAngle = prevAngle + Math.PI / 2;

      seg.x = prevX - Math.cos(prevAngle) * segSpacing + Math.cos(perpAngle) * swayOffset;
      seg.y = prevY - Math.sin(prevAngle) * segSpacing + Math.sin(perpAngle) * swayOffset;
      seg.angle = Math.atan2(prevY - seg.y, prevX - seg.x);

      prevX = seg.x;
      prevY = seg.y;
      prevAngle = seg.angle;
    }
  }

  // 2. Tentacles Inverse Kinematics (Kraken, Octopus, Jellyfish)
  if (animal.tentacles && animal.tentacles.length > 0) {
    const tCount = animal.tentacles.length;
    for (let t = 0; t < tCount; t++) {
      const tentacle = animal.tentacles[t];
      const baseAngle = animal.angle + (t / tCount) * Math.PI * 2;
      const rootX = animal.x + Math.cos(baseAngle) * (animal.width * 0.35);
      const rootY = animal.y + Math.sin(baseAngle) * (animal.height * 0.35);

      const curlPhase = animal.animationPhase * 1.5 + t * 0.9;
      const targetTipDist = tentacle.length * (0.85 + Math.sin(curlPhase) * 0.2);
      const targetTipAngle = baseAngle + Math.sin(curlPhase * 0.7) * 0.5;

      tentacle.tipTarget.x = rootX + Math.cos(targetTipAngle) * targetTipDist;
      tentacle.tipTarget.y = rootY + Math.sin(targetTipAngle) * targetTipDist;

      // Relax segments toward target tip
      const segCount = tentacle.segments.length;
      for (let s = 0; s < segCount; s++) {
        const factor = (s + 1) / segCount;
        const targetX = rootX + (tentacle.tipTarget.x - rootX) * factor + Math.sin(curlPhase + s * 0.8) * 12;
        const targetY = rootY + (tentacle.tipTarget.y - rootY) * factor + Math.cos(curlPhase + s * 0.8) * 12;

        const seg = tentacle.segments[s];
        seg.x += (targetX - seg.x) * dt * 8;
        seg.y += (targetY - seg.y) * dt * 8;
      }
    }
  }

  // 3. Elastic Tongue Snapping (Frog & Chameleon)
  if (animal.tongue) {
    const tongue = animal.tongue;
    if (!tongue.active && animal.targetBallId && Math.random() < 0.035) {
      const target = activeBalls.find(b => b.id === animal.targetBallId);
      if (target) {
        const dist = Math.hypot(target.x - animal.x, target.y - animal.y);
        if (dist < 320 && dist > 50) {
          tongue.active = true;
          tongue.targetX = target.x;
          tongue.targetY = target.y;
          tongue.progress = 0;
          soundEngine.playTongueSnap();
        }
      }
    }

    if (tongue.active) {
      tongue.progress += dt * 5.0; // Quick out and back
      if (tongue.progress <= 1.0) {
        const factor = Math.sin(tongue.progress * Math.PI);
        tongue.currentX = animal.x + (tongue.targetX - animal.x) * factor;
        tongue.currentY = animal.y + (tongue.targetY - animal.y) * factor;
      } else {
        tongue.active = false;
        tongue.progress = 0;
        tongue.currentX = animal.x;
        tongue.currentY = animal.y;
      }
    } else {
      tongue.currentX = animal.x;
      tongue.currentY = animal.y;
    }
  }

  // 4. Wings flapping (Eagle, Bat, Dragon)
  if (animal.wings) {
    animal.wings.flapAngle = Math.sin(animal.animationPhase * (animal.wings.flapSpeed || 8)) * 0.65;
  }
}

/**
 * Predators capture and eliminate country balls
 */
function checkPredatorCapture(
  animal: Animal,
  balls: CountryBall[],
  level: LevelConfig,
  particles: Particle[]
) {
  const mouthOffsetX = Math.cos(animal.angle) * (animal.width * 0.45);
  const mouthOffsetY = Math.sin(animal.angle) * (animal.height * 0.45);
  const mouthX = animal.x + mouthOffsetX;
  const mouthY = animal.y + mouthOffsetY;

  const captureDist = animal.reachRadius * (0.8 + animal.mouthOpen * 0.3);

  for (const b of balls) {
    if (!b.isAlive || b.isEscaped) continue;

    let caught = false;

    // 1. Mouth capture check
    const distToMouth = Math.hypot(b.x - mouthX, b.y - mouthY);
    if (distToMouth < captureDist + b.radius) {
      caught = true;
    }

    // 2. Tongue tip capture check (Frog / Chameleon)
    if (!caught && animal.tongue && animal.tongue.active) {
      const distToTongue = Math.hypot(b.x - animal.tongue.currentX, b.y - animal.tongue.currentY);
      if (distToTongue < 24 + b.radius) {
        caught = true;
      }
    }

    // 3. Tentacle tip capture check (Kraken / Octopus)
    if (!caught && animal.tentacles) {
      for (const t of animal.tentacles) {
        const lastSeg = t.segments[t.segments.length - 1];
        if (lastSeg) {
          const distToTentacle = Math.hypot(b.x - lastSeg.x, b.y - lastSeg.y);
          if (distToTentacle < 25 + b.radius) {
            caught = true;
            break;
          }
        }
      }
    }

    // Process Safe Cartoon Elimination
    if (caught) {
      b.isAlive = false;
      b.eliminatedAtLevel = level.levelNumber;
      b.eliminatedBy = animal.name;

      // Play themed sound & cartoon VFX
      spawnEliminationVFX(animal, b, particles);
    }
  }
}

/**
 * Neutral Animals do NOT eliminate. They provide physical interactions (bouncing, herding, boosting, wind gusts).
 */
function executeNeutralInteraction(
  animal: Animal,
  activeBalls: CountryBall[],
  level: LevelConfig,
  particles: Particle[],
  dt: number
) {
  const behavior = animal.neutralBehavior || 'herd';

  for (const b of activeBalls) {
    const dx = b.x - animal.x;
    const dy = b.y - animal.y;
    const dist = Math.hypot(dx, dy) || 1;
    const combinedRadius = (animal.reachRadius * 0.9) + b.radius;

    if (dist < combinedRadius) {
      const nx = dx / dist;
      const ny = dy / dist;

      // Position correction
      b.x = animal.x + nx * (combinedRadius + 1);
      b.y = animal.y + ny * (combinedRadius + 1);

      switch (behavior) {
        case 'bounce_shell': {
          // Tortoise / Turtle bouncy shell (+30% velocity bounce)
          soundEngine.playBounce(1.2);
          const dot = b.vx * nx + b.vy * ny;
          if (dot < 0) {
            b.vx = (b.vx - 2 * dot * nx) * 1.35;
            b.vy = (b.vy - 2 * dot * ny) * 1.35;
          }
          // Green shell spark particles
          for (let i = 0; i < 4; i++) {
            particles.push({
              x: b.x,
              y: b.y,
              vx: nx * 60 + (Math.random() - 0.5) * 30,
              vy: ny * 60 + (Math.random() - 0.5) * 30,
              radius: 3,
              color: '#81c784',
              alpha: 1,
              life: 0,
              maxLife: 0.3,
              type: 'spark'
            });
          }
          break;
        }

        case 'boost_current': {
          // Playful Dolphin tail flip impulse
          soundEngine.playBounce(1.8);
          b.vx += Math.cos(animal.angle) * 140;
          b.vy += Math.sin(animal.angle) * 140;

          // Water trail burst
          for (let i = 0; i < 6; i++) {
            particles.push({
              x: b.x,
              y: b.y,
              vx: (Math.random() - 0.5) * 50,
              vy: (Math.random() - 0.5) * 50,
              radius: 4,
              color: '#81d4fa',
              alpha: 1,
              life: 0,
              maxLife: 0.4,
              type: 'splash'
            });
          }
          break;
        }

        case 'wind_blow': {
          // Elephant trunk wind push
          soundEngine.playSplash();
          b.vx += nx * 180;
          b.vy += ny * 180;
          break;
        }

        case 'shockwave_jump': {
          // Kangaroo bounce radial loft
          soundEngine.playBounce(0.8);
          b.vx += nx * 160;
          b.vy -= 180; // Lofts upward
          break;
        }

        case 'roll_strike': {
          // Rolling Panda bowling ball
          soundEngine.playBounce(1.0);
          b.vx += nx * 150 + animal.vx * 0.8;
          b.vy += ny * 150 + animal.vy * 0.8;
          break;
        }

        case 'jelly_bounce': {
          // Jellyfish trampoline
          soundEngine.playBounce(1.6);
          b.vx = -b.vx * 1.25;
          b.vy = -b.vy * 1.25;
          break;
        }

        case 'herd':
        default: {
          // Capybara / Penguin gentle herd toward exit zone
          const toExitX = level.exitZone.x + level.exitZone.width / 2 - b.x;
          const toExitY = level.exitZone.y + level.exitZone.height / 2 - b.y;
          const exitDist = Math.hypot(toExitX, toExitY) || 1;

          b.vx += (toExitX / exitDist) * 35;
          b.vy += (toExitY / exitDist) * 35;
          break;
        }
      }
    }
  }
}

function spawnEliminationVFX(animal: Animal, b: CountryBall, particles: Particle[]) {
  // 1. Expanding High-Energy Shockwave Ring
  particles.push({
    x: b.x,
    y: b.y,
    vx: 0,
    vy: 0,
    radius: b.radius * 0.8,
    color: b.color || '#ffffff',
    alpha: 1,
    life: 0,
    maxLife: 0.28,
    type: 'shockwave'
  });

  // 2. Visceral Country Flag Shards / Confetti Explosion in Nation's True Colors
  const flagColors = b.country.colors.filter(Boolean) as string[];
  const shardCount = 10 + Math.floor(Math.random() * 6);

  for (let i = 0; i < shardCount; i++) {
    const angle = (i / shardCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
    const speed = 70 + Math.random() * 120;
    const color = flagColors[i % flagColors.length] || b.color || '#ffffff';

    particles.push({
      x: b.x,
      y: b.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 25,
      radius: 3 + Math.random() * 3,
      width: 6 + Math.random() * 4,
      height: 4 + Math.random() * 3,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 12,
      color,
      alpha: 1,
      life: 0,
      maxLife: 0.5 + Math.random() * 0.3,
      type: 'shard'
    });
  }

  // 3. Golden Sparkle Stars
  for (let i = 0; i < 4; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 60;
    particles.push({
      x: b.x,
      y: b.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 20,
      radius: 4 + Math.random() * 3,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: 5,
      color: '#ffd700',
      alpha: 1,
      life: 0,
      maxLife: 0.45,
      type: 'star'
    });
  }

  // 4. Cartoon Poof Smoke Clouds
  for (let i = 0; i < 4; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 20 + Math.random() * 35;
    particles.push({
      x: b.x + (Math.random() - 0.5) * 8,
      y: b.y + (Math.random() - 0.5) * 8,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 15,
      radius: 6 + Math.random() * 6,
      color: '#e2e8f0',
      alpha: 0.7,
      life: 0,
      maxLife: 0.35 + Math.random() * 0.15,
      type: 'smoke'
    });
  }

  // 5. Themed Predator SFX and Archetype Particles
  switch (animal.type) {
    case 'whale':
    case 'orca':
    case 'shark':
    case 'kraken':
    case 'octopus': {
      soundEngine.playBubblePop();
      soundEngine.playSplash();
      for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 40 + Math.random() * 90;
        particles.push({
          x: b.x,
          y: b.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          radius: 3 + Math.random() * 5,
          color: i % 2 === 0 ? '#ffffff' : '#70cfff',
          alpha: 1,
          life: 0,
          maxLife: 0.5 + Math.random() * 0.25,
          type: 'bubble'
        });
      }
      break;
    }

    case 'frog':
    case 'chameleon': {
      soundEngine.playBubblePop();
      soundEngine.playTongueSnap();
      break;
    }

    case 'eagle':
    case 'bat': {
      soundEngine.playBubblePop();
      for (let i = 0; i < 6; i++) {
        const angle = Math.random() * Math.PI * 2;
        particles.push({
          x: b.x,
          y: b.y,
          vx: Math.cos(angle) * 50,
          vy: Math.sin(angle) * 50 - 20,
          radius: 5 + Math.random() * 4,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 4,
          color: animal.secondaryColor || '#f5f5f5',
          alpha: 0.9,
          life: 0,
          maxLife: 0.5,
          type: 'feather'
        });
      }
      break;
    }

    case 'dragon':
    case 'dinosaur': {
      soundEngine.playAnimalRoar(animal.type);
      for (let i = 0; i < 10; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 50 + Math.random() * 90;
        particles.push({
          x: b.x,
          y: b.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 20,
          radius: 3 + Math.random() * 4,
          color: i % 3 === 0 ? '#ffea00' : i % 3 === 1 ? '#ff5722' : '#ff1744',
          alpha: 1,
          life: 0,
          maxLife: 0.4,
          type: 'ember'
        });
      }
      break;
    }

    default: {
      soundEngine.playBubblePop();
      break;
    }
  }
}
