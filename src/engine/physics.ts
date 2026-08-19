import { CountryBall, Obstacle, Particle, LevelConfig } from '../types/game';
import { soundEngine } from './audio';

// Spatial Hash Grid for ultra-fast broadphase collision
class SpatialHash {
  private cellSize: number;
  private grid: Map<string, number[]> = new Map();

  constructor(cellSize: number = 60) {
    this.cellSize = cellSize;
  }

  private getKey(x: number, y: number): string {
    const gx = Math.floor(x / this.cellSize);
    const gy = Math.floor(y / this.cellSize);
    return `${gx},${gy}`;
  }

  public clear() {
    this.grid.clear();
  }

  public insert(index: number, x: number, y: number, radius: number) {
    const minGx = Math.floor((x - radius) / this.cellSize);
    const maxGx = Math.floor((x + radius) / this.cellSize);
    const minGy = Math.floor((y - radius) / this.cellSize);
    const maxGy = Math.floor((y + radius) / this.cellSize);

    for (let gx = minGx; gx <= maxGx; gx++) {
      for (let gy = minGy; gy <= maxGy; gy++) {
        const key = `${gx},${gy}`;
        let list = this.grid.get(key);
        if (!list) {
          list = [];
          this.grid.set(key, list);
        }
        list.push(index);
      }
    }
  }

  public getNearby(x: number, y: number, radius: number): number[] {
    const minGx = Math.floor((x - radius) / this.cellSize);
    const maxGx = Math.floor((x + radius) / this.cellSize);
    const minGy = Math.floor((y - radius) / this.cellSize);
    const maxGy = Math.floor((y + radius) / this.cellSize);

    const candidates = new Set<number>();
    for (let gx = minGx; gx <= maxGx; gx++) {
      for (let gy = minGy; gy <= maxGy; gy++) {
        const list = this.grid.get(`${gx},${gy}`);
        if (list) {
          for (let i = 0; i < list.length; i++) {
            candidates.add(list[i]);
          }
        }
      }
    }
    return Array.from(candidates);
  }
}

const spatialHash = new SpatialHash(70);

/**
 * Updates physics for all country balls, obstacles, and particles
 */
