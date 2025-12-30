export enum SimulationMode {
  WAVE = 'WAVE',
  PARTICLE = 'PARTICLE'
}

export interface SimulationParams {
  wavelength: number;      // 10 - 100 (Arbitrary units)
  slitDistance: number;    // 20 - 200
  slitWidth: number;       // 1 - 20
  intensity: number;       // Speed of emission / Amplitude
  isObserverActive: boolean; // Collapses wave function
  mode: SimulationMode;
  isPaused: boolean;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: 'source-to-barrier' | 'barrier-to-screen' | 'hit';
  originSlit?: 0 | 1; // 0 for top, 1 for bottom
}

export interface Hit {
  id: number;
  x: number; // Relative X on the detector screen (0-100%)
  y: number; // Absolute Y on the canvas/screen
}

export interface IntensityDataPoint {
  position: number;
  intensity: number;
}