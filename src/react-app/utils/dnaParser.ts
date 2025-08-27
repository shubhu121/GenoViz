import { DNABase, PhysicsParams, TripletRule } from '@/shared/types';

// Convert DNA bases to physics parameters
export function baseToPhysics(base: DNABase): Partial<PhysicsParams> {
  switch (base) {
    case 'A': return { gravity: 0.1 };      // Adenine -> Gravity
    case 'T': return { oscillation: 0.05 }; // Thymine -> Oscillation
    case 'G': return { spin: 0.02 };        // Guanine -> Spin
    case 'C': return { colorShift: 0.01 };  // Cytosine -> Color shift
    default: return {};
  }
}

// Parse DNA sequence into physics parameters
export function parseSequenceToPhysics(sequence: string): PhysicsParams {
  const baseCounts = { A: 0, T: 0, G: 0, C: 0 };
  
  // Count each base type
  for (const char of sequence.toUpperCase()) {
    if (char in baseCounts) {
      baseCounts[char as DNABase]++;
    }
  }
  
  const total = sequence.length;
  
  return {
    gravity: (baseCounts.A / total) * 0.5,
    oscillation: (baseCounts.T / total) * 0.3,
    spin: (baseCounts.G / total) * 0.2,
    colorShift: (baseCounts.C / total) * 0.1,
  };
}

// Extract triplet rules from DNA sequence
export function extractTripletRules(sequence: string): TripletRule[] {
  const rules: TripletRule[] = [];
  const tripletMap: Record<string, TripletRule> = {
    'AAA': 'attract', 'AAT': 'repel', 'AAG': 'turbulence', 'AAC': 'spiral',
    'ATA': 'orbit', 'ATT': 'attract', 'ATG': 'repel', 'ATC': 'turbulence',
    'AGA': 'spiral', 'AGT': 'orbit', 'AGG': 'attract', 'AGC': 'repel',
    'ACA': 'turbulence', 'ACT': 'spiral', 'ACG': 'orbit', 'ACC': 'attract',
    'TAA': 'repel', 'TAT': 'turbulence', 'TAG': 'spiral', 'TAC': 'orbit',
    'TTA': 'attract', 'TTT': 'repel', 'TTG': 'turbulence', 'TTC': 'spiral',
    'TGA': 'orbit', 'TGT': 'attract', 'TGG': 'repel', 'TGC': 'turbulence',
    'TCA': 'spiral', 'TCT': 'orbit', 'TCG': 'attract', 'TCC': 'repel',
    'GAA': 'turbulence', 'GAT': 'spiral', 'GAG': 'orbit', 'GAC': 'attract',
    'GTA': 'repel', 'GTT': 'turbulence', 'GTG': 'spiral', 'GTC': 'orbit',
    'GGA': 'attract', 'GGT': 'repel', 'GGG': 'turbulence', 'GGC': 'spiral',
    'GCA': 'orbit', 'GCT': 'attract', 'GCG': 'repel', 'GCC': 'turbulence',
    'CAA': 'spiral', 'CAT': 'orbit', 'CAG': 'attract', 'CAC': 'repel',
    'CTA': 'turbulence', 'CTT': 'spiral', 'CTG': 'orbit', 'CTC': 'attract',
    'CGA': 'repel', 'CGT': 'turbulence', 'CGG': 'spiral', 'CGC': 'orbit',
    'CCA': 'attract', 'CCT': 'repel', 'CCG': 'turbulence', 'CCC': 'spiral',
  };
  
  // Extract triplets from sequence
  for (let i = 0; i <= sequence.length - 3; i++) {
    const triplet = sequence.substring(i, i + 3).toUpperCase();
    if (tripletMap[triplet]) {
      rules.push(tripletMap[triplet]);
    }
  }
  
  return rules;
}

// Generate random DNA sequence
export function generateRandomDNA(length: number = 100): string {
  const bases: DNABase[] = ['A', 'T', 'G', 'C'];
  let sequence = '';
  
  for (let i = 0; i < length; i++) {
    sequence += bases[Math.floor(Math.random() * bases.length)];
  }
  
  return sequence;
}

// Validate DNA sequence
export function isValidDNA(sequence: string): boolean {
  return /^[ATGC]+$/i.test(sequence);
}