export function updatePhysics(
  balls: CountryBall[],
  level: LevelConfig,
  particles: Particle[],
  dt: number,
  speedMultiplier: number = 1
) {
  const scaledDt = Math.min(dt, 0.05) * speedMultiplier;
  const subSteps = 2;
  const subDt = scaledDt / subSteps;

  for (let step = 0; step < subSteps; step++) {
    // 1. Update Dynamic Obstacles (Spinners, Pendulums, Moving Pistons)
    updateObstacles(level.obstacles, subDt);

    // 2. Build Spatial Hash for Active Country Balls
    spatialHash.clear();
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      if (b.isAlive && !b.isEscaped) {
        spatialHash.insert(i, b.x, b.y, b.radius);
      }
    }

    // 3. Integrate Ball Velocities and Positions
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      if (!b.isAlive || b.isEscaped) continue;

      // Apply Base Gravity
      b.vx += level.gravity.x * subDt;
      b.vy += level.gravity.y * subDt;

      // Environment Physics (Water drag, Ice friction, Mud, Wind)
      applyEnvironmentForces(b, level, subDt, particles);

      // Integrate position
      b.x += b.vx * subDt;
      b.y += b.vy * subDt;

      // Unstuck Watchdog
      const speedSq = b.vx * b.vx + b.vy * b.vy;
      if (speedSq < 15) {
        b.stuckTimer += subDt;
        if (b.stuckTimer > 2.0) {
          // Gentle pop impulse towards level center or exit
          const dx = level.exitZone.x + level.exitZone.width / 2 - b.x;
          const dy = level.exitZone.y + level.exitZone.height / 2 - b.y;
          const dist = Math.hypot(dx, dy) || 1;
          b.vx += (dx / dist) * 120 + (Math.random() - 0.5) * 80;
          b.vy += (dy / dist) * 120 + (Math.random() - 0.5) * 80;
          b.stuckTimer = 0;
        }
      } else {
        b.stuckTimer = 0;
      }

      // Keep inside world bounding box
      const minX = b.radius;
      const maxX = level.worldWidth - b.radius;
      const minY = b.radius;
      const maxY = level.worldHeight - b.radius;

      if (b.x < minX) {
        b.x = minX;
        b.vx = -b.vx * b.restitution;
        spawnWallSpark(particles, minX, b.y, 1, 0, Math.abs(b.vx));
      } else if (b.x > maxX) {
        b.x = maxX;
        b.vx = -b.vx * b.restitution;
        spawnWallSpark(particles, maxX, b.y, -1, 0, Math.abs(b.vx));
      }

      if (b.y < minY) {
        b.y = minY;
        b.vy = -b.vy * b.restitution;
        spawnWallSpark(particles, b.x, minY, 0, 1, Math.abs(b.vy));
      } else if (b.y > maxY) {
        b.y = maxY;
        b.vy = -b.vy * b.restitution;
        spawnWallSpark(particles, b.x, maxY, 0, -1, Math.abs(b.vy));
      }

      // Check Exit Zone
      const ez = level.exitZone;
      if (
        b.x >= ez.x &&
        b.x <= ez.x + ez.width &&
        b.y >= ez.y &&
        b.y <= ez.y + ez.height
      ) {
        b.isEscaped = true;
        soundEngine.playEscapePortal();
        // Emit sparkling escape particles
        createEscapeParticles(particles, b.x, b.y, b.color);
      }
    }

    // 4. Ball-to-Ball Elastic Collisions (Spatial Hash optimized)
    for (let i = 0; i < balls.length; i++) {
      const b1 = balls[i];
      if (!b1.isAlive || b1.isEscaped) continue;

      const nearbyIndices = spatialHash.getNearby(b1.x, b1.y, b1.radius * 2);
      for (const j of nearbyIndices) {
        if (j <= i) continue;
        const b2 = balls[j];
        if (!b2.isAlive || b2.isEscaped) continue;

        resolveBallCollision(b1, b2, particles);
      }
    }

    // 5. Ball-to-Obstacle Collisions & Environmental Triggers
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      if (!b.isAlive || b.isEscaped) continue;

      for (const obs of level.obstacles) {
        resolveObstacleCollision(b, obs, particles);
      }
    }
  }

  // 6. Update Particle Lifecycles
  updateParticles(particles, scaledDt);

  // 7. Update Ball Visual Trails
  for (const b of balls) {
    if (b.isAlive && !b.isEscaped) {
      if (Math.hypot(b.vx, b.vy) > 100) {
        b.trail.unshift({ x: b.x, y: b.y, alpha: 0.5 });
        if (b.trail.length > 6) b.trail.pop();
      } else {
        if (b.trail.length > 0) b.trail.pop();
      }
    } else {
      b.trail = [];
    }
  }
}

