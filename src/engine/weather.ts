import { EnvironmentTheme, LevelConfig, WeatherType } from '../types/game';

export interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  maxAlpha: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  secondaryColor?: string;
  type: 'rain' | 'snow' | 'ember' | 'sand' | 'leaf' | 'spore' | 'stardust' | 'bubble' | 'ripple';
  layer: number; // 0 = background, 1 = mid, 2 = foreground
  life?: number;
  maxLife?: number;
}

export interface WeatherState {
  type: WeatherType;
  particles: WeatherParticle[];
  windForce: number;
  lightningTimer: number;
  lightningFlashAlpha: number;
  lightningFlashesCount: number;
  theme: EnvironmentTheme;
}

export function inferWeatherForTheme(theme: EnvironmentTheme, levelNumber: number): WeatherType {
  switch (theme) {
    case 'ice':
      return levelNumber % 4 === 0 ? 'blizzard' : 'snow';
    case 'volcano':
      return 'volcanic_ash';
    case 'desert':
    case 'savannah':
      return 'sandstorm';
    case 'jungle':
      return 'pollen_drift';
    case 'swamp':
      return 'rain';
    case 'sky':
      return levelNumber % 3 === 0 ? 'thunderstorm' : 'rain';
    case 'space':
      return 'cosmic_aurora';
    case 'ocean':
    case 'coral_reef':
      return 'deep_bubbles';
    case 'ancient_ruins':
      return levelNumber % 2 === 0 ? 'thunderstorm' : 'rain';
    default:
      return 'clear';
  }
}

export function createWeatherState(level: LevelConfig): WeatherState {
  const type = level.weather || inferWeatherForTheme(level.theme, level.levelNumber);
  const particles: WeatherParticle[] = [];
  const count = getParticleCountForWeather(type);

  for (let i = 0; i < count; i++) {
    particles.push(createInitialWeatherParticle(type, level.worldWidth, level.worldHeight));
  }

  return {
    type,
    particles,
    windForce: type === 'blizzard' || type === 'sandstorm' || type === 'thunderstorm' ? 1.8 : 0.6,
    lightningTimer: Math.random() * 6 + 4,
    lightningFlashAlpha: 0,
    lightningFlashesCount: 0,
    theme: level.theme
  };
}

function getParticleCountForWeather(type: WeatherType): number {
  switch (type) {
    case 'rain':
      return 140;
    case 'thunderstorm':
      return 220;
    case 'snow':
      return 120;
    case 'blizzard':
      return 240;
    case 'volcanic_ash':
      return 90;
    case 'sandstorm':
      return 150;
    case 'pollen_drift':
      return 80;
    case 'cosmic_aurora':
      return 100;
    case 'deep_bubbles':
      return 85;
    default:
      return 40;
  }
}

