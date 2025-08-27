import { useState, useEffect } from 'react';
import { Dna } from 'lucide-react';
import DNAInput from '@/react-app/components/DNAInput';
import ParticleCanvas from '@/react-app/components/ParticleCanvas';
import ControlPanel from '@/react-app/components/ControlPanel';
import EvolutionPanel from '@/react-app/components/EvolutionPanel';
import ModeSelector from '@/react-app/components/ModeSelector';
import DNAPaintingTool from '@/react-app/components/DNAPaintingTool';
import ExperimentalFeatures, { ExperimentalFeature } from '@/react-app/components/ExperimentalFeatures';
import ShaderCanvas from '@/react-app/components/ShaderCanvas';
import CellularCanvas from '@/react-app/components/CellularCanvas';
import CityBuilderCanvas from '@/react-app/components/CityBuilderCanvas';
import PoetryCanvas from '@/react-app/components/PoetryCanvas';
import { parseSequenceToPhysics, extractTripletRules } from '@/react-app/utils/dnaParser';
import { audioEngine } from '@/react-app/utils/audioEngine';
import { VisualMode } from '@/shared/types';

export default function Home() {
  const [dnaSequence, setDnaSequence] = useState('');
  const [physicsParams, setPhysicsParams] = useState<any>(null);
  const [tripletRules, setTripletRules] = useState<any[]>([]);
  const [isSimulationActive, setIsSimulationActive] = useState(false);
  const [visualMode, setVisualMode] = useState<VisualMode>('particles');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioBeatTime, setAudioBeatTime] = useState(0);
  const [experimentalFeatures, setExperimentalFeatures] = useState<Record<ExperimentalFeature, boolean>>({
    shaders: false,
    cellular: false,
    cityBuilder: false,
    poetry: false,
  });

  // Update physics when DNA sequence changes
  useEffect(() => {
    if (dnaSequence) {
      const params = parseSequenceToPhysics(dnaSequence);
      const rules = extractTripletRules(dnaSequence);
      setPhysicsParams(params);
      setTripletRules(rules);
    }
  }, [dnaSequence]);

  const handleSequenceChange = (sequence: string) => {
    setDnaSequence(sequence);
    setIsSimulationActive(false);
  };

  const handleStartSimulation = () => {
    if (dnaSequence && physicsParams) {
      setIsSimulationActive(true);
    }
  };

  const handleAudioToggle = async (playing: boolean) => {
    if (playing && dnaSequence) {
      await audioEngine.initialize();
      setIsAudioPlaying(true);
      
      // Play the sequence and sync with visuals
      audioEngine.playSequence(dnaSequence, (_base, time) => {
        setAudioBeatTime(time);
      });
      
      // Auto-stop after sequence ends
      const audioParams = audioEngine.sequenceToAudioParams(dnaSequence);
      const duration = (dnaSequence.length * 60) / audioParams.tempo;
      setTimeout(() => {
        setIsAudioPlaying(false);
      }, duration * 1000);
    } else {
      audioEngine.stopAll();
      setIsAudioPlaying(false);
    }
  };

  const handleFeatureToggle = (feature: ExperimentalFeature, enabled: boolean) => {
    setExperimentalFeatures(prev => ({
      ...prev,
      [feature]: enabled,
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {/* Header */}
      <header className="border-b border-gray-700/50 bg-black/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Dna className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">GenoViz</h1>
              <p className="text-gray-400 text-sm">DNA to Physics Art Generator</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
          {/* Left Column - DNA Input & Core Controls */}
          <div className="lg:col-span-3 space-y-4 sm:space-y-6">
            <DNAInput
              onSequenceChange={handleSequenceChange}
              onStartSimulation={handleStartSimulation}
              disabled={false}
            />
            
            {physicsParams && (
              <ControlPanel
                physicsParams={physicsParams}
              />
            )}
            
            <ModeSelector
              currentMode={visualMode}
              onModeChange={setVisualMode}
            />
          </div>

          {/* Middle Column - DNA Tools */}
          <div className="lg:col-span-4 space-y-4 sm:space-y-6">
            {/* DNA Painting Tool */}
            <DNAPaintingTool
              onDNAGenerated={handleSequenceChange}
            />
            
            {/* Evolution & Audio Panel */}
            <EvolutionPanel
              currentSequence={dnaSequence}
              onSequenceChange={handleSequenceChange}
              onAudioToggle={handleAudioToggle}
              isAudioPlaying={isAudioPlaying}
            />
            
            {/* Experimental Features */}
            <ExperimentalFeatures
              dnaSequence={dnaSequence}
              physicsParams={physicsParams}
              onFeatureToggle={handleFeatureToggle}
            />
          </div>

          {/* Right Column - Visualization */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-6">
            {/* Main Visualization Area */}
            <div className="space-y-4">
              {/* Particle Simulation (always visible) */}
              <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-2">
                  <h2 className="text-lg font-semibold text-white">Particle Simulation</h2>
                  <div className="text-sm text-gray-400">
                    {dnaSequence.length > 0 && `${dnaSequence.length} bases`}
                  </div>
                </div>
                
                <div className="aspect-video w-full">
                  <ParticleCanvas
                    width={800}
                    height={450}
                    dnaSequence={dnaSequence}
                    physicsParams={physicsParams}
                    tripletRules={tripletRules}
                    isActive={isSimulationActive}
                    visualMode={visualMode}
                    onModeChange={setVisualMode}
                    audioBeatTime={audioBeatTime}
                    isAudioPlaying={isAudioPlaying}
                  />
                </div>
                
                {/* Legend */}
                <div className="mt-4 sm:mt-6 grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-400 rounded-full flex-shrink-0"></div>
                    <span className="text-gray-300">A = Gravity</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-teal-400 rounded-full flex-shrink-0"></div>
                    <span className="text-gray-300">T = Oscillation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-400 rounded-full flex-shrink-0"></div>
                    <span className="text-gray-300">G = Spin</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-400 rounded-full flex-shrink-0"></div>
                    <span className="text-gray-300">C = Color Shift</span>
                  </div>
                </div>
              </div>

              {/* Experimental Feature Canvases */}
              {experimentalFeatures.shaders && (
                <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4 gap-2">
                    <h2 className="text-lg font-semibold text-white">GLSL Shader Effects</h2>
                  </div>
                  <div className="aspect-video w-full">
                    <ShaderCanvas
                      width={800}
                      height={450}
                      dnaSequence={dnaSequence}
                      physicsParams={physicsParams}
                      isActive={isSimulationActive && experimentalFeatures.shaders}
                    />
                  </div>
                </div>
              )}

              {experimentalFeatures.cellular && (
                <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4 gap-2">
                    <h2 className="text-lg font-semibold text-white">Cellular Automata</h2>
                  </div>
                  <div className="aspect-video w-full">
                    <CellularCanvas
                      width={800}
                      height={450}
                      dnaSequence={dnaSequence}
                      physicsParams={physicsParams}
                      tripletRules={tripletRules}
                      isActive={isSimulationActive && experimentalFeatures.cellular}
                    />
                  </div>
                </div>
              )}

              {experimentalFeatures.cityBuilder && (
                <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4 gap-2">
                    <h2 className="text-lg font-semibold text-white">DNA City Builder</h2>
                  </div>
                  <div className="aspect-video w-full">
                    <CityBuilderCanvas
                      width={800}
                      height={450}
                      dnaSequence={dnaSequence}
                      physicsParams={physicsParams}
                      isActive={isSimulationActive && experimentalFeatures.cityBuilder}
                    />
                  </div>
                </div>
              )}

              {experimentalFeatures.poetry && (
                <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4 gap-2">
                    <h2 className="text-lg font-semibold text-white">DNA Poetry Generator</h2>
                  </div>
                  <div className="aspect-video w-full">
                    <PoetryCanvas
                      width={800}
                      height={450}
                      dnaSequence={dnaSequence}
                      physicsParams={physicsParams}
                      isActive={isSimulationActive && experimentalFeatures.poetry}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 sm:mt-12 text-center text-gray-400 text-xs sm:text-sm px-4">
          <p className="max-w-4xl mx-auto">
            Transform DNA sequences into dynamic particle art. Each base influences physics:
            <strong className="text-red-400 ml-1">Adenine</strong> controls gravity,
            <strong className="text-teal-400 ml-1">Thymine</strong> adds oscillation,
            <strong className="text-blue-400 ml-1">Guanine</strong> creates spin,
            <strong className="text-green-400 ml-1">Cytosine</strong> shifts colors.
            Use the painting tool to create DNA through artistic expression.
          </p>
        </div>
      </main>
    </div>
  );
}
