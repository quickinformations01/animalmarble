import React from 'react';
import { GameState, LevelConfig } from '../types/game';

interface LevelAnnouncementProps {
  state: GameState;
  level: LevelConfig;
  survivorCount: number;
}

export const LevelAnnouncement: React.FC<LevelAnnouncementProps> = () => {
  // Direct seamless transition - no blocking level-cleared overlays
  return null;
};