// Mutate DNA sequence
export function mutateDNA(sequence: string, mutationRate: number = 0.01): string {
  const bases: DNABase[] = ['A', 'T', 'G', 'C'];
  let mutated = '';
  
  for (const base of sequence) {
    if (Math.random() < mutationRate) {
      // Random mutation
      mutated += bases[Math.floor(Math.random() * bases.length)];
    } else {
      mutated += base;
    }
  }
  
  return mutated;
}

// Convert DNA to color palette
export function dnaToColorPalette(sequence: string): string[] {
  const colors: string[] = [];
  const colorMap: Record<DNABase, string[]> = {
    'A': ['#FF6B6B', '#FF8E8E', '#FFB1B1'], // Red spectrum
    'T': ['#4ECDC4', '#71D4CF', '#94DBDA'], // Teal spectrum  
    'G': ['#45B7D1', '#68C5D9', '#8BD3E1'], // Blue spectrum
    'C': ['#96CEB4', '#B4D6C1', '#D2DDCE'], // Green spectrum
  };
  
  for (const base of sequence.toUpperCase()) {
    if (base in colorMap) {
      const baseColors = colorMap[base as DNABase];
      colors.push(baseColors[Math.floor(Math.random() * baseColors.length)]);
    }
  }
  
  return colors;
}

// Crossover two DNA sequences
export function crossoverDNA(sequence1: string, sequence2: string): string {
  const length = Math.min(sequence1.length, sequence2.length);
  let offspring = '';
  
  // Single-point crossover
  const crossoverPoint = Math.floor(Math.random() * length);
  
  for (let i = 0; i < length; i++) {
    if (i < crossoverPoint) {
      offspring += sequence1[i];
    } else {
      offspring += sequence2[i];
    }
  }
  
  return offspring;
}

// Two-point crossover for more complex mixing
export function twoPointCrossover(sequence1: string, sequence2: string): string {
  const length = Math.min(sequence1.length, sequence2.length);
  let offspring = '';
  
  const point1 = Math.floor(Math.random() * length);
  const point2 = Math.floor(Math.random() * length);
  const [start, end] = [Math.min(point1, point2), Math.max(point1, point2)];
  
  for (let i = 0; i < length; i++) {
    if (i >= start && i <= end) {
      offspring += sequence2[i];
    } else {
      offspring += sequence1[i];
    }
  }
  
  return offspring;
}

// Generate a population of DNA variants
export function generatePopulation(parentSequence: string, populationSize: number = 8, mutationRate: number = 0.02): string[] {
  const population: string[] = [];
  
  // Add the parent
  population.push(parentSequence);
  
  // Generate variants through mutation
  for (let i = 1; i < populationSize; i++) {
    const variant = mutateDNA(parentSequence, mutationRate);
    population.push(variant);
  }
  
  return population;
}

// Breed next generation from selected parents
export function breedNextGeneration(selectedParents: string[], populationSize: number = 8, mutationRate: number = 0.01): string[] {
  const nextGeneration: string[] = [];
  
  // Keep the best parents
  nextGeneration.push(...selectedParents);
  
  // Fill remaining slots with offspring
  while (nextGeneration.length < populationSize) {
    const parent1 = selectedParents[Math.floor(Math.random() * selectedParents.length)];
    const parent2 = selectedParents[Math.floor(Math.random() * selectedParents.length)];
    
    // Create offspring through crossover
    let offspring;
    if (Math.random() < 0.5) {
      offspring = crossoverDNA(parent1, parent2);
    } else {
      offspring = twoPointCrossover(parent1, parent2);
    }
    
    // Apply mutation
    offspring = mutateDNA(offspring, mutationRate);
    
    nextGeneration.push(offspring);
  }
  
  return nextGeneration;
}

// Calculate fitness score for evolution (based on visual complexity)
export function calculateFitness(sequence: string): number {
  const params = parseSequenceToPhysics(sequence);
  const rules = extractTripletRules(sequence);
  
  // Fitness based on parameter balance and rule diversity
  const paramBalance = 1 - Math.abs(0.25 - (params.gravity + params.oscillation + params.spin + params.colorShift) / 4);
  const ruleDiversity = new Set(rules).size / 5; // 5 different rule types
  const lengthScore = Math.min(sequence.length / 100, 1); // Favor longer sequences up to 100 bases
  
  return (paramBalance * 0.4 + ruleDiversity * 0.4 + lengthScore * 0.2);
}
