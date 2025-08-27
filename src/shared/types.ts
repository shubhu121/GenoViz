import z from "zod";

// DNA Base types
export const DNABaseSchema = z.enum(['A', 'T', 'G', 'C'] as const);
export type DNABase = z.infer<typeof DNABaseSchema>;

// DNA Sequence
export const DNASequenceSchema = z.object({
  id: z.string(),
  sequence: z.string().regex(/^[ATGC]+$/, "DNA sequence must contain only A, T, G, C bases"),
  name: z.string().optional(),
  created_at: z.string().optional(),
});
export type DNASequence = z.infer<typeof DNASequenceSchema>;

// Physics Parameters
export interface PhysicsParams {
  gravity: number;      // A base
  oscillation: number;  // T base
  spin: number;         // G base
  colorShift: number;   // C base
}

// Particle System
export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  mass: number;
  color: string;
  alpha: number;
  size: number;
  age: number;
  maxAge: number;
  trail: { x: number; y: number; alpha: number }[];
}

// Triplet Rules
export type TripletRule = 'attract' | 'repel' | 'turbulence' | 'spiral' | 'orbit';

// Visual Modes
export type VisualMode = 'particles' | 'fractal' | 'fluid' | 'chaos' | 'blackhole' | 'mandala';

// Aesthetic Presets
export type AestheticPreset = 'minimalist' | 'sci-fi' | 'bio' | 'psychedelic';

// Simulation State
export interface SimulationState {
  particles: Particle[];
  physicsParams: PhysicsParams;
  tripletRules: TripletRule[];
  isRunning: boolean;
  frameCount: number;
  mode: VisualMode;
  preset: AestheticPreset;
}
