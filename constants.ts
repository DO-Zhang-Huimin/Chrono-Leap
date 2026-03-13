import { EntityType } from './types';

export const PHYSICS = {
  GRAVITY: 0.6,
  FRICTION: 0.85,
  MOVE_SPEED: 0.8,
  MAX_SPEED: 7,
  JUMP_FORCE: -14,
  REWIND_SPEED: 2, // How many frames to pop per tick
  MAX_HISTORY: 600, // 10 seconds at 60fps
};

export const COLORS = {
  // Painterly Palette
  SKY_TOP: '#1e3a8a',     // Deep Night Blue
  SKY_BOTTOM: '#d97706',  // Sunset Amber
  
  // Environment
  GRASS_TOP: '#4d7c0f',   // Mossy Green
  GRASS_HIGHLIGHT: '#84cc16', // Light Green
  DIRT_BODY: '#451a03',   // Deep Loam
  DIRT_ACCENT: '#78350f', // Lighter Earth
  
  // Player Character
  SKIN: '#fca5a5',
  SHIRT: '#f8fafc',       // White Shirt
  PANTS: '#334155',       // Dark Pants
  SCARF: '#dc2626',       // Red Scarf
  HAIR: '#0f172a',        // Black Hair
  
  HAZARD: '#9f1239',      // Dark Rose (Thorns/Spikes)
  GOAL_INNER: '#fbbf24',  // Golden Light
  GOAL_OUTER: '#a855f7',  // Mystical Purple
  
  SHARD: '#38bdf8',       // Cyan Energy Shard
  
  REWIND_OVERLAY: 'rgba(251, 191, 36, 0.15)', // Amber tint
};