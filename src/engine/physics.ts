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
      applyEnvironmentForces(b, level, subDt);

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
      } else if (b.x > maxX) {
        b.x = maxX;
        b.vx = -b.vx * b.restitution;
      }

      if (b.y < minY) {
        b.y = minY;
        b.vy = -b.vy * b.restitution;
      } else if (b.y > maxY) {
        b.y = maxY;
        b.vy = -b.vy * b.restitution;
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

        resolveBallCollision(b1, b2);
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

function applyEnvironmentForces(b: CountryBall, level: LevelConfig, dt: number) {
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
    default: {
      const friction = level.friction || 0.992;
      b.vx *= Math.pow(friction, dt * 60);
      b.vy *= Math.pow(friction, dt * 60);
      break;
    }
  }
}

function resolveBallCollision(b1: CountryBall, b2: CountryBall) {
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

        // Flash spark particles
        for (let k = 0; k < 4; k++) {
          particles.push({
            x: b.x,
            y: b.y,
            vx: (Math.random() - 0.5) * 120 + nx * 80,
            vy: (Math.random() - 0.5) * 120 + ny * 80,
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

        b.vx += (nx * pull * 0.4 + tx * pull) * 0.016;
        b.vy += (ny * pull * 0.4 + ty * pull) * 0.016;
      }
      break;
    }

    case 'sticky_web': {
      const radius = obs.radius || obs.width / 2;
      const dist = Math.hypot(b.x - obs.x, b.y - obs.y);
      if (dist < radius + b.radius) {
        // Slow down significantly
        b.vx *= 0.88;
        b.vy *= 0.88;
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
    p.alpha = 1 - p.life / p.maxLife;

    if (p.type === 'bubble') {
      p.vy -= 30 * dt; // Bubbles float up
      p.vx += Math.sin(p.life * 10) * 15 * dt;
    } else if (p.type === 'smoke' || p.type === 'dust') {
      p.radius *= 1 + 0.4 * dt;
      p.vy -= 10 * dt;
    } else if (p.type === 'spark') {
      p.vy += 60 * dt;
    }

    if (p.rotation !== undefined && p.rotationSpeed !== undefined) {
      p.rotation += p.rotationSpeed * dt;
    }
  }
}

function createEscapeParticles(particles: Particle[], x: number, y: number, color: string) {
  for (let i = 0; i < 8; i++) {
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
