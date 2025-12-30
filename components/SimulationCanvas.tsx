import React, { useRef, useEffect, useCallback } from 'react';
import { SimulationMode, SimulationParams, Particle } from '../types';
import { 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  BARRIER_X, 
  SCREEN_X, 
  SOURCE_X,
  COLOR_BARRIER,
  COLOR_PARTICLE,
  COLOR_OBSERVER_ON
} from '../constants';

interface SimulationCanvasProps {
  params: SimulationParams;
  registerHit: (y: number) => void;
  resetTrigger: number; // Increment to force reset
}

export const SimulationCanvas: React.FC<SimulationCanvasProps> = ({ params, registerHit, resetTrigger }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number>(0);
  const lastEmissionTimeRef = useRef<number>(0);
  const frameCountRef = useRef<number>(0);

  // Helper to generate a gaussian distributed random number
  const gaussianRandom = (mean: number, stdev: number) => {
    const u = 1 - Math.random(); 
    const v = Math.random();
    const z = Math.sqrt( -2.0 * Math.log( u ) ) * Math.cos( 2.0 * Math.PI * v );
    return z * stdev + mean;
  };

  const drawSceneStaticElements = useCallback((ctx: CanvasRenderingContext2D) => {
    // Clear
    ctx.fillStyle = '#0f172a'; // Background
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Source
    ctx.beginPath();
    ctx.arc(SOURCE_X, CANVAS_HEIGHT / 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#f59e0b';
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw Barrier
    ctx.fillStyle = COLOR_BARRIER;
    const slitSize = params.slitWidth;
    const slitY1 = (CANVAS_HEIGHT / 2) - (params.slitDistance / 2);
    const slitY2 = (CANVAS_HEIGHT / 2) + (params.slitDistance / 2);

    // Top segment
    ctx.fillRect(BARRIER_X, 0, 10, slitY1 - slitSize / 2);
    // Middle segment
    ctx.fillRect(BARRIER_X, slitY1 + slitSize / 2, 10, (slitY2 - slitSize / 2) - (slitY1 + slitSize / 2));
    // Bottom segment
    ctx.fillRect(BARRIER_X, slitY2 + slitSize / 2, 10, CANVAS_HEIGHT - (slitY2 + slitSize / 2));

    // Draw Screen
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(SCREEN_X, 0, 10, CANVAS_HEIGHT);
    
    // Draw Observer Eye if active
    if (params.mode === SimulationMode.PARTICLE && params.isObserverActive) {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.2)'; // Rose glow
        ctx.beginPath();
        ctx.arc(BARRIER_X + 30, CANVAS_HEIGHT/2 - 50, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '20px Arial';
        ctx.fillStyle = '#f43f5e';
        ctx.fillText('👁️', BARRIER_X + 20, CANVAS_HEIGHT/2 - 44);
    }

  }, [params.slitDistance, params.slitWidth, params.mode, params.isObserverActive]);

  const drawWaves = useCallback((ctx: CanvasRenderingContext2D, time: number) => {
    const { wavelength, slitDistance } = params;
    const centerY = CANVAS_HEIGHT / 2;
    const slitY1 = centerY - slitDistance / 2;
    const slitY2 = centerY + slitDistance / 2;
    
    // Adjusted speed to be slower and smoother (prevents strobing)
    const speed = params.intensity * 0.05; 
    const phase = (time * speed) % wavelength;

    ctx.lineWidth = 2;
    
    // 1. Source to Barrier Waves
    const numCirclesSource = Math.ceil(BARRIER_X / wavelength);
    for (let i = 0; i < numCirclesSource; i++) {
        const r = (i * wavelength) + phase;
        if (r > BARRIER_X - SOURCE_X) continue;
        
        ctx.beginPath();
        ctx.arc(SOURCE_X, centerY, r, -0.5, 0.5);
        ctx.strokeStyle = `rgba(14, 165, 233, ${1 - r/BARRIER_X})`;
        ctx.stroke();
    }

    // 2. Barrier to Screen Waves (Interference)
    const maxDist = SCREEN_X - BARRIER_X;
    const numCirclesSlits = Math.ceil(maxDist / wavelength);

    // Slit 1
    for (let i = 0; i < numCirclesSlits; i++) {
        const r = (i * wavelength) + phase;
        if (r > maxDist) continue;

        ctx.beginPath();
        ctx.arc(BARRIER_X, slitY1, r, -Math.PI/2, Math.PI/2);
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.4 * (1 - r/maxDist)})`;
        ctx.stroke();
    }

    // Slit 2
    for (let i = 0; i < numCirclesSlits; i++) {
        const r = (i * wavelength) + phase;
        if (r > maxDist) continue;

        ctx.beginPath();
        ctx.arc(BARRIER_X, slitY2, r, -Math.PI/2, Math.PI/2);
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.4 * (1 - r/maxDist)})`;
        ctx.stroke();
    }
  }, [params]);

  const updateParticles = useCallback((ctx: CanvasRenderingContext2D) => {
    // Determine Color based on Observation status
    const particleColor = (params.mode === SimulationMode.PARTICLE && params.isObserverActive)
        ? COLOR_OBSERVER_ON
        : COLOR_PARTICLE;
        
    ctx.fillStyle = particleColor;

    if (params.isPaused) {
        // Just draw existing particles at current positions
        particlesRef.current.forEach(p => {
             ctx.beginPath();
             ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
             ctx.fill();
             if (params.isObserverActive) {
                 ctx.shadowBlur = 10;
                 ctx.shadowColor = particleColor;
                 ctx.fill();
                 ctx.shadowBlur = 0;
            }
        });
        return;
    }

    const now = Date.now();
    
    // Emission Logic
    const emissionDelay = 200 - (params.intensity * 1.8); 
    if (now - lastEmissionTimeRef.current > emissionDelay) {
        
        let initialVy = (Math.random() - 0.5) * 2.5;
        
        // If observed, pre-calculate trajectory to hit a slit "deterministically"
        // This mimics the "chooses a path" behavior
        if (params.isObserverActive) {
            const slitY1 = (CANVAS_HEIGHT / 2) - (params.slitDistance / 2);
            const slitY2 = (CANVAS_HEIGHT / 2) + (params.slitDistance / 2);
            const targetSlitY = Math.random() > 0.5 ? slitY1 : slitY2;
            
            const dx = BARRIER_X - SOURCE_X;
            const dy = targetSlitY - (CANVAS_HEIGHT / 2);
            const speed = 3;
            // Calculate necessary angle
            const angle = Math.atan2(dy, dx);
            // We want vx = 3 approx, so adjust speed or just set vx/vy
            // Let's stick to constant X speed for simplicity of simulation loop
            // vx = 3. vy = 3 * tan(angle).
            initialVy = 3 * (dy / dx);
        }

        const p: Particle = {
            id: now,
            x: SOURCE_X,
            y: CANVAS_HEIGHT / 2,
            vx: 3, 
            vy: initialVy, 
            phase: 'source-to-barrier'
        };
        particlesRef.current.push(p);
        lastEmissionTimeRef.current = now;
    }

    // Update & Draw
    
    ctx.fillStyle = particleColor;
    
    // Filter active particles
    particlesRef.current = particlesRef.current.filter(p => {
        // Move
        p.x += p.vx;
        p.y += p.vy;

        // Draw
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); // Slightly larger
        ctx.fill();
        // Add glow
        if (params.isObserverActive) {
             ctx.shadowBlur = 10;
             ctx.shadowColor = particleColor;
             ctx.fill();
             ctx.shadowBlur = 0;
        }

        // Logic: Barrier Collision
        if (p.phase === 'source-to-barrier' && p.x >= BARRIER_X) {
            const slitY1 = (CANVAS_HEIGHT / 2) - (params.slitDistance / 2);
            const slitY2 = (CANVAS_HEIGHT / 2) + (params.slitDistance / 2);
            const halfSlit = params.slitWidth + 5; // Tolerance

            // Check if hits Slit 1
            const hitSlit1 = Math.abs(p.y - slitY1) < halfSlit;
            // Check if hits Slit 2
            const hitSlit2 = Math.abs(p.y - slitY2) < halfSlit;

            if (hitSlit1 || hitSlit2) {
                p.phase = 'barrier-to-screen';
                p.originSlit = hitSlit1 ? 0 : 1;
                
                // CRITICAL PHYSICS: Determine trajectory
                
                // Calculate target Y on screen
                let targetY = 0;
                
                if (params.isObserverActive) {
                     // Particle behavior: Two distinct clumps (Deterministic "Choice")
                     // Visually distinct paths as requested
                     const originY = hitSlit1 ? slitY1 : slitY2;
                     // Spread is smaller to make "lines" more visible
                     const spread = (Math.random() - 0.5) * 30; 
                     targetY = originY + spread;
                } else {
                    // Wave behavior: Interference Pattern Probability
                    let found = false;
                    while (!found) {
                        const testY = (Math.random() * CANVAS_HEIGHT);
                        const yRel = testY - (CANVAS_HEIGHT / 2);
                        const L = SCREEN_X - BARRIER_X;
                        const d = params.slitDistance;
                        const lam = params.wavelength * 5; 
                        
                        const theta = (Math.PI * d * yRel) / (lam * L);
                        const probability = Math.pow(Math.cos(theta), 2);
                        
                        // Envelope
                        const envelope = Math.exp( -Math.pow(yRel, 2) / (2 * Math.pow(150, 2)) );
                        
                        if (Math.random() < probability * envelope) {
                            targetY = testY;
                            found = true;
                        }
                    }
                }
                
                // Calculate velocity vector to hit targetY at SCREEN_X
                const dx = SCREEN_X - BARRIER_X;
                const dy = targetY - p.y;
                const speed = 3;
                const angle = Math.atan2(dy, dx);
                p.vx = Math.cos(angle) * speed;
                p.vy = Math.sin(angle) * speed;

            } else {
                // Hit the wall - Absorbed
                return false;
            }
        }

        // Logic: Screen Collision
        if (p.phase === 'barrier-to-screen' && p.x >= SCREEN_X) {
            // Register Hit with X and Y
            // X is random across the width of the detector visualization (0-100%)
            registerHit({
                id: Math.random(),
                y: p.y,
                x: Math.random() * 100 
            });
            return false; // Remove particle
        }

        return p.x < CANVAS_WIDTH + 10 && p.y > -100 && p.y < CANVAS_HEIGHT + 100;
    });

  }, [params, registerHit]);

  const render = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    if (!params.isPaused) {
        frameCountRef.current += 1;
    }

    drawSceneStaticElements(ctx);

    if (params.mode === SimulationMode.WAVE) {
        drawWaves(ctx, frameCountRef.current);
    } else {
        updateParticles(ctx);
    }

    animationFrameRef.current = requestAnimationFrame(render);
  }, [drawSceneStaticElements, drawWaves, updateParticles, params.mode, params.isPaused]);

  useEffect(() => {
    particlesRef.current = []; // Clear particles on reset or drastic changes
  }, [resetTrigger, params.mode]);

  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameRef.current);
  }, [render]);

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-900">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="w-full h-auto block"
      />
      <div className="absolute top-4 left-4 pointer-events-none">
        <span className="bg-slate-900/80 text-sky-400 px-3 py-1 rounded-full text-xs font-mono border border-sky-500/30">
            Source
        </span>
      </div>
      <div className="absolute top-4 left-[24%] pointer-events-none">
        <span className="bg-slate-900/80 text-slate-400 px-3 py-1 rounded-full text-xs font-mono border border-slate-600/30">
            Double Slit
        </span>
      </div>
      <div className="absolute top-4 right-4 pointer-events-none">
        <span className="bg-slate-900/80 text-indigo-400 px-3 py-1 rounded-full text-xs font-mono border border-indigo-500/30">
            Detection Screen
        </span>
      </div>
    </div>
  );
};