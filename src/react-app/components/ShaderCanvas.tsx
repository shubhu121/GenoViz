import { useRef, useEffect } from 'react';

interface ShaderCanvasProps {
  width: number;
  height: number;
  dnaSequence: string;
  physicsParams: any;
  isActive: boolean;
}

export default function ShaderCanvas({ 
  width, 
  height, 
  dnaSequence, 
  physicsParams, 
  isActive 
}: ShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!isActive || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    startTimeRef.current = Date.now();

    const animate = () => {
      if (!ctx || !isActive) return;

      const time = (Date.now() - startTimeRef.current) * 0.001;
      
      // Clear canvas
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // DNA-driven shader simulation using Canvas 2D
      renderDNAShader(ctx, width, height, dnaSequence, physicsParams, time);

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, width, height, dnaSequence, physicsParams]);

  return (
    <div className="relative bg-black rounded-xl overflow-hidden border border-gray-700">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="block w-full h-full"
      />
      
      <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm border border-gray-600 rounded px-3 py-2 text-white text-sm">
        <div>DNA Shader Effects</div>
        <div className="text-xs text-gray-400">{dnaSequence.length} bases</div>
      </div>
    </div>
  );
}

function renderDNAShader(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  dnaSequence: string,
  physicsParams: any,
  time: number
) {
  const centerX = width / 2;
  const centerY = height / 2;
  
  // Create color palette from DNA
  const colorPalette = dnaSequence.split('').map((base, index) => {
    const baseHueMap: Record<string, number> = { A: 0, T: 90, G: 180, C: 270 };
    const baseHue = baseHueMap[base] || 0;
    const colorShift = physicsParams?.colorShift * 360 * time;
    return (baseHue + colorShift + index * 10) % 360;
  });

  // Render DNA-driven effects
  for (let i = 0; i < dnaSequence.length; i++) {
    const base = dnaSequence[i];
    const progress = i / dnaSequence.length;
    
    // Position based on DNA sequence
    const angle = progress * Math.PI * 2 + time * physicsParams?.spin * 2;
    const radius = (centerY * 0.8) * (1 + Math.sin(time * physicsParams?.oscillation * 5 + progress * 10) * 0.3);
    
    const x = centerX + Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius;
    
    // Color based on DNA base
    const hue = colorPalette[i];
    const saturation = 70 + physicsParams?.gravity * 30;
    const lightness = 50 + Math.sin(time * 2 + progress * 5) * 20;
    
    // Size influenced by physics
    const baseSize = 10 + physicsParams?.gravity * 20;
    const pulseSize = baseSize * (1 + Math.sin(time * 3 + progress * 8) * 0.5);
    
    // Draw distorted circles with glow
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, pulseSize * 3);
    gradient.addColorStop(0, `hsla(${hue}, ${saturation}%, ${lightness}%, 0.8)`);
    gradient.addColorStop(0.5, `hsla(${hue}, ${saturation}%, ${lightness}%, 0.4)`);
    gradient.addColorStop(1, `hsla(${hue}, ${saturation}%, ${lightness}%, 0)`);
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, pulseSize * 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Core particle
    ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    ctx.beginPath();
    ctx.arc(x, y, pulseSize, 0, Math.PI * 2);
    ctx.fill();
    
    // Wave distortion effects
    if (base === 'T' || base === 'G') {
      const waveLength = 50 + physicsParams?.oscillation * 100;
      const waveAmplitude = 20 + physicsParams?.gravity * 30;
      
      ctx.strokeStyle = `hsla(${hue}, ${saturation}%, ${lightness}%, 0.3)`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      for (let w = 0; w < width; w += 5) {
        const waveY = y + Math.sin(w / waveLength + time * 2 + progress * 5) * waveAmplitude;
        if (w === 0) {
          ctx.moveTo(w, waveY);
        } else {
          ctx.lineTo(w, waveY);
        }
      }
      ctx.stroke();
    }
    
    // Fractal-like branching for C and G bases
    if (base === 'C' || base === 'G') {
      const branchCount = 3 + Math.floor(physicsParams?.spin * 5);
      
      for (let b = 0; b < branchCount; b++) {
        const branchAngle = (b / branchCount) * Math.PI * 2 + time + progress;
        const branchLength = 30 + physicsParams?.colorShift * 50;
        
        const endX = x + Math.cos(branchAngle) * branchLength;
        const endY = y + Math.sin(branchAngle) * branchLength;
        
        ctx.strokeStyle = `hsla(${hue}, ${saturation}%, ${lightness}%, 0.5)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        
        // End points
        ctx.fillStyle = `hsla(${hue}, ${saturation}%, ${lightness}%, 0.7)`;
        ctx.beginPath();
        ctx.arc(endX, endY, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  
  // Add DNA-based screen overlay
  const overlayAlpha = Math.sin(time * physicsParams?.oscillation * 2) * 0.1 + 0.1;
  const overlayHue = (time * physicsParams?.colorShift * 60) % 360;
  
  ctx.fillStyle = `hsla(${overlayHue}, 50%, 50%, ${overlayAlpha})`;
  ctx.fillRect(0, 0, width, height);
}
