import { useState } from 'react';
import { Beaker, Sparkles, Building, PenTool, Zap } from 'lucide-react';

interface ExperimentalFeaturesProps {
  dnaSequence: string;
  physicsParams: any;
  onFeatureToggle: (feature: ExperimentalFeature, enabled: boolean) => void;
}

export type ExperimentalFeature = 'shaders' | 'cellular' | 'cityBuilder' | 'poetry';

interface FeatureState {
  shaders: boolean;
  cellular: boolean;
  cityBuilder: boolean;
  poetry: boolean;
}

export default function ExperimentalFeatures({ 
  dnaSequence, 
  physicsParams, 
  onFeatureToggle 
}: ExperimentalFeaturesProps) {
  const [features, setFeatures] = useState<FeatureState>({
    shaders: false,
    cellular: false,
    cityBuilder: false,
    poetry: false,
  });

  const toggleFeature = (feature: ExperimentalFeature) => {
    const newState = !features[feature];
    setFeatures(prev => ({ ...prev, [feature]: newState }));
    onFeatureToggle(feature, newState);
  };

  const featureConfig = [
    {
      key: 'shaders' as const,
      icon: Sparkles,
      title: 'GLSL Shaders',
      description: 'Map DNA bases to shader parameters for color distortion and wave effects',
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/20',
    },
    {
      key: 'cellular' as const,
      icon: Zap,
      title: 'Cellular Automata',
      description: 'Particles behave like cells, dividing or eating based on DNA codons',
      color: 'text-green-400',
      bgColor: 'bg-green-500/20',
    },
    {
      key: 'cityBuilder' as const,
      icon: Building,
      title: 'DNA City Builder',
      description: 'Interpret sequence as fractal rules for procedural 3D city layouts',
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/20',
    },
    {
      key: 'poetry' as const,
      icon: PenTool,
      title: 'DNA Poetry',
      description: 'Map bases to syllables, generate abstract text overlays in visuals',
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/20',
    },
  ];

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-orange-500/20 rounded-lg">
          <Beaker className="w-5 h-5 text-orange-400" />
        </div>
        <h2 className="text-lg font-semibold text-white">Experimental Features</h2>
      </div>

      <div className="space-y-4">
        {featureConfig.map((feature) => {
          const Icon = feature.icon;
          const isEnabled = features[feature.key];
          
          return (
            <div key={feature.key} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div className={`p-2 ${feature.bgColor} rounded-lg flex-shrink-0`}>
                    <Icon className={`w-4 h-4 ${feature.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-white">{feature.title}</h3>
                    <p className="text-xs text-gray-400">{feature.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleFeature(feature.key)}
                  disabled={!dnaSequence}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                    isEnabled && dnaSequence
                      ? 'bg-orange-600'
                      : 'bg-gray-600'
                  } ${!dnaSequence ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isEnabled && dnaSequence ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              {/* Feature-specific preview when enabled */}
              {isEnabled && dnaSequence && (
                <div className="ml-11 pl-3 border-l border-gray-600">
                  <FeaturePreview 
                    feature={feature.key} 
                    dnaSequence={dnaSequence} 
                    physicsParams={physicsParams} 
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!dnaSequence && (
        <div className="text-center py-4 text-gray-500 text-sm">
          Enter a DNA sequence to enable experimental features
        </div>
      )}
    </div>
  );
}

// Feature preview components
function FeaturePreview({ 
  feature, 
  dnaSequence, 
  physicsParams 
}: { 
  feature: ExperimentalFeature; 
  dnaSequence: string; 
  physicsParams: any;
}) {
  switch (feature) {
    case 'shaders':
      return (
        <div className="space-y-2">
          <div className="text-xs text-gray-400">Shader Parameters:</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>Distortion: {(physicsParams?.gravity * 100).toFixed(1)}%</div>
            <div>Wave Speed: {(physicsParams?.oscillation * 10).toFixed(1)}x</div>
            <div>Color Shift: {(physicsParams?.spin * 360).toFixed(0)}°</div>
            <div>Intensity: {(physicsParams?.colorShift * 1000).toFixed(0)}%</div>
          </div>
        </div>
      );
      
    case 'cellular':
      const codonCount = Math.floor(dnaSequence.length / 3);
      return (
        <div className="space-y-2">
          <div className="text-xs text-gray-400">Cellular Rules:</div>
          <div className="text-xs">
            <div>{codonCount} codons → {codonCount} cellular rules</div>
            <div>Division rate: {(physicsParams?.gravity * 100).toFixed(1)}%</div>
            <div>Survival rate: {(physicsParams?.oscillation * 100).toFixed(1)}%</div>
          </div>
        </div>
      );
      
    case 'cityBuilder':
      return (
        <div className="space-y-2">
          <div className="text-xs text-gray-400">City Parameters:</div>
          <div className="text-xs">
            <div>Building Height: {(physicsParams?.gravity * 50).toFixed(1)}m</div>
            <div>Street Width: {(physicsParams?.oscillation * 20).toFixed(1)}m</div>
            <div>Density: {(physicsParams?.spin * 100).toFixed(1)}%</div>
          </div>
        </div>
      );
      
    case 'poetry':
      const syllableMap = { A: 'ah', T: 'tah', G: 'gah', C: 'kah' };
      const sample = dnaSequence.substring(0, 12).split('').map(base => syllableMap[base as keyof typeof syllableMap] || '').join('-');
      return (
        <div className="space-y-2">
          <div className="text-xs text-gray-400">Poetry Sample:</div>
          <div className="text-xs italic text-gray-300 font-mono">{sample}...</div>
          <div className="text-xs text-gray-500">{dnaSequence.length} bases → {dnaSequence.length} syllables</div>
        </div>
      );
      
    default:
      return null;
  }
}