function createInitialWeatherParticle(
  type: WeatherType,
  worldWidth: number,
  worldHeight: number
): WeatherParticle {
  const x = Math.random() * (worldWidth + 200) - 100;
  const y = Math.random() * (worldHeight + 200) - 100;
  const layer = Math.floor(Math.random() * 3);

  switch (type) {
    case 'rain':
    case 'thunderstorm': {
      const speed = (type === 'thunderstorm' ? 700 : 500) * (0.7 + layer * 0.3);
      return {
        x,
        y,
        vx: 80 + Math.random() * 40,
        vy: speed,
        size: 1.5 + layer * 0.8,
        alpha: 0.25 + layer * 0.2,
        maxAlpha: 0.7,
        rotation: Math.atan2(speed, 90),
        rotationSpeed: 0,
        color: '#70cfff',
        type: 'rain',
        layer
      };
    }

    case 'snow':
    case 'blizzard': {
      const speedY = (type === 'blizzard' ? 140 : 60) * (0.6 + layer * 0.4);
      const speedX = (type === 'blizzard' ? 220 : 35) * (0.6 + layer * 0.4);
      return {
        x,
        y,
        vx: speedX,
        vy: speedY,
        size: 1.5 + Math.random() * 3.5 + layer * 1.5,
        alpha: 0.3 + layer * 0.25,
        maxAlpha: 0.9,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 2,
        color: '#ffffff',
        type: 'snow',
        layer
      };
    }

    case 'volcanic_ash': {
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 40,
        vy: -(40 + Math.random() * 80),
        size: 2 + Math.random() * 4,
        alpha: 0.4 + Math.random() * 0.5,
        maxAlpha: 0.9,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 3,
        color: Math.random() > 0.4 ? '#ff5722' : Math.random() > 0.5 ? '#ffab00' : '#ff1744',
        type: 'ember',
        layer
      };
    }

    case 'sandstorm': {
      return {
        x,
        y,
        vx: 300 + Math.random() * 150,
        vy: (Math.random() - 0.5) * 50,
        size: 1.5 + Math.random() * 3,
        alpha: 0.25 + Math.random() * 0.4,
        maxAlpha: 0.7,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 4,
        color: Math.random() > 0.5 ? '#ffd54f' : '#ffb74d',
        type: 'sand',
        layer
      };
    }

    case 'pollen_drift': {
      const isLeaf = Math.random() > 0.6;
      return {
        x,
        y,
        vx: 20 + Math.random() * 30,
        vy: isLeaf ? 30 + Math.random() * 30 : -10 + Math.random() * 20,
        size: isLeaf ? 5 + Math.random() * 5 : 2 + Math.random() * 3,
        alpha: 0.4 + Math.random() * 0.4,
        maxAlpha: 0.85,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 2,
        color: isLeaf ? '#81c784' : '#c8e6c9',
        secondaryColor: '#a5d6a7',
        type: isLeaf ? 'leaf' : 'spore',
        layer
      };
    }

    case 'cosmic_aurora': {
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 15,
        vy: (Math.random() - 0.5) * 15,
        size: 1 + Math.random() * 3,
        alpha: 0.2 + Math.random() * 0.6,
        maxAlpha: 0.8,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 1,
        color: Math.random() > 0.6 ? '#e056fd' : Math.random() > 0.5 ? '#00f2fe' : '#ffffff',
        type: 'stardust',
        layer
      };
    }

    case 'deep_bubbles':
    default: {
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 20,
        vy: -(30 + Math.random() * 60),
        size: 2 + Math.random() * 6,
        alpha: 0.25 + Math.random() * 0.45,
        maxAlpha: 0.7,
        rotation: 0,
        rotationSpeed: 0,
        color: '#68d8d6',
        type: 'bubble',
        layer
      };
    }
  }
}

export function updateWeather(
  weather: WeatherState,
  worldWidth: number,
  worldHeight: number,
  dt: number,
  time: number
) {
  const scaledDt = Math.min(dt, 0.05);

  // 1. Update Lightning System for Thunderstorms
  if (weather.type === 'thunderstorm') {
    weather.lightningTimer -= scaledDt;
    if (weather.lightningTimer <= 0) {
      // Trigger flash
      weather.lightningFlashAlpha = 0.55 + Math.random() * 0.35;
      weather.lightningTimer = Math.random() * 7 + 4;
    }
  }

  if (weather.lightningFlashAlpha > 0) {
    weather.lightningFlashAlpha = Math.max(0, weather.lightningFlashAlpha - scaledDt * 3.5);
  }

  // 2. Update Weather Particles
  for (let i = 0; i < weather.particles.length; i++) {
    const p = weather.particles[i];

    // Sinusoidal horizontal sway for snow, embers, leaves, spores, and bubbles
    if (p.type === 'snow') {
      p.x += (p.vx + Math.sin(time * 0.002 + p.y * 0.01) * 25) * scaledDt;
      p.y += p.vy * scaledDt;
    } else if (p.type === 'ember') {
      p.x += (p.vx + Math.sin(time * 0.003 + p.y * 0.02) * 35) * scaledDt;
      p.y += p.vy * scaledDt;
    } else if (p.type === 'leaf' || p.type === 'spore') {
      p.x += (p.vx + Math.sin(time * 0.002 + p.y * 0.015) * 40) * scaledDt;
      p.y += p.vy * scaledDt;
    } else if (p.type === 'bubble') {
      p.x += (p.vx + Math.sin(time * 0.002 + p.y * 0.02) * 15) * scaledDt;
      p.y += p.vy * scaledDt;
    } else {
      p.x += p.vx * scaledDt;
      p.y += p.vy * scaledDt;
    }

    p.rotation += p.rotationSpeed * scaledDt;

    // Wrap around boundaries
    if (p.type === 'ember' || p.type === 'bubble') {
      if (p.y < -30) {
        p.y = worldHeight + 20;
        p.x = Math.random() * worldWidth;
      }
    } else if (p.type === 'sand') {
      if (p.x > worldWidth + 50) {
        p.x = -40;
        p.y = Math.random() * worldHeight;
      }
    } else {
      // Rain, snow, leaves fall down
      if (p.y > worldHeight + 40) {
        p.y = -30;
        p.x = Math.random() * (worldWidth + 200) - 100;
      }
      if (p.x > worldWidth + 100) {
        p.x = -50;
      } else if (p.x < -100) {
        p.x = worldWidth + 50;
      }
    }
  }
}

