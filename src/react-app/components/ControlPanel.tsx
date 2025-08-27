import { Settings, Palette } from 'lucide-react';

interface ControlPanelProps {
  physicsParams: any;
}

export default function ControlPanel({ physicsParams }: ControlPanelProps) {

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-purple-500/20 rounded-lg">
          <Settings className="w-5 h-5 text-purple-400" />
        </div>
        <h2 className="text-lg font-semibold text-white">Controls</h2>
      </div>

      {/* Physics Parameters Display */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-gray-300">Physics Parameters</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-800/50 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Gravity (A)</span>
              <span className="text-red-400 font-mono text-sm">
                {physicsParams?.gravity?.toFixed(3) || '0.000'}
              </span>
            </div>
            <div className="mt-2 bg-gray-700 rounded-full h-2">
              <div 
                className="bg-red-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (physicsParams?.gravity || 0) * 200)}%` }}
              />
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Oscillation (T)</span>
              <span className="text-teal-400 font-mono text-sm">
                {physicsParams?.oscillation?.toFixed(3) || '0.000'}
              </span>
            </div>
            <div className="mt-2 bg-gray-700 rounded-full h-2">
              <div 
                className="bg-teal-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (physicsParams?.oscillation || 0) * 333)}%` }}
              />
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Spin (G)</span>
              <span className="text-blue-400 font-mono text-sm">
                {physicsParams?.spin?.toFixed(3) || '0.000'}
              </span>
            </div>
            <div className="mt-2 bg-gray-700 rounded-full h-2">
              <div 
                className="bg-blue-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (physicsParams?.spin || 0) * 500)}%` }}
              />
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Color Shift (C)</span>
              <span className="text-green-400 font-mono text-sm">
                {physicsParams?.colorShift?.toFixed(3) || '0.000'}
              </span>
            </div>
            <div className="mt-2 bg-gray-700 rounded-full h-2">
              <div 
                className="bg-green-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (physicsParams?.colorShift || 0) * 1000)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      

      {/* Visual Presets */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-gray-300">Visual Style</h3>
        
        <div className="grid grid-cols-2 gap-2">
          {['Minimalist', 'Sci-Fi', 'Bio', 'Psychedelic'].map((preset) => (
            <button
              key={preset}
              className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm rounded-lg transition-colors border border-gray-600"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="pt-4 border-t border-gray-700">
        <div className="flex items-center gap-2 text-gray-400 text-xs">
          <Palette className="w-4 h-4" />
          <span>Each DNA base controls different physics properties</span>
        </div>
      </div>
    </div>
  );
}
