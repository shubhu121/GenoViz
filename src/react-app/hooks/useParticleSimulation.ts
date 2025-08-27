import { useEffect, useRef, useState, useCallback } from 'react';
import { Particle, PhysicsParams, TripletRule, SimulationState, VisualMode } from '@/shared/types';
import { PhysicsEngine } from '@/react-app/utils/physicsEngine';
import { 
  VisualEngine, 
  FractalEngine, 
  FluidEngine, 
  ChaosEngine, 
  BlackHoleEngine, 
  MandalaEngine 
} from '@/react-app/utils/visualEngines';

export function useParticleSimulation(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  width: number,
  height: number
) {
  const [state, setState] = useState<SimulationState>({
    particles: [],
    physicsParams: { gravity: 0, oscillation: 0, spin: 0, colorShift: 0 },
    tripletRules: [],
    isRunning: false,
    frameCount: 0,
    mode: 'particles' as const,
    preset: 'sci-fi' as const,
  });
  
  const engineRef = useRef<PhysicsEngine | undefined>(undefined);
  const visualEngineRef = useRef<VisualEngine | undefined>(undefined);
  const animationRef = useRef<number | undefined>(undefined);
  
  // Initialize physics engine and visual engines
  useEffect(() => {
    if (width > 0 && height > 0) {
      engineRef.current = new PhysicsEngine(width, height);
      updateVisualEngine(state.mode);
    }
  }, [width, height]);

  // Update visual engine when mode changes
  const updateVisualEngine = (mode: VisualMode) => {
    switch (mode) {
      case 'fractal':
        visualEngineRef.current = new FractalEngine();
        break;
      case 'fluid':
        visualEngineRef.current = new FluidEngine();
        break;
      case 'chaos':
        visualEngineRef.current = new ChaosEngine();
        break;
      case 'blackhole':
        visualEngineRef.current = new BlackHoleEngine();
        break;
      case 'mandala':
        visualEngineRef.current = new MandalaEngine();
        break;
      default:
        visualEngineRef.current = undefined;
        break;
    }
    
    if (visualEngineRef.current && state.particles.length > 0) {
      visualEngineRef.current.initialize(state.particles, width, height);
    }
  };
  
  // Animation loop
  const animate = useCallback(() => {
    if (!state.isRunning || !engineRef.current || !canvasRef.current) {
      return;
    }
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas with fade effect
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.fillRect(0, 0, width, height);
    
    // Update and render particles
    setState(prevState => {
      const updatedParticles = prevState.particles.map(particle => {
        // Update physics
        engineRef.current!.updateParticle(
          particle,
          prevState.physicsParams,
          prevState.tripletRules,
          prevState.particles
        );
        
        return particle;
      }).filter(particle => particle.alpha > 0.01); // Remove dead particles
      
      // Update visual engine
      if (visualEngineRef.current) {
        visualEngineRef.current.update(
          updatedParticles,
          prevState.physicsParams,
          prevState.tripletRules,
          0.016 // ~60fps
        );
        
        // Render with visual engine
        visualEngineRef.current.render(ctx, updatedParticles);
      } else {
        // Default particle rendering
        for (const particle of updatedParticles) {
          renderParticle(ctx, particle);
        }
      }
      
      return {
        ...prevState,
        particles: updatedParticles,
        frameCount: prevState.frameCount + 1,
      };
    });
    
    animationRef.current = requestAnimationFrame(animate);
  }, [state.isRunning, canvasRef, width, height]);
  
  // Start animation loop
  useEffect(() => {
    if (state.isRunning) {
      animationRef.current = requestAnimationFrame(animate);
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [state.isRunning, animate]);
  
  // Render particle with trail and glow
  const renderParticle = (ctx: CanvasRenderingContext2D, particle: Particle) => {
    // Render trail
    for (let i = 0; i < particle.trail.length - 1; i++) {
      const current = particle.trail[i];
      const next = particle.trail[i + 1];
      const trailAlpha = current.alpha * (1 - i / particle.trail.length) * 0.5;
      
      ctx.strokeStyle = particle.color.replace(')', `, ${trailAlpha})`).replace('hsl', 'hsla');
      ctx.lineWidth = particle.size * (1 - i / particle.trail.length);
      ctx.beginPath();
      ctx.moveTo(current.x, current.y);
      ctx.lineTo(next.x, next.y);
      ctx.stroke();
    }
    
    // Render particle glow
    const gradient = ctx.createRadialGradient(
      particle.x, particle.y, 0,
      particle.x, particle.y, particle.size * 3
    );
    gradient.addColorStop(0, particle.color.replace(')', `, ${particle.alpha})`).replace('hsl', 'hsla'));
    gradient.addColorStop(1, particle.color.replace(')', ', 0)').replace('hsl', 'hsla'));
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size * 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Render particle core
    ctx.fillStyle = particle.color.replace(')', `, ${particle.alpha})`).replace('hsl', 'hsla');
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  };
  
  // Initialize simulation with DNA
  const initializeSimulation = useCallback((
    sequence: string,
    physicsParams: PhysicsParams,
    tripletRules: TripletRule[]
  ) => {
    if (!engineRef.current) return;
    
    const particles = engineRef.current.createParticles(sequence, 50);
    
    setState(prevState => ({
      ...prevState,
      particles,
      physicsParams,
      tripletRules,
      frameCount: 0,
    }));
    
    // Initialize visual engine with new particles
    if (visualEngineRef.current) {
      visualEngineRef.current.initialize(particles, width, height);
    }
  }, [width, height]);
  
  // Change visual mode
  const changeVisualMode = useCallback((mode: VisualMode) => {
    setState(prevState => ({
      ...prevState,
      mode,
    }));
    
    updateVisualEngine(mode);
  }, []);
  
  // Start/stop simulation
  const toggleSimulation = useCallback(() => {
    setState(prevState => ({
      ...prevState,
      isRunning: !prevState.isRunning,
    }));
  }, []);
  
  // Clear simulation
  const clearSimulation = useCallback(() => {
    setState(prevState => ({
      ...prevState,
      particles: [],
      isRunning: false,
      frameCount: 0,
    }));
    
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, width, height);
      }
    }
  }, [canvasRef, width, height]);
  
  // Export canvas as PNG
  const exportAsPNG = useCallback(() => {
    if (canvasRef.current) {
      const link = document.createElement('a');
      link.download = `dna-art-${Date.now()}.png`;
      link.href = canvasRef.current.toDataURL();
      link.click();
    }
  }, [canvasRef]);
  
  return {
    state,
    initializeSimulation,
    toggleSimulation,
    clearSimulation,
    exportAsPNG,
    changeVisualMode,
  };
}
