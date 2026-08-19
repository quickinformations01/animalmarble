import { CameraState, CountryBall, LevelConfig } from '../types/game';

export function createCamera(): CameraState {
  return {
    x: 720,
    y: 450,
    zoom: 1.0,
    targetX: 720,
    targetY: 450,
    targetZoom: 1.0,
    shakeIntensity: 0,
    focusedBallId: null
  };
}

export function updateCamera(
  camera: CameraState,
  balls: CountryBall[],
  level: LevelConfig,
  viewWidth: number,
  viewHeight: number,
  dt: number
) {
  const activeBalls = balls.filter(b => b.isAlive && !b.isEscaped);
  const remainingCount = activeBalls.length;

  if (remainingCount === 0) {
    // Center on exit zone or level center
    camera.targetX = level.exitZone.x + level.exitZone.width / 2;
    camera.targetY = level.exitZone.y + level.exitZone.height / 2;
    camera.targetZoom = 1.1;
  } else if (remainingCount === 1) {
    // Track final survivor closely
    const sole = activeBalls[0];
    camera.targetX = sole.x;
    camera.targetY = sole.y;
    camera.targetZoom = 1.6;
  } else if (remainingCount <= 3) {
    // Focus tight on final 2-3 balls
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const b of activeBalls) {
      if (b.x < minX) minX = b.x;
      if (b.x > maxX) maxX = b.x;
      if (b.y < minY) minY = b.y;
      if (b.y > maxY) maxY = b.y;
    }
    camera.targetX = (minX + maxX) / 2;
    camera.targetY = (minY + maxY) / 2;
    const spanX = Math.max(250, maxX - minX);
    const spanY = Math.max(200, maxY - minY);
    const zoomX = (viewWidth * 0.7) / spanX;
    const zoomY = (viewHeight * 0.7) / spanY;
    camera.targetZoom = Math.max(1.1, Math.min(1.55, Math.min(zoomX, zoomY)));
  } else if (remainingCount <= 20) {
    // Intermediate zoom tracking main pack
    let sumX = 0, sumY = 0;
    for (const b of activeBalls) {
      sumX += b.x;
      sumY += b.y;
    }
    camera.targetX = sumX / remainingCount;
    camera.targetY = sumY / remainingCount;
    camera.targetZoom = 1.15;
  } else {
    // 100-195 balls: Wide spectator view centered on field action
    let sumX = 0, sumY = 0;
    for (const b of activeBalls) {
      sumX += b.x;
      sumY += b.y;
    }
    const avgX = sumX / remainingCount;
    const avgY = sumY / remainingCount;
    camera.targetX = level.worldWidth * 0.5 * 0.4 + avgX * 0.6;
    camera.targetY = level.worldHeight * 0.5 * 0.4 + avgY * 0.6;
    camera.targetZoom = 0.95;
  }

  // Smooth LERP camera interpolation
  const lerpSpeed = Math.min(1, dt * 5.0);
  camera.x += (camera.targetX - camera.x) * lerpSpeed;
  camera.y += (camera.targetY - camera.y) * lerpSpeed;
  camera.zoom += (camera.targetZoom - camera.zoom) * (lerpSpeed * 0.8);

  // Screen shake decay
  if (camera.shakeIntensity > 0) {
    camera.shakeIntensity = Math.max(0, camera.shakeIntensity - dt * 15);
  }
}

export function triggerCameraShake(camera: CameraState, intensity: number = 8) {
  camera.shakeIntensity = Math.max(camera.shakeIntensity, intensity);
}