function applyEnvironmentForces(b: CountryBall, level: LevelConfig, dt: number, particles: Particle[]) {
  // Theme-specific fluid dynamics
  switch (level.theme) {
    case 'ocean':
    case 'coral_reef':
    case 'ancient_ruins': {
      // Buoyancy and water drag
      const waterDrag = level.waterDrag || 0.985;
      b.vx *= Math.pow(waterDrag, dt * 60);
      b.vy *= Math.pow(waterDrag, dt * 60);
      // Gentle underwater buoyant wobble
      b.vx += Math.sin(b.y * 0.05 + performance.now() * 0.002) * 8 * dt;

      // Occasional gentle water bubble from fast balls
      if (Math.hypot(b.vx, b.vy) > 160 && Math.random() < 0.04) {
        particles.push({
          x: b.x + (Math.random() - 0.5) * 6,
          y: b.y + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 15,
          vy: -(20 + Math.random() * 30),
          radius: 2 + Math.random() * 3,
          color: '#70cfff',
          alpha: 0.8,
          life: 0,
          maxLife: 0.45,
          type: 'bubble'
        });
      }
      break;
    }
    case 'ice': {
      // Extremely low friction sliding
      const iceFriction = 0.999;
      b.vx *= Math.pow(iceFriction, dt * 60);
      b.vy *= Math.pow(iceFriction, dt * 60);
      break;
    }
    case 'swamp': {
      // Murky dampening
      b.vx *= Math.pow(0.96, dt * 60);
      b.vy *= Math.pow(0.96, dt * 60);
      break;
    }
    case 'sky': {
      // Updrafts & wind lift
      b.vy -= 40 * dt; // Updraft lift
      b.vx += Math.sin(performance.now() * 0.001) * 20 * dt;
      break;
    }
    case 'space': {
      // Zero drag in cosmic void
      b.vx *= Math.pow(0.9999, dt * 60);
      b.vy *= Math.pow(0.9999, dt * 60);
      break;
    }
    case 'desert': {
      // Sand friction
      b.vx *= Math.pow(0.975, dt * 60);
      b.vy *= Math.pow(0.975, dt * 60);
      break;
    }
    default:
      break;
  }
}

function spawnWallSpark(particles: Particle[], x: number, y: number, nx: number, ny: number, speed: number) {
  if (speed < 70) return;
  const count = speed > 200 ? 3 : 1;
  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,
      vx: nx * (40 + Math.random() * 60) + (Math.random() - 0.5) * 40,
      vy: ny * (40 + Math.random() * 60) + (Math.random() - 0.5) * 40,
      radius: 2 + Math.random() * 2,
      color: '#ffd54f',
      alpha: 0.9,
      life: 0,
      maxLife: 0.18,
      type: 'spark'
    });
  }
}

function resolveBallCollision(b1: CountryBall, b2: CountryBall, particles: Particle[]) {
  const dx = b2.x - b1.x;
  const dy = b2.y - b1.y;
  const dist = Math.hypot(dx, dy);
  const minDist = b1.radius + b2.radius;

  if (dist < minDist && dist > 0.001) {
    const nx = dx / dist;
    const ny = dy / dist;

    // Separate overlapping balls
    const overlap = minDist - dist;
    const separationFactor = 0.5;
    b1.x -= nx * overlap * separationFactor;
    b1.y -= ny * overlap * separationFactor;
    b2.x += nx * overlap * separationFactor;
    b2.y += ny * overlap * separationFactor;

    // Relative velocity
    const kx = b1.vx - b2.vx;
    const ky = b1.vy - b2.vy;
    const p = 2 * (nx * kx + ny * ky) / (b1.mass + b2.mass);

    const restitution = (b1.restitution + b2.restitution) * 0.5;
    b1.vx -= p * b2.mass * nx * (1 + restitution) * 0.5;
    b1.vy -= p * b2.mass * ny * (1 + restitution) * 0.5;
    b2.vx += p * b1.mass * nx * (1 + restitution) * 0.5;
    b2.vy += p * b1.mass * ny * (1 + restitution) * 0.5;

    // Physical impact metrics
    const impactSpeed = Math.abs(nx * kx + ny * ky);

    // Audio Trigger
    if (impactSpeed > 60) {
      soundEngine.playMarbleClack(Math.min(2.5, impactSpeed / 120));
    }

    // Subtle Visual Collision Particles at Contact Point
    if (impactSpeed > 75) {
      const midX = (b1.x + b2.x) * 0.5;
      const midY = (b1.y + b2.y) * 0.5;
      const sparkCount = impactSpeed > 220 ? 4 : 2;

      for (let k = 0; k < sparkCount; k++) {
        const tangentX = -ny;
        const tangentY = nx;
        const side = k % 2 === 0 ? 1 : -1;
        particles.push({
          x: midX,
          y: midY,
          vx: tangentX * side * (30 + Math.random() * 50) + (Math.random() - 0.5) * 20,
          vy: tangentY * side * (30 + Math.random() * 50) + (Math.random() - 0.5) * 20,
          radius: 2 + Math.random() * 2,
          color: k % 2 === 0 ? b1.color : b2.color,
          alpha: 0.9,
          life: 0,
          maxLife: 0.15 + Math.random() * 0.1,
          type: 'spark'
        });
      }

      // Hard Collision Mini Shockwave Ring
      if (impactSpeed > 240) {
        particles.push({
          x: midX,
          y: midY,
          vx: 0,
          vy: 0,
          radius: 4,
          color: '#ffffff',
          alpha: 0.8,
          life: 0,
          maxLife: 0.18,
          type: 'shockwave'
        });
      }
    }
  }
}

