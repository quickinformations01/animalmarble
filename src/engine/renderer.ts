import {
  Animal,
  CameraState,
  CountryBall,
  LevelConfig,
  Obstacle,
  Particle
} from '../types/game';
import { getOrCreateCountryBallTexture } from '../data/countries';
import { WeatherState, drawWeatherBackground, drawWeatherForeground } from './weather';

export function renderGame(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  viewHeight: number,
  level: LevelConfig,
  balls: CountryBall[],
  animals: Animal[],
  particles: Particle[],
  camera: CameraState,
  gameTime: number,
  weather?: WeatherState | null
) {
  // Clear canvas
  ctx.save();
  ctx.fillStyle = '#0a0d14';
  ctx.fillRect(0, 0, viewWidth, viewHeight);

  // Apply Camera Transform with responsive horizontal base scale
  ctx.save();
  const cx = viewWidth / 2;
  const cy = viewHeight / 2;

  // Screen shake offset
  let shakeX = 0;
  let shakeY = 0;
  if (camera.shakeIntensity > 0) {
    shakeX = (Math.random() - 0.5) * camera.shakeIntensity;
    shakeY = (Math.random() - 0.5) * camera.shakeIntensity;
  }

  const baseScale = Math.max(0.15, Math.min(viewWidth / 1440, viewHeight / 900));
  ctx.translate(cx + shakeX, cy + shakeY);
  ctx.scale(baseScale * camera.zoom, baseScale * camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  // 1. Draw Environmental Background
  drawEnvironmentBackground(ctx, level, gameTime);

  // 2. Draw Weather Background Layer (Lightning, stardust, distant mist)
  if (weather) {
    drawWeatherBackground(ctx, weather, level.worldWidth, level.worldHeight, gameTime);
  }

  // 3. Draw Environmental Hazards & Obstacles
  drawObstacles(ctx, level.obstacles, gameTime);

  // 4. Draw Exit Portal / Safe Haven
  drawExitZone(ctx, level.exitZone, gameTime);

  // 5. Draw Country Balls
  drawCountryBalls(ctx, balls, level);

  // 6. Draw Procedural Animals
  drawAnimals(ctx, animals, gameTime);

  // 7. Draw Visual Action Particles (Collisions, Eliminations, Sparks, Shards)
  drawParticles(ctx, particles);

  // 8. Draw Weather Foreground Layer (Rain streaks, snowflakes, leaves, ash, sand)
  if (weather) {
    drawWeatherForeground(ctx, weather, level.worldWidth, level.worldHeight, gameTime);
  }

  // Restore camera
  ctx.restore();
  ctx.restore();
}

function drawEnvironmentBackground(
  ctx: CanvasRenderingContext2D,
  level: LevelConfig,
  time: number
) {
  const w = level.worldWidth;
  const h = level.worldHeight;

  switch (level.theme) {
    case 'ocean':
    case 'coral_reef':
    case 'ancient_ruins': {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#0c3559');
      grad.addColorStop(0.5, '#07213d');
      grad.addColorStop(1, '#020f1e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Light Caustics / Sun Rays
      ctx.save();
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = '#68d8d6';
      for (let i = 0; i < 6; i++) {
        const x = (i * 260 + Math.sin(time * 0.001 + i) * 60) % w;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 180, h);
        ctx.lineTo(x + 120, h);
        ctx.lineTo(x - 60, 0);
        ctx.fill();
      }
      ctx.restore();

      // Seaweed / Coral at bottom
      ctx.save();
      ctx.fillStyle = '#0d5c48';
      for (let i = 0; i < w; i += 45) {
        const swH = 60 + Math.sin(i * 0.1) * 35;
        const sway = Math.sin(time * 0.002 + i * 0.05) * 15;
        ctx.beginPath();
        ctx.moveTo(i, h);
        ctx.quadraticCurveTo(i + sway, h - swH * 0.5, i + sway * 1.5, h - swH);
        ctx.quadraticCurveTo(i + sway * 0.8, h - swH * 0.5, i + 12, h);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'ice': {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#102a43');
      grad.addColorStop(0.6, '#243b53');
      grad.addColorStop(1, '#486581');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Aurora Borealis
      ctx.save();
      ctx.globalAlpha = 0.12;
      const auroraGrad = ctx.createLinearGradient(0, 0, w, 0);
      auroraGrad.addColorStop(0, '#38ef7d');
      auroraGrad.addColorStop(0.5, '#11998e');
      auroraGrad.addColorStop(1, '#00f2fe');
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(0, 100);
      for (let x = 0; x <= w; x += 60) {
        const y = 140 + Math.sin(x * 0.005 + time * 0.001) * 50;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, 0);
      ctx.lineTo(0, 0);
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'jungle':
    case 'swamp': {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#0a2312');
      grad.addColorStop(0.7, '#133519');
      grad.addColorStop(1, '#1b4320');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Canopy foliage silhouettes
      ctx.save();
      ctx.fillStyle = 'rgba(6, 26, 12, 0.45)';
      for (let x = 0; x < w; x += 120) {
        ctx.beginPath();
        ctx.arc(x, 0, 90 + (x % 50), 0, Math.PI);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'sky': {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#1a365d');
      grad.addColorStop(0.4, '#2b6cb0');
      grad.addColorStop(1, '#90cdf4');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Floating clouds
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      for (let i = 0; i < 5; i++) {
        const cloudX = ((i * 320 + time * 0.02) % (w + 200)) - 100;
        const cloudY = 120 + i * 140;
        ctx.beginPath();
        ctx.arc(cloudX, cloudY, 45, 0, Math.PI * 2);
        ctx.arc(cloudX + 35, cloudY - 15, 55, 0, Math.PI * 2);
        ctx.arc(cloudX + 75, cloudY, 40, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'space': {
      ctx.fillStyle = '#060714';
      ctx.fillRect(0, 0, w, h);

      // Starfield
      ctx.save();
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 80; i++) {
        const sx = ((i * 12345) % w);
        const sy = ((i * 67891) % h);
        const sz = 1 + ((i * 13) % 3);
        ctx.globalAlpha = 0.3 + 0.7 * Math.sin(time * 0.003 + i);
        ctx.fillRect(sx, sy, sz, sz);
      }
      ctx.restore();
      break;
    }

    default: {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#181b26');
      grad.addColorStop(1, '#232938');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      break;
    }
  }

  // Arena Border Glow
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, w - 40, h - 40);
  ctx.restore();
}

function drawObstacles(
  ctx: CanvasRenderingContext2D,
  obstacles: Obstacle[],
  time: number
) {
  for (const obs of obstacles) {
    switch (obs.type) {
      case 'bumper': {
        const r = obs.radius || obs.width / 2;
        ctx.save();
        ctx.translate(obs.x, obs.y);

        // Outer pulsing ring
        const pulse = Math.sin(time * 0.006 + obs.x) * 3;
        ctx.beginPath();
        ctx.arc(0, 0, r + pulse, 0, Math.PI * 2);
        ctx.fillStyle = obs.color || '#ff0055';
        ctx.shadowColor = obs.color || '#ff0055';
        ctx.shadowBlur = 12;
        ctx.fill();

        // Inner metallic core
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();

        ctx.restore();
        break;
      }

      case 'spinner': {
        ctx.save();
        ctx.translate(obs.x, obs.y);
        ctx.rotate(obs.angle || 0);

        ctx.fillStyle = '#4a5568';
        ctx.shadowColor = '#00e5ff';
        ctx.shadowBlur = 8;
        ctx.fillRect(-obs.width / 2, -obs.height / 2, obs.width, obs.height);

        // Center pivot
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#00e5ff';
        ctx.fill();

        ctx.restore();
        break;
      }

      case 'pendulum': {
        ctx.save();
        ctx.translate(obs.x, obs.y);
        ctx.rotate(obs.angle || 0);

        // Arm
        ctx.strokeStyle = '#718096';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, obs.height);
        ctx.stroke();

        // Heavy weight
        ctx.beginPath();
        ctx.arc(0, obs.height, 26, 0, Math.PI * 2);
        ctx.fillStyle = '#e53e3e';
        ctx.shadowColor = '#e53e3e';
        ctx.shadowBlur = 10;
        ctx.fill();

        ctx.restore();
        break;
      }

      case 'wall': {
        ctx.save();
        ctx.fillStyle = '#2d3748';
        ctx.strokeStyle = '#4a5568';
        ctx.lineWidth = 2;
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
        ctx.restore();
        break;
      }

      case 'piston': {
        ctx.save();
        ctx.fillStyle = '#e53e3e';
        ctx.shadowColor = '#e53e3e';
        ctx.shadowBlur = 6;
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.restore();
        break;
      }

      case 'whirlpool': {
        const r = obs.radius || obs.width / 2;
        ctx.save();
        ctx.translate(obs.x, obs.y);
        ctx.rotate(time * 0.003);

        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, r * (0.3 + i * 0.2), 0, Math.PI * 1.2);
          ctx.stroke();
        }
        ctx.restore();
        break;
      }

      case 'sticky_web': {
        const r = obs.radius || obs.width / 2;
        ctx.save();
        ctx.translate(obs.x, obs.y);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1.5;

        for (let a = 0; a < 8; a++) {
          const rad = (a / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(rad) * r, Math.sin(rad) * r);
          ctx.stroke();
        }
        for (let ring = 1; ring <= 3; ring++) {
          ctx.beginPath();
          ctx.arc(0, 0, (r / 3) * ring, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        break;
      }

      default:
        break;
    }
  }
}

function drawExitZone(
  ctx: CanvasRenderingContext2D,
  ez: { x: number; y: number; width: number; height: number },
  time: number
) {
  const cx = ez.x + ez.width / 2;
  const cy = ez.y + ez.height / 2;
  const r = Math.min(ez.width, ez.height) * 0.45;

  ctx.save();
  ctx.translate(cx, cy);

  // Swirling Portal Rings
  const spin = time * 0.004;
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.rotate(spin * (i % 2 === 0 ? 1 : -1) + (i * Math.PI) / 3);
    ctx.strokeStyle = i === 0 ? '#00e5ff' : i === 1 ? '#76ff03' : '#ffea00';
    ctx.lineWidth = 3;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, r * (0.5 + i * 0.25), 0, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();
  }

  // Center Portal Core
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
  const coreGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 0.4);
  coreGrad.addColorStop(0, '#ffffff');
  coreGrad.addColorStop(0.7, '#00e5ff');
  coreGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
  ctx.fillStyle = coreGrad;
  ctx.fill();

  // "ESCAPE" text above portal
  ctx.fillStyle = '#76ff03';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SAFE EXIT', 0, -r - 12);

  ctx.restore();
}

function drawCountryBalls(
  ctx: CanvasRenderingContext2D,
  balls: CountryBall[],
  level: LevelConfig
) {
  const activeBalls = balls.filter(b => b.isAlive && !b.isEscaped);
  const remainingCount = activeBalls.length;

  for (const b of balls) {
    if (!b.isAlive || b.isEscaped) continue;

    // 1. Draw motion trail
    if (b.trail.length > 1) {
      ctx.save();
      for (let t = 0; t < b.trail.length; t++) {
        const pt = b.trail[t];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, b.radius * (1 - t / b.trail.length) * 0.8, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.globalAlpha = pt.alpha * (1 - t / b.trail.length) * 0.4;
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Draw cached glossy country ball texture
    const texture = getOrCreateCountryBallTexture(b.country, Math.round(b.radius * 2));
    ctx.drawImage(
      texture,
      b.x - b.radius,
      b.y - b.radius,
      b.radius * 2,
      b.radius * 2
    );

    // 3. Highlight halo for focused ball or when few remain
    if (b.highlight || remainingCount <= 10) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius + 3, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 6;
      ctx.stroke();

      // Country Name Tag when 10 or fewer remain
      if (remainingCount <= 10) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(b.x - 45, b.y - b.radius - 22, 90, 18);
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 1;
        ctx.strokeRect(b.x - 45, b.y - b.radius - 22, 90, 18);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.country.name.slice(0, 12), b.x, b.y - b.radius - 13);
      }
      ctx.restore();
    }
  }
}

function drawAnimals(
  ctx: CanvasRenderingContext2D,
  animals: Animal[],
  time: number
) {
  for (const animal of animals) {
    if (animal.entered === false) {
      continue; // Has not entered the arena yet
    }

    ctx.save();
    ctx.translate(animal.x, animal.y);
    ctx.rotate(animal.angle);

    // Neutral Animal Friendly Aura Ring
    if (animal.role === 'neutral') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, animal.width * 0.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.4)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.restore();
    }

    // Boss Glowing Aura
    if (animal.isBoss) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, animal.width * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 215, 0, 0.15)';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 24;
      ctx.fill();
      ctx.restore();
    }

    // Creature Renderers
    switch (animal.type) {
      case 'whale':
      case 'orca':
      case 'shark':
      case 'dolphin':
        drawAquaticPredator(ctx, animal);
        break;
      case 'capybara':
        drawCapybara(ctx, animal);
        break;
      case 'turtle':
        drawTurtle(ctx, animal);
        break;
      case 'elephant':
        drawElephant(ctx, animal);
        break;
      case 'panda':
        drawPanda(ctx, animal);
        break;
      case 'jellyfish':
        drawJellyfish(ctx, animal);
        break;
      case 'kangaroo':
        drawKangaroo(ctx, animal);
        break;
      case 'frog':
      case 'chameleon':
        drawAmphibian(ctx, animal);
        break;
      case 'eagle':
      case 'bat':
      case 'dragon':
        drawWingedPredator(ctx, animal);
        break;
      case 'octopus':
      case 'kraken':
        drawTentacledBeast(ctx, animal);
        break;
      case 'snake':
        drawSerpent(ctx, animal);
        break;
      case 'dinosaur':
        drawDinosaur(ctx, animal);
        break;
      case 'crab':
        drawCrab(ctx, animal);
        break;
      case 'spider':
        drawSpider(ctx, animal);
        break;
      default:
        drawGenericBeast(ctx, animal);
        break;
    }

    ctx.restore();

    // Draw non-transformed world accessories (e.g. Frog Tongue or Tentacles)
    if (animal.tongue && animal.tongue.active) {
      drawTongue(ctx, animal);
    }
    if (animal.tentacles) {
      drawTentacles(ctx, animal);
    }
  }
}

