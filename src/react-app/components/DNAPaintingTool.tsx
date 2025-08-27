import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Brush, Trash2, Dna } from 'lucide-react';
import { DNABase } from '@/shared/types';

interface DNAPaintingToolProps {
  onDNAGenerated: (sequence: string) => void;
  width?: number;
  height?: number;
}

interface Stroke {
  points: { x: number; y: number; timestamp: number }[];
  color: string;
  base: DNABase;
}

export default function DNAPaintingTool({ 
  onDNAGenerated, 
  width = 800, 
  height = 450 
}: DNAPaintingToolProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [currentBrush, setCurrentBrush] = useState<DNABase>('A');
  const [brushSize, setBrushSize] = useState(3);

  // Base to color mapping
  const baseColors: Record<DNABase, string> = {
    'A': '#FF6B6B', // Red
    'T': '#4ECDC4', // Teal
    'G': '#45B7D1', // Blue
    'C': '#96CEB4', // Green
  };

  // Setup canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = width;
    canvas.height = height;

    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    // Redraw all strokes
    for (const stroke of strokes) {
      drawStroke(ctx, stroke);
    }
  }, [width, height, strokes]);

  // Draw a stroke on the canvas
  const drawStroke = (ctx: CanvasRenderingContext2D, stroke: Stroke) => {
    if (stroke.points.length < 2) return;

    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = brushSize * 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Add glow effect
    ctx.shadowColor = stroke.color;
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x, stroke.points[0].y);

    for (let i = 1; i < stroke.points.length; i++) {
      ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
    }

    ctx.stroke();
    ctx.shadowBlur = 0;
  };

  // Get mouse/touch position relative to canvas
  const getEventPos = (event: React.MouseEvent | React.TouchEvent): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ('touches' in event) {
      const touch = event.touches[0] || event.changedTouches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    } else {
      return {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY,
      };
    }
  };

  // Start drawing
  const startDrawing = (event: React.MouseEvent | React.TouchEvent) => {
    event.preventDefault();
    setIsDrawing(true);

    const pos = getEventPos(event);
    const newStroke: Stroke = {
      points: [{ ...pos, timestamp: Date.now() }],
      color: baseColors[currentBrush],
      base: currentBrush,
    };

    setStrokes(prev => [...prev, newStroke]);
  };

  // Continue drawing
  const continueDrawing = (event: React.MouseEvent | React.TouchEvent) => {
    event.preventDefault();
    if (!isDrawing) return;

    const pos = getEventPos(event);
    
    setStrokes(prev => {
      const updated = [...prev];
      const currentStroke = updated[updated.length - 1];
      if (currentStroke) {
        currentStroke.points.push({ ...pos, timestamp: Date.now() });
      }
      return updated;
    });
  };

  // Stop drawing
  const stopDrawing = (event?: React.MouseEvent | React.TouchEvent) => {
    if (event) event.preventDefault();
    setIsDrawing(false);
  };

  // Clear canvas
  const clearCanvas = () => {
    setStrokes([]);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, width, height);
      }
    }
  };

  // Convert strokes to DNA sequence
  const generateDNAFromStrokes = useCallback(() => {
    if (strokes.length === 0) return;

    let dnaSequence = '';

    for (const stroke of strokes) {
      // Convert stroke characteristics to DNA bases
      const strokeLength = stroke.points.length;
      const velocities: number[] = [];

      // Calculate velocities between points
      for (let i = 1; i < stroke.points.length; i++) {
        const prev = stroke.points[i - 1];
        const curr = stroke.points[i];
        const dx = curr.x - prev.x;
        const dy = curr.y - prev.y;
        const dt = curr.timestamp - prev.timestamp;
        const velocity = dt > 0 ? Math.sqrt(dx * dx + dy * dy) / dt : 0;
        velocities.push(velocity);
      }

      // Add base for stroke start
      dnaSequence += stroke.base;

      // Add bases based on stroke characteristics
      for (let i = 0; i < Math.min(strokeLength - 1, 20); i++) {
        const velocity = velocities[i] || 0;
        const point = stroke.points[i + 1];

        // Choose base based on position and velocity
        let base: DNABase;
        
        if (velocity > 5) {
          base = 'T'; // Fast movements = Thymine (oscillation)
        } else if (point.y < height / 3) {
          base = 'A'; // Top area = Adenine (gravity)
        } else if (point.x > width * 2 / 3) {
          base = 'G'; // Right area = Guanine (spin)
        } else {
          base = 'C'; // Default = Cytosine (color)
        }

        dnaSequence += base;
      }
    }

    // Ensure minimum length
    while (dnaSequence.length < 20) {
      dnaSequence += ['A', 'T', 'G', 'C'][Math.floor(Math.random() * 4)];
    }

    onDNAGenerated(dnaSequence);
  }, [strokes, height, width, onDNAGenerated]);

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-pink-500/20 rounded-lg">
            <Brush className="w-5 h-5 text-pink-400" />
          </div>
          <h2 className="text-lg font-semibold text-white">DNA Painting Tool</h2>
        </div>
        
        <div className="flex gap-2 text-sm">
          <button 
            onClick={clearCanvas}
            className="flex items-center gap-1 px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
          <button 
            onClick={generateDNAFromStrokes}
            disabled={strokes.length === 0}
            className="flex items-center gap-1 px-3 py-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded transition-colors"
          >
            <Dna className="w-3 h-3" />
            Generate DNA
          </button>
        </div>
      </div>

      {/* Brush Controls */}
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Brush:</span>
          <div className="flex gap-1">
            {(Object.keys(baseColors) as DNABase[]).map((base) => (
              <button
                key={base}
                onClick={() => setCurrentBrush(base)}
                className={`w-8 h-8 rounded-full border-2 transition-all ${
                  currentBrush === base 
                    ? 'border-white scale-110' 
                    : 'border-gray-600 hover:border-gray-400'
                }`}
                style={{ backgroundColor: baseColors[base] }}
                title={`${base} base`}
              >
                <span className="sr-only">{base}</span>
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Size:</span>
          <input
            type="range"
            min="1"
            max="10"
            value={brushSize}
            onChange={(e) => setBrushSize(parseInt(e.target.value))}
            className="w-20 h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-sm text-gray-400">{brushSize}px</span>
        </div>
      </div>
      
      {/* Canvas */}
      <div className="aspect-video w-full bg-black rounded-lg border border-gray-600 relative overflow-hidden">
        <canvas
          ref={canvasRef}
          className="w-full h-full cursor-crosshair touch-none"
          width={width}
          height={height}
          onMouseDown={startDrawing}
          onMouseMove={continueDrawing}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={continueDrawing}
          onTouchEnd={stopDrawing}
        />
        
        <div className="absolute bottom-2 left-2 text-xs text-gray-400">
          Draw strokes to create DNA sequences • {strokes.length} strokes
        </div>
        
        {strokes.length > 0 && (
          <div className="absolute bottom-2 right-2 text-xs text-gray-400">
            Current brush: <span style={{ color: baseColors[currentBrush] }}>{currentBrush}</span>
          </div>
        )}
      </div>
      
      {/* Base Legend */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-red-400 rounded-full flex-shrink-0"></div>
          <span className="text-gray-300">A = Gravity</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-teal-400 rounded-full flex-shrink-0"></div>
          <span className="text-gray-300">T = Fast Motion</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0"></div>
          <span className="text-gray-300">G = Right Side</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0"></div>
          <span className="text-gray-300">C = Default</span>
        </div>
      </div>
    </div>
  );
}
