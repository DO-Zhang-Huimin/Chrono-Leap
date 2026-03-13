export interface Vector2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export enum EntityType {
  PLATFORM = 'PLATFORM',
  HAZARD = 'HAZARD',
  GOAL = 'GOAL',
  COLLECTIBLE = 'COLLECTIBLE',
}

export interface Entity extends Rect {
  type: EntityType;
  id: string;
  color?: string;
  // Optional variety for the painted look
  textureSeed?: number; 
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

export interface PlayerState {
  pos: Vector2;
  vel: Vector2;
  isGrounded: boolean;
  isDead: boolean;
  hasWon: boolean;
  facingRight: boolean;
  runAnimTimer: number; // For procedural animation (sine wave walking)
  collectedIds: string[]; // Track collected item IDs for rewind capability
}

export interface InputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  rewind: boolean;
}

export interface LevelData {
  spawn: Vector2;
  entities: Entity[];
  width: number;
  height: number;
}