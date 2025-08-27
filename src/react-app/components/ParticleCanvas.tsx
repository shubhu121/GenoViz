import { useRef, useEffect } from 'react';
import { useParticleSimulation } from '@/react-app/hooks/useParticleSimulation';
import { VisualMode } from '@/shared/types';

interface ParticleCanvasProps {
  width: number;
  height: number;
  dnaSequence: string;
  physicsParams: any;
  tripletRules: any[];
  isActive: boolean;
  visualMode: VisualMode;
  onModeChange: (mode: VisualMode) => void;
  audioBeatTime?: number;
  isAudioPlaying?: boolean;
}

export default function ParticleCanvas({ 
  width, 
  height, 
  dnaSequence, 
  physicsParams, 
  tripletRules,
  isActive,
  visualMode,
  onModeChange: _onModeChange,
  audioBeatTime = 0,
  isAudioPlaying = false
}: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { state, initializeSimulation, toggleSimulation, clearSimulation, exportAsPNG, changeVisualMode } = 
    useParticleSimulation(canvasRef, width, height);

  // Initialize simulation when DNA changes
  useEffect(() => {
    if (dnaSequence && physicsParams && isActive) {
      initializeSimulation(dnaSequence, physicsParams, tripletRules);
    }
  }, [dnaSequence, physicsParams, tripletRules, isActive, initializeSimulation]);

  // Auto-start simulation when initialized
  useEffect(() => {
    if (state.particles.length > 0 && !state.isRunning && isActive) {
      toggleSimulation();
    }
  }, [state.particles.length, state.isRunning, isActive, toggleSimulation]);

  // Update visual mode
  useEffect(() => {
    if (visualMode !== state.mode) {
      changeVisualMode(visualMode);
    }
  }, [visualMode, state.mode, changeVisualMode]);

  // Setup canvas
  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        canvas.width = width;
        canvas.height = height;
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, width, height);
      }
    }
  }, [width, height]);

  // Audio pulse effect
  useEffect(() => {
    if (isAudioPlaying && audioBeatTime > 0) {
      // Add visual pulse effect when audio plays
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Create a brief flash overlay
          ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
          ctx.fillRect(0, 0, width, height);
        }
      }
    }
  }, [audioBeatTime, isAudioPlaying, width, height]);

  return (
    <div className="relative bg-black rounded-xl overflow-hidden border border-gray-700">
      {/* Canvas */}
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="block"
        style={{ width: '100%', height: '100%' }}
      />
      
      {/* Overlay Controls */}
      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={toggleSimulation}
          className="px-3 py-1 bg-black/50 hover:bg-black/70 text-white text-sm rounded border border-gray-600 backdrop-blur-sm transition-colors"
        >
          {state.isRunning ? 'Pause' : 'Play'}
        </button>
        <button
          onClick={clearSimulation}
          className="px-3 py-1 bg-black/50 hover:bg-black/70 text-white text-sm rounded border border-gray-600 backdrop-blur-sm transition-colors"
        >
          Clear
        </button>
        <button
          onClick={exportAsPNG}
          className="px-3 py-1 bg-black/50 hover:bg-black/70 text-white text-sm rounded border border-gray-600 backdrop-blur-sm transition-colors"
        >
          Export PNG
        </button>
      </div>

      {/* Stats Overlay */}
      <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm border border-gray-600 rounded px-3 py-2 text-white text-sm">
        <div>Particles: {state.particles.length}</div>
        <div>Frame: {state.frameCount}</div>
      </div>

      {/* Loading State */}
      {!isActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="text-center text-gray-400">
            <div className="text-lg mb-2">No DNA sequence loaded</div>
            <div className="text-sm">Enter a DNA sequence to generate art</div>
          </div>
        </div>
      )}
    </div>
  );
}
