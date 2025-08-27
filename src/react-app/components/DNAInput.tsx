import React, { useState } from 'react';
import { Dna, Shuffle, Upload, Play } from 'lucide-react';
import { isValidDNA, generateRandomDNA } from '@/react-app/utils/dnaParser';

interface DNAInputProps {
  onSequenceChange: (sequence: string) => void;
  onStartSimulation: () => void;
  disabled?: boolean;
}

export default function DNAInput({ onSequenceChange, onStartSimulation, disabled }: DNAInputProps) {
  const [sequence, setSequence] = useState('ATGCGTACGTATCGATCGAATGCCTAGCGATCGAATGC');
  const [error, setError] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSequenceChange = (value: string) => {
    setSequence(value.toUpperCase());
    setError('');
    
    if (value && !isValidDNA(value)) {
      setError('Invalid DNA sequence. Only A, T, G, C characters allowed.');
      return;
    }
    
    onSequenceChange(value);
  };

  const handleRandomize = () => {
    const randomSeq = generateRandomDNA(60);
    setSequence(randomSeq);
    setError('');
    onSequenceChange(randomSeq);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      // Simple FASTA parsing - extract sequence after header
      const lines = content.split('\n');
      let extractedSequence = '';
      
      for (const line of lines) {
        if (!line.startsWith('>') && !line.startsWith('#')) {
          extractedSequence += line.trim().replace(/[^ATGC]/gi, '');
        }
      }
      
      if (extractedSequence) {
        handleSequenceChange(extractedSequence);
      } else {
        setError('No valid DNA sequence found in file.');
      }
    };
    
    reader.readAsText(file);
  };

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 space-y-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-blue-500/20 rounded-lg">
          <Dna className="w-5 h-5 text-blue-400" />
        </div>
        <h2 className="text-lg font-semibold text-white">DNA Input</h2>
      </div>

      <div className="space-y-4">
        {/* Text Input */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-300">
              DNA Sequence
            </label>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-xs text-gray-400 hover:text-white transition-colors"
            >
              {isExpanded ? 'Collapse' : 'Expand'}
            </button>
          </div>
          <textarea
            value={sequence}
            onChange={(e) => handleSequenceChange(e.target.value)}
            placeholder="Enter DNA sequence (A, T, G, C only)..."
            className={`w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white font-mono text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
              isExpanded ? 'h-32' : 'h-20'
            }`}
            disabled={disabled}
          />
          {error && (
            <p className="text-red-400 text-sm mt-2">{error}</p>
          )}
        </div>

        {/* Controls */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleRandomize}
            disabled={disabled}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
          >
            <Shuffle className="w-4 h-4" />
            Random
          </button>

          <label className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg cursor-pointer transition-colors">
            <Upload className="w-4 h-4" />
            Upload FASTA
            <input
              type="file"
              accept=".fasta,.fa,.txt"
              onChange={handleFileUpload}
              className="hidden"
              disabled={disabled}
            />
          </label>

          <button
            onClick={onStartSimulation}
            disabled={disabled || !sequence || !!error}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors ml-auto"
          >
            <Play className="w-4 h-4" />
            Generate Art
          </button>
        </div>

        {/* Sequence Info */}
        {sequence && !error && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-700">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-400">
                {sequence.split('A').length - 1}
              </div>
              <div className="text-xs text-gray-400">A (Gravity)</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-teal-400">
                {sequence.split('T').length - 1}
              </div>
              <div className="text-xs text-gray-400">T (Oscillation)</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">
                {sequence.split('G').length - 1}
              </div>
              <div className="text-xs text-gray-400">G (Spin)</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">
                {sequence.split('C').length - 1}
              </div>
              <div className="text-xs text-gray-400">C (Color)</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
