
import React, { useRef, useEffect, useCallback } from 'react';
import { PHYSICS, COLORS } from '../constants';
import { LEVEL_1 as currentLevel } from '../levels';
import { PlayerState, InputState, EntityType, Particle, Rect } from '../types';
import { musicEngine } from '../utils/MusicEngine';

interface GameCanvasProps {
  onGameStateChange: (state: 'playing' | 'dead' | 'won') => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ onGameStateChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  
  // Game State Refs
  const playerRef = useRef<PlayerState>({
    pos: { ...currentLevel.spawn },
    vel: { x: 0, y: 0 },
    isGrounded: false,
    isDead: false,
    hasWon: false,
    facingRight: true,
    runAnimTimer: 0,
    collectedIds: [],
  });

  const historyRef = useRef<PlayerState[]>([]); 
  const inputRef = useRef<InputState>({ left: false, right: false, jump: false, rewind: false });
  const particlesRef = useRef<Particle[]>([]);
  const cameraRef = useRef({ x: 0 });
  
  const lastReportedState = useRef<'playing' | 'dead' | 'won'>('playing');

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Initialize music on first interaction
      musicEngine.init();

      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA': inputRef.current.left = true; break;
        case 'ArrowRight':
        case 'KeyD': inputRef.current.right = true; break;
        case 'Space':
        case 'ArrowUp':
        case 'KeyW': 
             if (!inputRef.current.jump) {
                 inputRef.current.jump = true; 
             }
             break;
        case 'ShiftLeft':
        case 'ShiftRight':
        case 'KeyR': 
             inputRef.current.rewind = true; 
             musicEngine.setRewind(true);
             break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA': inputRef.current.left = false; break;
        case 'ArrowRight':
        case 'KeyD': inputRef.current.right = false; break;
        case 'Space':
        case 'ArrowUp':
        case 'KeyW': inputRef.current.jump = false; break;
        case 'ShiftLeft':
        case 'ShiftRight':
        case 'KeyR': 
             inputRef.current.rewind = false; 
             musicEngine.setRewind(false);
             break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const checkCollision = (rect1: Rect, rect2: Rect): boolean => {
    return (
      rect1.x < rect2.x + rect2.w &&
      rect1.x + rect1.w > rect2.x &&
      rect1.y < rect2.y + rect2.h &&
      rect1.y + rect1.h > rect2.y
    );
  };