function updateObstacles(obstacles: Obstacle[], dt: number) {
  for (const obs of obstacles) {
    if (obs.type === 'spinner' && obs.angularVelocity !== undefined) {
      obs.angle = (obs.angle || 0) + obs.angularVelocity * dt;
    } else if (obs.type === 'pendulum') {
      obs.angle = Math.sin(performance.now() * 0.002 * (obs.direction || 1)) * 0.85;
    } else if (obs.type === 'piston') {
      if (obs.vx !== undefined && obs.minX !== undefined && obs.maxX !== undefined) {
        obs.x += obs.vx * dt;
        if (obs.x < obs.minX || obs.x > obs.maxX) {
          obs.vx = -obs.vx;
        }
      }
      if (obs.vy !== undefined && obs.minY !== undefined && obs.maxY !== undefined) {
        obs.y += obs.vy * dt;
        if (obs.y < obs.minY || obs.y > obs.maxY) {
          obs.vy = -obs.vy;
        }
      }
    }
  }
}

function resolveObstacleCollision(b: CountryBall, obs: Obstacle, particles: Particle[]) {
  switch (obs.type) {
    case 'bumper': {
      const radius = obs.radius || obs.width / 2;
      const dx = b.x - obs.x;
      const dy = b.y - obs.y;
      const dist = Math.hypot(dx, dy);
      const minDist = b.radius + radius;

      if (dist < minDist && dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;
        // Bumper super bounce
        b.x = obs.x + nx * minDist;
        b.y = obs.y + ny * minDist;
        const bSpeed = Math.hypot(b.vx, b.vy);
        const impulse = Math.max(bSpeed * 1.3, 350);
        b.vx = nx * impulse;
        b.vy = ny * impulse;
        soundEngine.playBounce(1.3);

        // Flash bumper shockwave ring
        particles.push({
          x: obs.x,
          y: obs.y,
          vx: 0,
          vy: 0,
          radius: radius,
          color: obs.color || '#ffcc00',
          alpha: 1,
          life: 0,
          maxLife: 0.22,
          type: 'shockwave'
        });

        // Flash spark particles
        for (let k = 0; k < 6; k++) {
          particles.push({
            x: b.x,
            y: b.y,
            vx: (Math.random() - 0.5) * 120 + nx * 90,
            vy: (Math.random() - 0.5) * 120 + ny * 90,
            radius: 3 + Math.random() * 3,
            color: obs.color || '#ffcc00',
            alpha: 1,
            life: 0,
            maxLife: 0.25,
            type: 'spark'
          });
        }
      }
      break;
    }

    case 'wall':
    case 'piston': {
      // Axis-aligned bounding box collision
      const closestX = Math.max(obs.x, Math.min(b.x, obs.x + obs.width));
      const closestY = Math.max(obs.y, Math.min(b.y, obs.y + obs.height));

      const dx = b.x - closestX;
      const dy = b.y - closestY;
      const dist = Math.hypot(dx, dy);

      if (dist < b.radius) {
        if (dist > 0.001) {
          const nx = dx / dist;
          const ny = dy / dist;
          b.x = closestX + nx * b.radius;
          b.y = closestY + ny * b.radius;

          const dot = b.vx * nx + b.vy * ny;
          if (dot < 0) {
            b.vx = (b.vx - 2 * dot * nx) * b.restitution;
            b.vy = (b.vy - 2 * dot * ny) * b.restitution;

            if (Math.abs(dot) > 60) {
              spawnWallSpark(particles, closestX, closestY, nx, ny, Math.abs(dot));
            }
          }
        } else {
          // Inside wall push out
          b.y = obs.y - b.radius;
          b.vy = -Math.abs(b.vy) * b.restitution;
        }
      }
      break;
    }

    case 'spinner': {
      // Rotated rectangular bar
      const angle = obs.angle || 0;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      // Transform ball to spinner's local coordinate system
      const localX = cos * (b.x - obs.x) - sin * (b.y - obs.y);
      const localY = sin * (b.x - obs.x) + cos * (b.y - obs.y);

      const halfW = obs.width / 2;
      const halfH = obs.height / 2;

      const closestLocalX = Math.max(-halfW, Math.min(localX, halfW));
      const closestLocalY = Math.max(-halfH, Math.min(localY, halfH));

      const ldx = localX - closestLocalX;
      const ldy = localY - closestLocalY;
      const localDist = Math.hypot(ldx, ldy);

      if (localDist < b.radius && localDist > 0.001) {
        const lnx = ldx / localDist;
        const lny = ldy / localDist;

        // Transform normal back to world
        const wnx = Math.cos(angle) * lnx - Math.sin(angle) * lny;
        const wny = Math.sin(angle) * lnx + Math.cos(angle) * lny;

        b.x = obs.x + (Math.cos(angle) * (closestLocalX + lnx * b.radius) - Math.sin(angle) * (closestLocalY + lny * b.radius));
        b.y = obs.y + (Math.sin(angle) * (closestLocalX + lnx * b.radius) + Math.cos(angle) * (closestLocalY + lny * b.radius));

        // Rotational tangential speed transfer
        const tangentVx = -(obs.angularVelocity || 0) * (b.y - obs.y);
        const tangentVy = (obs.angularVelocity || 0) * (b.x - obs.x);

        b.vx = wnx * 180 + tangentVx * 0.8;
        b.vy = wny * 180 + tangentVy * 0.8;
        soundEngine.playBounce(1.1);

        // Directional sparks
        for (let k = 0; k < 3; k++) {
          particles.push({
            x: b.x,
            y: b.y,
            vx: wnx * 60 + tangentVx * 0.4 + (Math.random() - 0.5) * 30,
            vy: wny * 60 + tangentVy * 0.4 + (Math.random() - 0.5) * 30,
            radius: 2.5,
            color: '#ff9800',
            alpha: 1,
            life: 0,
            maxLife: 0.2,
            type: 'spark'
          });
        }
      }
      break;
    }

    case 'current_zone': {
      if (
        b.x >= obs.x &&
        b.x <= obs.x + obs.width &&
        b.y >= obs.y &&
        b.y <= obs.y + obs.height
      ) {
        if (obs.force) {
          b.vx += obs.force.x * 0.016;
          b.vy += obs.force.y * 0.016;
        }
      }
      break;
    }

    case 'wind_gust': {
      if (
        b.x >= obs.x &&
        b.x <= obs.x + obs.width &&
        b.y >= obs.y &&
        b.y <= obs.y + obs.height
      ) {
        b.vx += (obs.force?.x || 150) * 0.016;
        b.vy += (obs.force?.y || -100) * 0.016;
      }
      break;
    }

    case 'whirlpool': {
      const radius = obs.radius || obs.width / 2;
      const dx = obs.x - b.x;
      const dy = obs.y - b.y;
      const dist = Math.hypot(dx, dy);

      if (dist < radius && dist > 5) {
        const pull = ((radius - dist) / radius) * (obs.strength || 180);
        // Inward suction + tangential spin
        const nx = dx / dist;
        const ny = dy / dist;
        const tx = -ny;
        const ty = nx;

        b.vx += (nx * pull + tx * pull * 1.2) * 0.016;
        b.vy += (ny * pull + ty * pull * 1.2) * 0.016;
      }
      break;
    }

    case 'mud_pit': {
      if (
        b.x >= obs.x &&
        b.x <= obs.x + obs.width &&
        b.y >= obs.y &&
        b.y <= obs.y + obs.height
      ) {
        // Slow down in mud
        b.vx *= 0.85;
        b.vy *= 0.85;
      }
      break;
    }

    case 'ice_patch': {
      if (
        b.x >= obs.x &&
        b.x <= obs.x + obs.width &&
        b.y >= obs.y &&
        b.y <= obs.y + obs.height
      ) {
        // Accelerate sliding
        b.vx *= 1.02;
        b.vy *= 1.02;
      }
      break;
    }

    default:
      break;
  }
}

