import { useState } from 'react';
import { Shuffle, Dna, Zap, Users, Play, Square } from 'lucide-react';
import { 
  generatePopulation, 
  breedNextGeneration, 
  crossoverDNA, 
  mutateDNA,
  calculateFitness 
} from '@/react-app/utils/dnaParser';

interface EvolutionPanelProps {
  currentSequence: string;
  onSequenceChange: (sequence: string) => void;
  onAudioToggle: (playing: boolean) => void;
  isAudioPlaying: boolean;
}

interface PopulationMember {
  sequence: string;
  fitness: number;
  selected: boolean;
}

export default function EvolutionPanel({ 
  currentSequence, 
  onSequenceChange, 
  onAudioToggle, 
  isAudioPlaying 
}: EvolutionPanelProps) {
  const [population, setPopulation] = useState<PopulationMember[]>([]);
  const [generation, setGeneration] = useState(0);
  const [evolutionMode, setEvolutionMode] = useState(false);
  const [crossoverPartner, setCrossoverPartner] = useState('');

  const handleMutate = () => {
    if (currentSequence) {
      const mutated = mutateDNA(currentSequence, 0.05);
      onSequenceChange(mutated);
    }
  };

  const handleCrossover = () => {
    if (currentSequence && crossoverPartner) {
      const offspring = crossoverDNA(currentSequence, crossoverPartner);
      onSequenceChange(offspring);
    }
  };

  const startEvolution = () => {
    if (!currentSequence) return;
    
    const newPopulation = generatePopulation(currentSequence, 8, 0.02).map(seq => ({
      sequence: seq,
      fitness: calculateFitness(seq),
      selected: false,
    }));
    
    // Sort by fitness
    newPopulation.sort((a, b) => b.fitness - a.fitness);
    
    setPopulation(newPopulation);
    setGeneration(1);
    setEvolutionMode(true);
  };

  const toggleSelection = (index: number) => {
    setPopulation(prev => prev.map((member, i) => 
      i === index ? { ...member, selected: !member.selected } : member
    ));
  };

  const breedNextGen = () => {
    const selected = population.filter(member => member.selected);
    if (selected.length < 2) return;
    
    const newGeneration = breedNextGeneration(
      selected.map(member => member.sequence),
      8,
      0.02
    ).map(seq => ({
      sequence: seq,
      fitness: calculateFitness(seq),
      selected: false,
    }));
    
    newGeneration.sort((a, b) => b.fitness - a.fitness);
    
    setPopulation(newGeneration);
    setGeneration(prev => prev + 1);
  };

  const selectBest = (member: PopulationMember) => {
    onSequenceChange(member.sequence);
    setEvolutionMode(false);
  };

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-green-500/20 rounded-lg">
          <Dna className="w-5 h-5 text-green-400" />
        </div>
        <h2 className="text-lg font-semibold text-white">Evolution & Audio</h2>
      </div>

      {!evolutionMode ? (
        <>
          {/* Basic Evolution Controls */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-300">Basic Evolution</h3>
            
            <div className="flex flex-wrap gap-2 sm:gap-3">
              <button
                onClick={handleMutate}
                disabled={!currentSequence}
                className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm sm:text-base"
              >
                <Zap className="w-3 h-3 sm:w-4 sm:h-4" />
                Mutate
              </button>
              
              <button
                onClick={startEvolution}
                disabled={!currentSequence}
                className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm sm:text-base"
              >
                <Users className="w-3 h-3 sm:w-4 sm:h-4" />
                Evolve
              </button>
            </div>
          </div>

          {/* Crossover */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-300">Crossover</h3>
            
            <textarea
              value={crossoverPartner}
              onChange={(e) => setCrossoverPartner(e.target.value.toUpperCase())}
              placeholder="Enter second DNA sequence..."
              className="w-full h-20 px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white font-mono text-sm resize-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            
            <button
              onClick={handleCrossover}
              disabled={!currentSequence || !crossoverPartner}
              className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm sm:text-base"
            >
              <Shuffle className="w-3 h-3 sm:w-4 sm:h-4" />
              Create Hybrid
            </button>
          </div>

          {/* Audio Controls */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-300">DNA Audio</h3>
            
            <div className="flex gap-2 sm:gap-3">
              <button
                onClick={() => onAudioToggle(!isAudioPlaying)}
                disabled={!currentSequence}
                className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 ${
                  isAudioPlaying 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : 'bg-green-600 hover:bg-green-700'
                } disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm sm:text-base`}
              >
                {isAudioPlaying ? <Square className="w-3 h-3 sm:w-4 sm:h-4" /> : <Play className="w-3 h-3 sm:w-4 sm:h-4" />}
                <span className="hidden sm:inline">{isAudioPlaying ? 'Stop Audio' : 'Play DNA'}</span>
                <span className="sm:hidden">{isAudioPlaying ? 'Stop' : 'Play'}</span>
              </button>
            </div>
            
            <div className="text-xs text-gray-500 space-y-1">
              <p>A = C note, T = E note, G = G note, C = A# note</p>
              <p>Triplets form chords, sequence length affects tempo</p>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Evolution Mode */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-300">
                Generation {generation} - Select Favorites
              </h3>
              <button
                onClick={() => setEvolutionMode(false)}
                className="text-xs text-gray-400 hover:text-white"
              >
                Cancel
              </button>
            </div>
            
            <div className="grid grid-cols-1 gap-3 max-h-64 sm:max-h-96 overflow-y-auto">
              {population.map((member, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border transition-all cursor-pointer ${
                    member.selected 
                      ? 'bg-green-600/20 border-green-400' 
                      : 'bg-gray-800/50 border-gray-600 hover:border-gray-500'
                  }`}
                  onClick={() => toggleSelection(index)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-400">#{index + 1}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">
                        Fitness: {member.fitness.toFixed(3)}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          selectBest(member);
                        }}
                        className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded"
                      >
                        Use
                      </button>
                    </div>
                  </div>
                  <div className="font-mono text-xs text-gray-300 break-all">
                    {member.sequence.substring(0, 40)}
                    {member.sequence.length > 40 && '...'}
                  </div>
                </div>
              ))}
            </div>
            
            <button
              onClick={breedNextGen}
              disabled={population.filter(m => m.selected).length < 2}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
            >
              <Users className="w-4 h-4" />
              Breed Next Generation
            </button>
            
            <p className="text-xs text-gray-500 text-center">
              Select 2+ favorites to create the next generation
            </p>
          </div>
        </>
      )}
    </div>
  );
}