  const createParticles = (x: number, y: number, count: number, color: string) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        life: 1.0,
        color,
        size: Math.random() * 4 + 2,
      });
    }
  };

  const update = () => {
    const player = playerRef.current;
    const input = inputRef.current;
    const history = historyRef.current;

    // --- REWIND MECHANIC ---
    if (input.rewind && history.length > 0) {
      if (lastReportedState.current === 'dead') {
          onGameStateChange('playing');
          lastReportedState.current = 'playing';
      }

      for(let i=0; i<PHYSICS.REWIND_SPEED; i++) {
         if(history.length > 0) {
             const prevState = history.pop()!;
             // Deep copy to prevent reference issues
             playerRef.current = JSON.parse(JSON.stringify(prevState));
         }
      }
      return; 
    }

    // Always update particles
    particlesRef.current.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
    });
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);

    // Freeze game state if dead or won
    if (player.isDead || player.hasWon) return; 

    // --- HISTORY RECORDING ---
    if (history.length > PHYSICS.MAX_HISTORY) history.shift();
    history.push(JSON.parse(JSON.stringify(player)));

    // --- PHYSICS ---
    if (input.left) {
        player.vel.x -= PHYSICS.MOVE_SPEED;
        player.facingRight = false;
    }
    if (input.right) {
        player.vel.x += PHYSICS.MOVE_SPEED;
        player.facingRight = true;
    }

    player.vel.x *= PHYSICS.FRICTION;
    player.vel.x = Math.max(Math.min(player.vel.x, PHYSICS.MAX_SPEED), -PHYSICS.MAX_SPEED);
    player.vel.y += PHYSICS.GRAVITY;

    // Update Animation Timer
    if (Math.abs(player.vel.x) > 0.1) {
        player.runAnimTimer += 0.2;
    } else {
        player.runAnimTimer = 0;
    }

    if (input.jump && player.isGrounded) {
      player.vel.y = PHYSICS.JUMP_FORCE;
      player.isGrounded = false;
      createParticles(player.pos.x + 15, player.pos.y + 30, 5, COLORS.GRASS_HIGHLIGHT);
      musicEngine.playJump(); // SFX
    }

    player.isGrounded = false;
    
    // X Collision
    player.pos.x += player.vel.x;
    const playerRectX = { x: player.pos.x, y: player.pos.y, w: 30, h: 45 }; 
    
    for (const entity of currentLevel.entities) {
      if (entity.type === EntityType.PLATFORM && checkCollision(playerRectX, entity)) {
        if (player.vel.x > 0) player.pos.x = entity.x - 30;
        else if (player.vel.x < 0) player.pos.x = entity.x + entity.w;
        player.vel.x = 0;
      }
    }

    // Y Collision
    player.pos.y += player.vel.y;
    const playerRectY = { x: player.pos.x, y: player.pos.y, w: 30, h: 45 };

    for (const entity of currentLevel.entities) {
      if (entity.type === EntityType.PLATFORM && checkCollision(playerRectY, entity)) {
        if (player.vel.y > 0) { 
          player.pos.y = entity.y - 45;
          player.isGrounded = true;
        } else if (player.vel.y < 0) {
          player.pos.y = entity.y + entity.h;
        }
        player.vel.y = 0;
      }
    }

    // Interactables
    const playerRectFinal = { x: player.pos.x, y: player.pos.y, w: 30, h: 45 };
    const totalCollectibles = currentLevel.entities.filter(e => e.type === EntityType.COLLECTIBLE).length;

    for (const entity of currentLevel.entities) {
      if (checkCollision(playerRectFinal, entity)) {
        if (entity.type === EntityType.HAZARD && !player.isDead) {
          player.isDead = true;
          createParticles(player.pos.x + 15, player.pos.y + 20, 20, COLORS.SCARF);
          onGameStateChange('dead');
          lastReportedState.current = 'dead';
          musicEngine.playDead(); // SFX
        } 
        else if (entity.type === EntityType.COLLECTIBLE) {
            if (!player.collectedIds.includes(entity.id)) {
                player.collectedIds.push(entity.id);
                createParticles(entity.x + entity.w/2, entity.y + entity.h/2, 10, COLORS.SHARD);
                musicEngine.playCollect(); // SFX
            }
        }
        else if (entity.type === EntityType.GOAL && !player.hasWon) {
          if (player.collectedIds.length === totalCollectibles) {
              player.hasWon = true;
              createParticles(player.pos.x + 15, player.pos.y + 15, 30, COLORS.GOAL_INNER);
              onGameStateChange('won');
              lastReportedState.current = 'won';
              musicEngine.playWin(); // SFX
          }
        }
      }
    }

    if (player.pos.y > currentLevel.height + 100 && !player.isDead) {
         player.isDead = true;
         onGameStateChange('dead');
         lastReportedState.current = 'dead';
         musicEngine.playDead(); // SFX
    }
  };

  // --- RENDERING HELPERS ---

  const drawBackground = (ctx: CanvasRenderingContext2D, width: number, height: number, camX: number) => {
      // Sky Gradient
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, COLORS.SKY_TOP);
      grad.addColorStop(1, COLORS.SKY_BOTTOM);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Distant Mountains
      ctx.fillStyle = 'rgba(15, 23, 42, 0.3)'; 
      ctx.beginPath();
      ctx.moveTo(0, height);
      for(let x = 0; x <= width; x+= 100) {
          const offsetX = (x + camX * 0.2) % (width + 200); 
          const h = 150 + Math.sin(x * 0.01) * 50 + Math.cos(x * 0.05) * 30;
          ctx.lineTo(x, height - h);
      }
      ctx.lineTo(width, height);
      ctx.fill();

      // Clouds
      ctx.fillStyle = 'rgba(255,255,255, 0.1)';
      const cloudOffset = camX * 0.1;
      ctx.beginPath();
      ctx.arc(200 - cloudOffset * 0.5, 150, 40, 0, Math.PI * 2);
      ctx.arc(250 - cloudOffset * 0.5, 140, 50, 0, Math.PI * 2);
      ctx.fill();
  };

  const drawPlatform = (ctx: CanvasRenderingContext2D, entity: Rect) => {
    // Dirt Body
    ctx.fillStyle = COLORS.DIRT_BODY;
    ctx.beginPath();
    ctx.roundRect(entity.x, entity.y, entity.w, entity.h, 4);
    ctx.fill();

    // Dirt Texture
    ctx.fillStyle = COLORS.DIRT_ACCENT;
    const seed = (entity.x + entity.y);
    for(let i=0; i<entity.w; i+=20) {
        if (Math.sin(seed + i) > 0) {
            ctx.beginPath();
            ctx.arc(entity.x + i + 10, entity.y + 10 + Math.cos(i)*5, 6, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Grass Top
    ctx.fillStyle = COLORS.GRASS_TOP;
    ctx.beginPath();
    ctx.moveTo(entity.x, entity.y);
    for(let x=0; x<=entity.w; x+=10) {
        ctx.lineTo(entity.x + x, entity.y - 4 + Math.sin(x * 0.5 + entity.x)*2);
    }
    ctx.lineTo(entity.x + entity.w, entity.y + 10);
    ctx.lineTo(entity.x, entity.y + 10);
    ctx.fill();
    
    // Grass Highlights
    ctx.fillStyle = COLORS.GRASS_HIGHLIGHT;
    ctx.beginPath();
    for(let x=5; x<entity.w; x+=15) {
        if(Math.cos(x + entity.y) > 0.2) {
             ctx.fillRect(entity.x + x, entity.y - 6, 4, 6);
        }
    }
    ctx.fill();
  };

  const drawPlayer = (ctx: CanvasRenderingContext2D, player: PlayerState) => {
      ctx.save();
      const cx = player.pos.x + 15;
      const cy = player.pos.y + 45;
      ctx.translate(cx, cy);
      if (!player.facingRight) ctx.scale(-1, 1);

      // Scarf
      ctx.fillStyle = COLORS.SCARF;
      ctx.beginPath();
      const speedOffset = Math.abs(player.vel.x) * 3;
      const wave = Math.sin(Date.now() * 0.01) * 3;
      const scarfX = -8 - speedOffset;
      const scarfY = -25 + wave + (player.vel.y * 2);
      ctx.moveTo(-5, -28);
      ctx.quadraticCurveTo(scarfX / 2, -35, scarfX, scarfY);
      ctx.lineTo(scarfX + 5, scarfY + 5);
      ctx.quadraticCurveTo(scarfX / 2, -20, -2, -25);
      ctx.fill();

      // Legs
      ctx.strokeStyle = COLORS.PANTS;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      const legAmplitude = 6;
      const legL = Math.sin(player.runAnimTimer) * legAmplitude;
      const legR = Math.sin(player.runAnimTimer + Math.PI) * legAmplitude;
      
      ctx.beginPath();
      ctx.moveTo(-4, -15);
      ctx.lineTo(-4 + legL, 0); 
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(4, -15);
      ctx.lineTo(4 + legR, 0); 
      ctx.stroke();

      // Body
      ctx.fillStyle = COLORS.SHIRT;
      ctx.beginPath();
      ctx.roundRect(-8, -30, 16, 18, 4);
      ctx.fill();
      
      ctx.fillStyle = COLORS.PANTS;
      ctx.fillRect(-8, -18, 16, 6);

      // Head
      ctx.fillStyle = COLORS.SKIN;
      ctx.beginPath();
      ctx.arc(0, -36, 9, 0, Math.PI * 2);
      ctx.fill();

      // Hair
      ctx.fillStyle = COLORS.HAIR;
      ctx.beginPath();
      ctx.arc(0, -38, 9, Math.PI, Math.PI * 2.2);
      ctx.lineTo(9, -34);
      ctx.lineTo(9, -38); 
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-5, -45);
      ctx.lineTo(0, -50);
      ctx.lineTo(5, -45);
      ctx.fill();

      // Eye
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(4, -36, 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Camera
    const targetCamX = playerRef.current.pos.x - canvas.width / 2 + 15;
    cameraRef.current.x += (targetCamX - cameraRef.current.x) * 0.1;
    cameraRef.current.x = Math.max(0, Math.min(cameraRef.current.x, currentLevel.width - canvas.width));

    drawBackground(ctx, canvas.width, canvas.height, cameraRef.current.x);

    ctx.save();
    if (inputRef.current.rewind) {
         ctx.translate((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3);
    }
    ctx.translate(-cameraRef.current.x, 0);

    // Entities
    currentLevel.entities.forEach(entity => {
      switch (entity.type) {
        case EntityType.PLATFORM:
          drawPlatform(ctx, entity);
          break;
        case EntityType.HAZARD:
          ctx.fillStyle = COLORS.HAZARD;
          ctx.beginPath();
          for(let i=0; i<entity.w; i+=15) {
             ctx.moveTo(entity.x + i, entity.y + entity.h);
             ctx.quadraticCurveTo(entity.x + i + 2, entity.y + entity.h - 5, entity.x + i + 7.5, entity.y);
             ctx.quadraticCurveTo(entity.x + i + 13, entity.y + entity.h - 5, entity.x + i + 15, entity.y + entity.h);
          }
          ctx.fill();
          break;
        case EntityType.GOAL:
          const allCollected = playerRef.current.collectedIds.length === currentLevel.entities.filter(e => e.type === EntityType.COLLECTIBLE).length;
          const glow = 5 + Math.sin(Date.now() * 0.005) * 5;
          ctx.shadowBlur = allCollected ? 20 + glow : 5;
          ctx.shadowColor = COLORS.GOAL_OUTER;
          ctx.fillStyle = allCollected ? COLORS.GOAL_INNER : '#555';
          ctx.beginPath();
          ctx.arc(entity.x + entity.w/2, entity.y + entity.h/2, 20, 0, Math.PI*2);
          ctx.fill();
          ctx.shadowBlur = 0;
          break;
        case EntityType.COLLECTIBLE:
          if (playerRef.current.collectedIds.includes(entity.id)) return;
          const floatOffset = Math.sin(Date.now() * 0.003 + entity.x) * 5;
          const cx = entity.x + entity.w/2;
          const cy = entity.y + entity.h/2 + floatOffset;
          ctx.fillStyle = COLORS.SHARD;
          ctx.shadowBlur = 10;
          ctx.shadowColor = COLORS.SHARD;
          ctx.beginPath();
          ctx.moveTo(cx, cy - 10);
          ctx.lineTo(cx + 10, cy);
          ctx.lineTo(cx, cy + 10);
          ctx.lineTo(cx - 10, cy);
          ctx.fill();
          ctx.shadowBlur = 0;
          break;
      }
    });

    particlesRef.current.forEach(p => {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
        ctx.fill();
    });
    ctx.globalAlpha = 1;

    if (!playerRef.current.hasWon) {
        drawPlayer(ctx, playerRef.current);
    }
    ctx.restore();

    // Rewind Overlay
    if (inputRef.current.rewind) {
        ctx.fillStyle = COLORS.REWIND_OVERLAY;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        for(let i=0; i<canvas.height; i+=3) ctx.fillRect(0, i, canvas.width, 1);
        ctx.save();
        ctx.translate(canvas.width / 2, 80);
        ctx.fillStyle = '#fff';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#000';
        ctx.font = 'bold 24px serif';
        ctx.textAlign = 'center';
        ctx.fillText('<< REWINDING TIME', 0, 0);
        ctx.restore();
    }

    // HUD
    const total = currentLevel.entities.filter(e => e.type === EntityType.COLLECTIBLE).length;
    const current = playerRef.current.collectedIds.length;
    ctx.font = 'bold 20px monospace';
    ctx.fillStyle = 'white';
    ctx.shadowColor = 'black';
    ctx.shadowBlur = 4;
    ctx.fillText(`ENERGY SHARDS: ${current} / ${total}`, 20, 40);
    ctx.shadowBlur = 0;
  };

  const loop = useCallback(() => {
    update();
    draw();
    requestRef.current = requestAnimationFrame(loop);
  }, []);

  useEffect(() => {
    if (canvasRef.current) {
        canvasRef.current.width = 800;
        canvasRef.current.height = 600;
    }
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [loop]);

  return (
    <div className="relative border-8 border-[#2e1065] rounded-xl shadow-2xl overflow-hidden bg-black box-content">
        <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};

export default GameCanvas;