function updateParticles(particles: Particle[], dt: number) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += dt;
    if (p.life >= p.maxLife) {
      particles.splice(i, 1);
      continue;
    }

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    if (p.type === 'shockwave') {
      p.radius += 130 * dt;
      p.alpha = Math.max(0, 1 - Math.pow(p.life / p.maxLife, 1.4));
    } else if (p.type === 'confetti' || p.type === 'shard') {
      p.vx *= Math.pow(0.92, dt * 60);
      p.vy += 90 * dt;
      p.rotation = (p.rotation || 0) + (p.rotationSpeed || 5) * dt;
      p.alpha = 1 - p.life / p.maxLife;
    } else if (p.type === 'spark') {
      p.vx *= Math.pow(0.94, dt * 60);
      p.vy += 80 * dt;
      p.alpha = 1 - p.life / p.maxLife;
    } else if (p.type === 'bubble') {
      p.vy -= 35 * dt; // Bubbles float up
      p.vx += Math.sin(p.life * 10) * 15 * dt;
      p.alpha = 1 - p.life / p.maxLife;
    } else if (p.type === 'smoke' || p.type === 'dust') {
      p.radius *= 1 + 0.6 * dt;
      p.vy -= 16 * dt;
      p.vx *= 0.96;
      p.alpha = 1 - p.life / p.maxLife;
    } else if (p.type === 'ember') {
      p.vy -= 40 * dt;
      p.vx += Math.sin(p.life * 8) * 18 * dt;
      p.alpha = 1 - p.life / p.maxLife;
    } else if (p.type === 'star') {
      p.rotation = (p.rotation || 0) + 4 * dt;
      p.vx *= 0.95;
      p.vy += 25 * dt;
      p.alpha = 1 - p.life / p.maxLife;
    } else if (p.type === 'splash') {
      p.vy += 200 * dt;
      p.alpha = 1 - p.life / p.maxLife;
    } else {
      p.alpha = 1 - p.life / p.maxLife;
    }
  }
}

function createEscapeParticles(particles: Particle[], x: number, y: number, color: string) {
  // Safe portal escape golden aura + stars
  particles.push({
    x,
    y,
    vx: 0,
    vy: 0,
    radius: 12,
    color: '#00f2fe',
    alpha: 1,
    life: 0,
    maxLife: 0.35,
    type: 'shockwave'
  });

  for (let i = 0; i < 10; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 80;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      radius: 3 + Math.random() * 3,
      color: i % 2 === 0 ? '#ffea00' : color,
      alpha: 1,
      life: 0,
      maxLife: 0.45,
      type: 'star'
    });
  }
}