export function drawWeatherBackground(
  ctx: CanvasRenderingContext2D,
  weather: WeatherState,
  worldWidth: number,
  worldHeight: number,
  time: number
) {
  // Lightning Sky Flash
  if (weather.lightningFlashAlpha > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(230, 245, 255, ${weather.lightningFlashAlpha * 0.4})`;
    ctx.fillRect(0, 0, worldWidth, worldHeight);

    // Subtle lightning bolt branch
    if (weather.lightningFlashAlpha > 0.3) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${weather.lightningFlashAlpha})`;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00f2fe';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      let lx = worldWidth * (0.3 + (Math.sin(time * 0.01) * 0.5 + 0.5) * 0.4);
      let ly = 0;
      ctx.moveTo(lx, ly);
      for (let s = 0; s < 6; s++) {
        lx += (Math.random() - 0.5) * 70;
        ly += worldHeight * 0.12;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Draw Background Layer (Layer 0) Weather Particles
  drawWeatherParticleLayer(ctx, weather.particles, 0);
}

export function drawWeatherForeground(
  ctx: CanvasRenderingContext2D,
  weather: WeatherState,
  worldWidth: number,
  worldHeight: number,
  time: number
) {
  // Draw Mid & Foreground Layers (Layers 1 & 2)
  drawWeatherParticleLayer(ctx, weather.particles, 1);
  drawWeatherParticleLayer(ctx, weather.particles, 2);

  // Atmospheric Fog / Volcanic Heat haze / Sandstorm vignette
  if (weather.type === 'sandstorm') {
    ctx.save();
    ctx.fillStyle = 'rgba(217, 119, 6, 0.06)';
    ctx.fillRect(0, 0, worldWidth, worldHeight);
    ctx.restore();
  } else if (weather.type === 'blizzard') {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(0, 0, worldWidth, worldHeight);
    ctx.restore();
  } else if (weather.type === 'volcanic_ash') {
    ctx.save();
    ctx.fillStyle = 'rgba(220, 38, 38, 0.04)';
    ctx.fillRect(0, 0, worldWidth, worldHeight);
    ctx.restore();
  }
}

function drawWeatherParticleLayer(
  ctx: CanvasRenderingContext2D,
  particles: WeatherParticle[],
  targetLayer: number
) {
  ctx.save();

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (p.layer !== targetLayer) continue;

    ctx.globalAlpha = p.alpha;

    switch (p.type) {
      case 'rain': {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.02, p.y - p.vy * 0.02);
        ctx.stroke();
        break;
      }

      case 'snow': {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'ember': {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'sand': {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'leaf': {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.6, p.size * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'spore':
      case 'stardust': {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'bubble': {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
    }
  }

  ctx.restore();
}
