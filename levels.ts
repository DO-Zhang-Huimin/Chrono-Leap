import { LevelData, EntityType } from './types';

// By separating the level data into its own file, we can easily create
// an array of levels (e.g., levels[0], levels[1]) and switch between them
// without modifying the core game engine code.

export const LEVEL_1: LevelData = {
  width: 2000,
  height: 600,
  spawn: { x: 100, y: 400 },
  entities: [
    // --- SECTION 1: The Basics ---
    // A long starting floor to get used to movement
    { id: 'floor-start', x: 0, y: 500, w: 700, h: 100, type: EntityType.PLATFORM },
    
    // Collectible 1: Easy, just a jump
    { id: 'shard-1', x: 400, y: 350, w: 30, h: 30, type: EntityType.COLLECTIBLE },
    
    // --- SECTION 2: The First Jump ---
    // A gap that isn't too wide. If you fall, there are spikes.
    { id: 'hazard-pit', x: 700, y: 580, w: 200, h: 20, type: EntityType.HAZARD },
    
    // Collectible 2: Risky, above the pit
    { id: 'shard-2', x: 1000, y: 450, w: 30, h: 30, type: EntityType.COLLECTIBLE },
    
    // The landing side
    { id: 'floor-mid', x: 900, y: 500, w: 500, h: 100, type: EntityType.PLATFORM },

    // --- SECTION 3: Vertical Movement ---
    // Simple stairs. Not too high, easy to jump between.
    { id: 'step-1', x: 1200, y: 400, w: 150, h: 30, type: EntityType.PLATFORM },
    { id: 'step-2', x: 1400, y: 300, w: 150, h: 30, type: EntityType.PLATFORM },

    // Collectible 3: High up on the steps
    { id: 'shard-3', x: 1475, y: 180, w: 30, h: 30, type: EntityType.COLLECTIBLE },

    // --- SECTION 4: The Final Stretch ---
    // A higher platform leading to the goal
    { id: 'floor-end', x: 1600, y: 250, w: 400, h: 50, type: EntityType.PLATFORM },

    // A small obstacle to jump over before the goal
    { id: 'spike-small', x: 1750, y: 230, w: 40, h: 20, type: EntityType.HAZARD },

    // The Goal
    { id: 'goal', x: 1900, y: 190, w: 40, h: 60, type: EntityType.GOAL },
  ],
};