import { DNABase } from '@/shared/types';

export interface AudioParams {
  tempo: number;
  scale: string[];
  volume: number;
  isPlaying: boolean;
}

export interface MIDINote {
  note: number;
  velocity: number;
  duration: number;
  time: number;
}

export class DNAudioEngine {
  private audioContext: AudioContext | null = null;
  private currentNotes: Map<number, OscillatorNode> = new Map();
  private gainNode: GainNode | null = null;
  private isInitialized = false;
  private midiData: MIDINote[] = [];
  
  // Base to note mapping (C major scale)
  private baseToNote: Record<DNABase, number> = {
    'A': 60,  // C4
    'T': 64,  // E4  
    'G': 67,  // G4
    'C': 70,  // A#4
  };
  
  private baseToFreq: Record<DNABase, number> = {
    'A': 261.63, // C4
    'T': 329.63, // E4
    'G': 392.00, // G4
    'C': 466.16, // A#4
  };

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.gainNode = this.audioContext.createGain();
      this.gainNode.connect(this.audioContext.destination);
      this.gainNode.gain.value = 0.1;
      this.isInitialized = true;
    } catch (error) {
      console.warn('Audio initialization failed:', error);
    }
  }

  // Convert DNA sequence to audio parameters
  sequenceToAudioParams(sequence: string): AudioParams {
    const baseCounts = { A: 0, T: 0, G: 0, C: 0 };
    
    for (const char of sequence.toUpperCase()) {
      if (char in baseCounts) {
        baseCounts[char as DNABase]++;
      }
    }
    
    // Calculate tempo based on sequence length and composition
    const baseTempo = 120;
    const lengthFactor = Math.min(sequence.length / 50, 2); // Longer sequences = faster tempo
    const complexityFactor = new Set(sequence).size / 4; // More diverse = faster
    const tempo = baseTempo * lengthFactor * complexityFactor;
    
    return {
      tempo: Math.max(60, Math.min(200, tempo)),
      scale: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
      volume: 0.5,
      isPlaying: false,
    };
  }

  // Play a single DNA base as a note
  playBase(base: DNABase, duration: number = 0.5): void {
    if (!this.audioContext || !this.gainNode) return;
    
    const frequency = this.baseToFreq[base];
    const oscillator = this.audioContext.createOscillator();
    const noteGain = this.audioContext.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    
    noteGain.gain.setValueAtTime(0, this.audioContext.currentTime);
    noteGain.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.01);
    noteGain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
    
    oscillator.connect(noteGain);
    noteGain.connect(this.gainNode);
    
    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  // Play DNA triplet as a chord
  playTriplet(triplet: string, duration: number = 1): void {
    if (!this.audioContext || !this.gainNode || triplet.length !== 3) return;
    
    const oscillators: OscillatorNode[] = [];
    const chordGain = this.audioContext.createGain();
    chordGain.connect(this.gainNode);
    
    // Play each base in the triplet simultaneously
    for (const base of triplet.toUpperCase()) {
      if (base in this.baseToFreq) {
        const oscillator = this.audioContext.createOscillator();
        const noteGain = this.audioContext.createGain();
        
        oscillator.type = 'triangle';
        oscillator.frequency.value = this.baseToFreq[base as DNABase];
        
        noteGain.gain.setValueAtTime(0, this.audioContext.currentTime);
        noteGain.gain.linearRampToValueAtTime(0.05, this.audioContext.currentTime + 0.01);
        noteGain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
        
        oscillator.connect(noteGain);
        noteGain.connect(chordGain);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
        
        oscillators.push(oscillator);
      }
    }
  }

  // Convert sequence to MIDI data
  sequenceToMIDI(sequence: string): MIDINote[] {
    const midiNotes: MIDINote[] = [];
    const audioParams = this.sequenceToAudioParams(sequence);
    const noteLength = 60 / audioParams.tempo; // Quarter note duration
    
    let currentTime = 0;
    
    // Convert individual bases to notes
    for (let i = 0; i < sequence.length; i++) {
      const base = sequence[i].toUpperCase() as DNABase;
      if (base in this.baseToNote) {
        midiNotes.push({
          note: this.baseToNote[base],
          velocity: 80,
          duration: noteLength * 0.8,
          time: currentTime,
        });
        currentTime += noteLength;
      }
    }
    
    // Add triplet chords
    for (let i = 0; i <= sequence.length - 3; i += 3) {
      const triplet = sequence.substring(i, i + 3);
      const chordTime = currentTime + (i / 3) * noteLength * 2;
      
      for (const base of triplet) {
        if (base.toUpperCase() in this.baseToNote) {
          midiNotes.push({
            note: this.baseToNote[base.toUpperCase() as DNABase] + 12, // One octave higher
            velocity: 60,
            duration: noteLength * 2,
            time: chordTime,
          });
        }
      }
    }
    
    this.midiData = midiNotes;
    return midiNotes;
  }

  // Play entire sequence
  async playSequence(sequence: string, onNotePlay?: (base: DNABase, time: number) => void): Promise<void> {
    if (!this.audioContext) await this.initialize();
    if (!this.audioContext) return;
    
    const audioParams = this.sequenceToAudioParams(sequence);
    const noteLength = 60 / audioParams.tempo;
    
    let currentTime = 0;
    
    for (const base of sequence.toUpperCase()) {
      if (base in this.baseToFreq) {
        setTimeout(() => {
          this.playBase(base as DNABase, noteLength * 0.8);
          onNotePlay?.(base as DNABase, currentTime);
        }, currentTime * 1000);
        
        currentTime += noteLength;
      }
    }
    
    // Play triplet chords
    for (let i = 0; i <= sequence.length - 3; i += 3) {
      const triplet = sequence.substring(i, i + 3);
      const chordTime = (sequence.length * noteLength) + (i / 3) * noteLength * 2;
      
      setTimeout(() => {
        this.playTriplet(triplet, noteLength * 2);
      }, chordTime * 1000);
    }
  }

  // Export MIDI data as blob
  exportMIDI(): Blob | null {
    if (this.midiData.length === 0) return null;
    
    // Simple MIDI file creation (simplified format)
    const midiData = this.createMIDIFile(this.midiData);
    return new Blob([midiData], { type: 'audio/midi' });
  }

  private createMIDIFile(_notes: MIDINote[]): Uint8Array {
    // Simplified MIDI file creation
    // This is a basic implementation - for production, consider using a library like 'midi-writer-js'
    const header = new Uint8Array([
      0x4D, 0x54, 0x68, 0x64, // "MThd"
      0x00, 0x00, 0x00, 0x06, // Header length
      0x00, 0x00, // Format type 0
      0x00, 0x01, // One track
      0x00, 0x60, // 96 ticks per quarter note
    ]);
    
    // Track header
    const trackHeader = new Uint8Array([
      0x4D, 0x54, 0x72, 0x6B, // "MTrk"
      0x00, 0x00, 0x00, 0x00, // Track length (will be updated)
    ]);
    
    // For simplicity, return just the header
    // In a full implementation, you'd encode all the notes
    const result = new Uint8Array(header.length + trackHeader.length);
    result.set(header);
    result.set(trackHeader, header.length);
    
    return result;
  }

  // Set master volume
  setVolume(volume: number): void {
    if (this.gainNode) {
      this.gainNode.gain.value = Math.max(0, Math.min(1, volume));
    }
  }

  // Stop all playing notes
  stopAll(): void {
    this.currentNotes.forEach(oscillator => {
      try {
        oscillator.stop();
      } catch (e) {
        // Oscillator might already be stopped
      }
    });
    this.currentNotes.clear();
  }

  // Get audio visualization data
  getVisualizationData(): { frequencies: Uint8Array; waveform: Uint8Array } | null {
    if (!this.audioContext) return null;
    
    // This would require setting up an AnalyserNode
    // For now, return mock data
    return {
      frequencies: new Uint8Array(256),
      waveform: new Uint8Array(1024),
    };
  }
}

// Global audio engine instance
export const audioEngine = new DNAudioEngine();
