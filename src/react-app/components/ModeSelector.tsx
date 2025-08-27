import { ChevronDown } from 'lucide-react';
import { VisualMode } from '@/shared/types';

interface ModeSelectorProps {
  currentMode: VisualMode;
  onModeChange: (mode: VisualMode) => void;
}

const modeOptions: { value: VisualMode; label: string; description: string }[] = [
  { value: 'particles', label: 'Particle System', description: 'Classic particle physics with trails' },
  { value: 'fractal', label: 'Fractal Growth', description: 'Branching patterns like trees and neurons' },
  { value: 'fluid', label: 'Fluid Simulation', description: 'Liquid-like flow with viscosity control' },
  { value: 'chaos', label: 'Chaos Attractors', description: 'Lorenz and other chaotic systems' },
  { value: 'blackhole', label: 'Black Hole Lensing', description: 'Gravitational warping effects' },
  { value: 'mandala', label: 'Mandala Patterns', description: 'Radial symmetry and sacred geometry' },
];

export default function ModeSelector({ currentMode, onModeChange }: ModeSelectorProps) {
  const currentOption = modeOptions.find(opt => opt.value === currentMode) || modeOptions[0];
  
  return (
    <div className="relative group">
      <button className="w-full flex items-center justify-between px-4 py-3 bg-gray-800/50 hover:bg-gray-700/50 border border-gray-600 rounded-lg text-white transition-all duration-200">
        <div className="flex-1 text-left">
          <div className="font-medium text-sm">{currentOption.label}</div>
          <div className="text-xs text-gray-400">{currentOption.description}</div>
        </div>
        <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-white transition-transform group-hover:rotate-180 duration-200" />
      </button>
      
      <div className="absolute top-full left-0 right-0 mt-1 bg-gray-800 border border-gray-600 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
        {modeOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => onModeChange(option.value)}
            className={`w-full px-4 py-3 text-left hover:bg-gray-700 first:rounded-t-lg last:rounded-b-lg transition-colors ${
              option.value === currentMode ? 'bg-blue-600/20 text-blue-400' : 'text-white'
            }`}
          >
            <div className="font-medium text-sm">{option.label}</div>
            <div className="text-xs text-gray-400">{option.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