function drawCapybara(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;

  ctx.save();
  // Round relaxed body
  ctx.fillStyle = animal.color || '#8d6e63';
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.45, h * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Blunt square snout
  ctx.fillStyle = animal.secondaryColor || '#bcaaa4';
  ctx.beginPath();
  ctx.roundRect(w * 0.2, -h * 0.22, w * 0.22, h * 0.44, [6, 12, 12, 6]);
  ctx.fill();

  // Small round ears
  ctx.fillStyle = animal.color;
  ctx.beginPath();
  ctx.arc(w * 0.1, -h * 0.32, 7, 0, Math.PI * 2);
  ctx.fill();

  // Closed relaxed eyes (-_-)
  ctx.strokeStyle = '#3e2723';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(w * 0.22, -h * 0.1, 4, Math.PI, 0);
  ctx.stroke();

  ctx.restore();
}

function drawTurtle(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;

  ctx.save();
  // Big Armored Shell
  ctx.fillStyle = animal.color || '#2e7d32';
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.42, h * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = animal.secondaryColor || '#81c784';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Hexagonal scute pattern
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.strokeRect(-w * 0.2 + i * 16, -h * 0.15, 14, 14);
  }

  // Head
  ctx.fillStyle = animal.secondaryColor || '#81c784';
  ctx.beginPath();
  ctx.arc(w * 0.38, 0, h * 0.18, 0, Math.PI * 2);
  ctx.fill();

  // Flippers / Legs
  ctx.beginPath();
  ctx.ellipse(w * 0.15, -h * 0.4, 16, 8, 0.3, 0, Math.PI * 2);
  ctx.ellipse(w * 0.15, h * 0.4, 16, 8, -0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawElephant(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;

  ctx.save();
  // Big Round Body
  ctx.fillStyle = animal.color || '#546e7a';
  ctx.beginPath();
  ctx.ellipse(-w * 0.05, 0, w * 0.4, h * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Large Ears
  ctx.fillStyle = animal.secondaryColor || '#90a4ae';
  ctx.beginPath();
  ctx.ellipse(w * 0.08, -h * 0.35, 18, 26, 0.2, 0, Math.PI * 2);
  ctx.ellipse(w * 0.08, h * 0.35, 18, 26, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Trunk
  const trunkWiggle = Math.sin(animal.animationPhase * 2) * 12;
  ctx.strokeStyle = animal.color || '#546e7a';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.28, 0);
  ctx.quadraticCurveTo(w * 0.45, trunkWiggle, w * 0.58, 0);
  ctx.stroke();

  // Eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w * 0.22, -h * 0.15, 5, 0, Math.PI * 2);
  ctx.arc(w * 0.22, h * 0.15, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawPanda(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;

  ctx.save();
  // White Body
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.38, 0, Math.PI * 2);
  ctx.fill();

  // Black Patches / Limbs
  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(-w * 0.2, -h * 0.3, 14, 0, Math.PI * 2);
  ctx.arc(-w * 0.2, h * 0.3, 14, 0, Math.PI * 2);
  ctx.arc(w * 0.15, -h * 0.32, 12, 0, Math.PI * 2);
  ctx.arc(w * 0.15, h * 0.32, 12, 0, Math.PI * 2);
  ctx.fill();

  // Eye Patches
  ctx.beginPath();
  ctx.ellipse(w * 0.18, -h * 0.1, 8, 12, 0.4, 0, Math.PI * 2);
  ctx.ellipse(w * 0.18, h * 0.1, 8, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawJellyfish(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;

  ctx.save();
  // Translucent glowing bell
  ctx.fillStyle = 'rgba(156, 39, 176, 0.55)';
  ctx.shadowColor = '#e1bee7';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(w * 0.1, 0, h * 0.35, -Math.PI / 2, Math.PI / 2);
  ctx.fill();

  // Trailing tendrils
  ctx.strokeStyle = '#e1bee7';
  ctx.lineWidth = 2.5;
  for (let i = -3; i <= 3; i++) {
    const sway = Math.sin(animal.animationPhase * 3 + i) * 10;
    ctx.beginPath();
    ctx.moveTo(w * 0.1, i * 6);
    ctx.quadraticCurveTo(-w * 0.2, i * 8 + sway, -w * 0.45, i * 10);
    ctx.stroke();
  }

  ctx.restore();
}

function drawKangaroo(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;

  ctx.save();
  // Body
  ctx.fillStyle = animal.color || '#d84315';
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.4, h * 0.3, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Head & Long Ears
  ctx.beginPath();
  ctx.ellipse(w * 0.3, -h * 0.2, 14, 10, -0.3, 0, Math.PI * 2);
  ctx.ellipse(w * 0.28, -h * 0.42, 6, 16, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Large Tail
  ctx.lineWidth = 10;
  ctx.strokeStyle = animal.color || '#d84315';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w * 0.3, h * 0.1);
  ctx.quadraticCurveTo(-w * 0.45, h * 0.25, -w * 0.55, h * 0.35);
  ctx.stroke();

  ctx.restore();
}

function drawAquaticPredator(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;

  // Streamlined Torpedo Body
  ctx.save();
  ctx.fillStyle = animal.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.45, h * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // White Underbelly
  ctx.fillStyle = animal.secondaryColor;
  ctx.beginPath();
  ctx.ellipse(w * 0.05, h * 0.12, w * 0.35, h * 0.22, 0, 0, Math.PI);
  ctx.fill();

  // Dorsal Fin
  ctx.fillStyle = animal.color;
  ctx.beginPath();
  ctx.moveTo(-w * 0.05, -h * 0.35);
  ctx.lineTo(-w * 0.15, -h * 0.75);
  ctx.lineTo(-w * 0.25, -h * 0.35);
  ctx.fill();

  // Tail Fin Flukes
  const tailSway = Math.sin(animal.animationPhase * 3) * (h * 0.25);
  ctx.beginPath();
  ctx.moveTo(-w * 0.4, 0);
  ctx.lineTo(-w * 0.55, -h * 0.5 + tailSway);
  ctx.lineTo(-w * 0.48, 0);
  ctx.lineTo(-w * 0.55, h * 0.5 + tailSway);
  ctx.closePath();
  ctx.fill();

  // Jaws / Open Mouth
  if (animal.mouthOpen > 0.1) {
    ctx.fillStyle = '#d32f2f';
    ctx.beginPath();
    ctx.arc(w * 0.35, 0, (h * 0.3) * animal.mouthOpen, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
    // Sharp cartoon teeth
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(w * 0.35 - i * 4, -h * 0.15 * animal.mouthOpen + i * 6, 4, 6);
    }
  }

  // Cartoon Eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w * 0.25, -h * 0.18, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(w * 0.27, -h * 0.18, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawAmphibian(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;

  ctx.save();
  // Body
  ctx.fillStyle = animal.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.42, h * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Big Bulging Eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w * 0.2, -h * 0.3, 14, 0, Math.PI * 2);
  ctx.arc(w * 0.2, h * 0.3, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(w * 0.24, -h * 0.3, 7, 0, Math.PI * 2);
  ctx.arc(w * 0.24, h * 0.3, 7, 0, Math.PI * 2);
  ctx.fill();

  // Folded hind legs
  ctx.fillStyle = animal.color;
  ctx.beginPath();
  ctx.ellipse(-w * 0.25, -h * 0.4, w * 0.2, h * 0.15, -0.4, 0, Math.PI * 2);
  ctx.ellipse(-w * 0.25, h * 0.4, w * 0.2, h * 0.15, 0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawWingedPredator(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;
  const flap = animal.wings?.flapAngle || 0;

  ctx.save();
  // Flapping Wings
  ctx.fillStyle = animal.secondaryColor || '#d4a373';
  ctx.save();
  ctx.rotate(flap * 0.35);
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.55, w * 0.35, h * 0.45, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.rotate(-flap * 0.35);
  ctx.beginPath();
  ctx.ellipse(0, h * 0.55, w * 0.35, h * 0.45, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Torso Body
  ctx.fillStyle = animal.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.38, h * 0.25, 0, 0, Math.PI * 2);
  ctx.fill();

  // Curved Sharp Beak / Snout
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.moveTo(w * 0.3, -h * 0.1);
  ctx.lineTo(w * 0.52, 0);
  ctx.lineTo(w * 0.3, h * 0.1);
  ctx.closePath();
  ctx.fill();

  // Fierce Eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w * 0.22, -h * 0.08, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(w * 0.25, -h * 0.08, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTentacledBeast(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;

  ctx.save();
  // Large Bulbous Head
  ctx.fillStyle = animal.color;
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.38, 0, Math.PI * 2);
  ctx.fill();

  // Huge Cartoon Squid Eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w * 0.18, -h * 0.18, 15, 0, Math.PI * 2);
  ctx.arc(w * 0.18, h * 0.18, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.arc(w * 0.22, -h * 0.18, 8, 0, Math.PI * 2);
  ctx.arc(w * 0.22, h * 0.18, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSerpent(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;

  ctx.save();
  // Head
  ctx.fillStyle = animal.color;
  ctx.beginPath();
  ctx.ellipse(w * 0.2, 0, w * 0.25, h * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();

  // Slit Eyes
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.ellipse(w * 0.25, -h * 0.2, 7, 3, 0.4, 0, Math.PI * 2);
  ctx.ellipse(w * 0.25, h * 0.2, 7, 3, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Forked Tongue
  ctx.strokeStyle = '#e74c3c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.42, 0);
  ctx.lineTo(w * 0.58, 0);
  ctx.lineTo(w * 0.65, -8);
  ctx.moveTo(w * 0.58, 0);
  ctx.lineTo(w * 0.65, 8);
  ctx.stroke();

  ctx.restore();
}

function drawDinosaur(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;

  ctx.save();
  // Heavy Body & Head
  ctx.fillStyle = animal.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.4, h * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();

  // Massive Jaw Snout
  ctx.fillRect(w * 0.15, -h * 0.22, w * 0.28, h * 0.44);

  // Teeth
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(w * 0.18 + i * 7, -h * 0.22, 4, 6);
    ctx.fillRect(w * 0.18 + i * 7, h * 0.16, 4, 6);
  }

  // Red Eye
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.arc(w * 0.2, -h * 0.26, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCrab(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;

  ctx.save();
  // Shell
  ctx.fillStyle = animal.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.4, h * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();

  // Claws
  ctx.fillStyle = animal.secondaryColor || '#e67e22';
  ctx.beginPath();
  ctx.arc(-w * 0.35, -h * 0.4, 20, 0, Math.PI * 2);
  ctx.arc(w * 0.35, -h * 0.4, 20, 0, Math.PI * 2);
  ctx.fill();

  // Stalk Eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-15, -h * 0.38, 8, 0, Math.PI * 2);
  ctx.arc(15, -h * 0.38, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(-15, -h * 0.38, 4, 0, Math.PI * 2);
  ctx.arc(15, -h * 0.38, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSpider(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;

  ctx.save();
  // Abdomen + Cephalothorax
  ctx.fillStyle = animal.color;
  ctx.beginPath();
  ctx.arc(-w * 0.12, 0, w * 0.3, 0, Math.PI * 2);
  ctx.arc(w * 0.2, 0, w * 0.18, 0, Math.PI * 2);
  ctx.fill();

  // 8 Jointed Legs
  ctx.strokeStyle = animal.secondaryColor || '#9b59b6';
  ctx.lineWidth = 3.5;
  for (let side = -1; side <= 1; side += 2) {
    for (let leg = 0; leg < 4; leg++) {
      const angle = (leg - 1.5) * 0.4;
      const sway = Math.sin(animal.animationPhase * 4 + leg) * 8;
      ctx.beginPath();
      ctx.moveTo(w * 0.1, side * 15);
      ctx.lineTo(w * 0.1 + Math.cos(angle) * (w * 0.3), side * (h * 0.35 + sway));
      ctx.lineTo(w * 0.1 + Math.cos(angle) * (w * 0.5), side * (h * 0.6 + sway));
      ctx.stroke();
    }
  }

  // Glowing Red Eyes
  ctx.fillStyle = '#e74c3c';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(w * 0.28, -6 + i * 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawGenericBeast(ctx: CanvasRenderingContext2D, animal: Animal) {
  const w = animal.width;
  const h = animal.height;

  ctx.save();
  ctx.fillStyle = animal.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.4, h * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();

  // Snout
  ctx.fillStyle = animal.secondaryColor;
  ctx.beginPath();
  ctx.arc(w * 0.28, 0, h * 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w * 0.18, -h * 0.15, 8, 0, Math.PI * 2);
  ctx.arc(w * 0.18, h * 0.15, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(w * 0.22, -h * 0.15, 4, 0, Math.PI * 2);
  ctx.arc(w * 0.22, h * 0.15, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTongue(ctx: CanvasRenderingContext2D, animal: Animal) {
  const t = animal.tongue!;
  ctx.save();
  ctx.strokeStyle = '#e74c3c';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(animal.x, animal.y);
  ctx.quadraticCurveTo(
    (animal.x + t.currentX) / 2,
    (animal.y + t.currentY) / 2 - 20,
    t.currentX,
    t.currentY
  );
  ctx.stroke();

  // Sticky Tip
  ctx.fillStyle = '#ff7675';
  ctx.beginPath();
  ctx.arc(t.currentX, t.currentY, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTentacles(ctx: CanvasRenderingContext2D, animal: Animal) {
  if (!animal.tentacles) return;
  ctx.save();
  ctx.strokeStyle = animal.secondaryColor || '#e056fd';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';

  for (const t of animal.tentacles) {
    if (t.segments.length < 2) continue;
    ctx.beginPath();
    ctx.moveTo(t.segments[0].x, t.segments[0].y);
    for (let s = 1; s < t.segments.length; s++) {
      ctx.lineTo(t.segments[s].x, t.segments[s].y);
    }
    ctx.stroke();

    // Suction cups along tentacle
    ctx.fillStyle = '#ffffff';
    for (let s = 1; s < t.segments.length; s += 2) {
      ctx.beginPath();
      ctx.arc(t.segments[s].x, t.segments[s].y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  ctx.save();
  for (const p of particles) {
    if (p.alpha <= 0.01) continue;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));

    switch (p.type) {
      case 'shockwave': {
        ctx.save();
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1, 3.5 * p.alpha);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, p.radius), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'shard':
      case 'confetti': {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation || 0);
        ctx.fillStyle = p.color;
        const w = p.width || 7;
        const h = p.height || 4;
        ctx.fillRect(-w / 2, -h / 2, w, h);
        // Bright edge line
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillRect(-w / 2, -h / 2, w, 1);
        ctx.restore();
        break;
      }

      case 'spark': {
        const speed = Math.hypot(p.vx, p.vy);
        ctx.save();
        if (speed > 10) {
          const angle = Math.atan2(p.vy, p.vx);
          ctx.translate(p.x, p.y);
          ctx.rotate(angle);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(1, p.radius * 0.8);
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 4;
          ctx.beginPath();
          ctx.moveTo(-p.radius * 2.5, 0);
          ctx.lineTo(p.radius * 1.5, 0);
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1, p.radius), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        break;
      }

      case 'star': {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation || p.life * 6);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        const r = Math.max(2, p.radius);
        ctx.beginPath();
        for (let s = 0; s < 4; s++) {
          const a = (s * Math.PI) / 2;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          ctx.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.35), Math.sin(a + Math.PI / 4) * (r * 0.35));
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'smoke':
      case 'dust': {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, p.radius), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'bubble': {
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, p.radius), 0, Math.PI * 2);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Specular Bubble shine
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x - p.radius * 0.3, p.y - p.radius * 0.3, Math.max(0.5, p.radius * 0.28), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'feather': {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation || 0);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.max(2, p.radius * 1.8), Math.max(1, p.radius * 0.6), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-p.radius * 1.8, 0);
        ctx.lineTo(p.radius * 1.8, 0);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'ember': {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, p.radius), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'splash': {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, p.radius), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      default: {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, p.radius), 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }
  }
  ctx.restore();
}
