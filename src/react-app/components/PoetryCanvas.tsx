import { useRef, useEffect, useState } from 'react';

interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  color: string;
  age: number;
  maxAge: number;
}

interface PoetryCanvasProps {
  width: number;
  height: number;
  dnaSequence: string;
  physicsParams: any;
  isActive: boolean;
}

export default function PoetryCanvas({ 
  width, 
  height, 
  dnaSequence, 
  physicsParams, 
  isActive 
}: PoetryCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [texts, setTexts] = useState<FloatingText[]>([]);
  const animationRef = useRef<number | undefined>(undefined);
  const lastSpawnRef = useRef<number>(0);

  useEffect(() => {
    if (!isActive || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    const animate = () => {
      if (!ctx || !isActive) return;

      // Clear canvas with fade effect
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, width, height);

      const now = Date.now();
      
      // Spawn new poetry texts
      if (now - lastSpawnRef.current > 2000 && dnaSequence) { // Every 2 seconds
        lastSpawnRef.current = now;
        spawnPoetryText(dnaSequence, physicsParams, width, height, setTexts);
      }

      // Update and render texts
      setTexts(prevTexts => {
        const updatedTexts = prevTexts.map(text => {
          const updatedText = { ...text };
          
          // Update position
          updatedText.x += updatedText.vx;
          updatedText.y += updatedText.vy;
          
          // Apply physics
          updatedText.vy += physicsParams?.gravity * 0.1 || 0.01; // Gravity
          updatedText.vx += Math.sin(updatedText.age * 0.01) * (physicsParams?.oscillation || 0) * 0.1; // Oscillation
          
          // Rotation effect from spin
          const spinEffect = (physicsParams?.spin || 0) * 0.02;
          const centerX = width / 2;
          const centerY = height / 2;
          const dx = updatedText.x - centerX;
          const dy = updatedText.y - centerY;
          updatedText.x = centerX + dx * Math.cos(spinEffect) - dy * Math.sin(spinEffect);
          updatedText.y = centerY + dx * Math.sin(spinEffect) + dy * Math.cos(spinEffect);
          
          // Age and fade
          updatedText.age++;
          updatedText.opacity = Math.max(0, 1 - updatedText.age / updatedText.maxAge);
          
          // Color shift
          const colorShiftAmount = (physicsParams?.colorShift || 0) * updatedText.age * 0.1;
          updatedText.color = shiftHue(updatedText.color, colorShiftAmount);
          
          return updatedText;
        }).filter(text => text.opacity > 0.01 && text.y < height + 100); // Remove faded or off-screen texts

        // Render texts
        for (const text of updatedTexts) {
          renderFloatingText(ctx, text);
        }

        return updatedTexts;
      });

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
        <div>DNA Poetry Generator</div>
        <div className="text-xs text-gray-400">{texts.length} floating texts</div>
      </div>
      
      <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm border border-gray-600 rounded px-3 py-2 text-white text-xs max-w-48">
        <div>A→"ah", T→"tah", G→"gah", C→"kah"</div>
        <div>Codons create word fragments</div>
      </div>
    </div>
  );
}

function spawnPoetryText(
  dnaSequence: string, 
  physicsParams: any, 
  width: number, 
  height: number,
  setTexts: React.Dispatch<React.SetStateAction<FloatingText[]>>
): void {
  const poetry = generatePoetryFromDNA(dnaSequence);
  const words = poetry.split(' ').filter(word => word.length > 0);
  
  // Spawn multiple words
  for (let i = 0; i < Math.min(words.length, 3); i++) {
    const word = words[i];
    if (!word) continue;
    
    const newText: FloatingText = {
      id: `text-${Date.now()}-${i}`,
      text: word,
      x: Math.random() * width,
      y: height + 50, // Start below canvas
      vx: (Math.random() - 0.5) * 2,
      vy: -2 - Math.random() * 3, // Move upward
      size: 16 + Math.random() * 24,
      opacity: 1,
      color: getDNAPoetryColor(word, physicsParams?.colorShift || 0),
      age: 0,
      maxAge: 300 + Math.random() * 200,
    };
    
    setTexts(prev => [...prev, newText]);
  }
}

function generatePoetryFromDNA(dnaSequence: string): string {
  const syllableMap: Record<string, string> = {
    'A': 'ah', 'T': 'tah', 'G': 'gah', 'C': 'kah'
  };
  
  const codonWordMap: Record<string, string[]> = {
    'AAA': ['aura', 'aria', 'alpha'],
    'AAT': ['atom', 'azure', 'autumn'],
    'AAG': ['agile', 'anchor', 'angel'],
    'AAC': ['arctic', 'accent', 'apex'],
    'ATA': ['atlas', 'abyss', 'astro'],
    'ATT': ['attack', 'attune', 'attend'],
    'ATG': ['atrium', 'atomic', 'attach'],
    'ATC': ['attic', 'attract', 'aspect'],
    'AGA': ['again', 'agent', 'agree'],
    'AGT': ['august', 'agony', 'agenda'],
    'AGG': ['aggressive', 'aglow', 'agitate'],
    'AGC': ['magic', 'tragic', 'logic'],
    'ACA': ['academy', 'cascade', 'arcade'],
    'ACT': ['action', 'active', 'actor'],
    'ACG': ['acknowledge', 'acquire', 'across'],
    'ACC': ['accept', 'accord', 'access'],
    'TAA': ['tea', 'tau', 'tidal'],
    'TAT': ['total', 'titan', 'tattoo'],
    'TAG': ['tag', 'tango', 'target'],
    'TAC': ['tact', 'tactic', 'tackle'],
    'TTA': ['theta', 'ultra', 'mantra'],
    'TTT': ['title', 'turtle', 'twitter'],
    'TTG': ['toggle', 'tingle', 'tangle'],
    'TTC': ['twice', 'twist', 'twitch'],
    'TGA': ['toga', 'trigger', 'together'],
    'TGT': ['tight', 'target', 'tonight'],
    'TGG': ['toggle', 'tugboat', 'trigger'],
    'TGC': ['tragic', 'magic', 'logic'],
    'TCA': ['scale', 'trace', 'space'],
    'TCT': ['strict', 'select', 'direct'],
    'TCG': ['bridge', 'charge', 'change'],
    'TCC': ['success', 'process', 'access'],
    'GAA': ['gala', 'gamma', 'galax'],
    'GAT': ['gate', 'gather', 'galaxy'],
    'GAG': ['gage', 'gadget', 'garage'],
    'GAC': ['grace', 'glace', 'place'],
    'GTA': ['guitar', 'gentle', 'gigant'],
    'GTT': ['glitter', 'gutter', 'getter'],
    'GTG': ['going', 'giving', 'getting'],
    'GTC': ['gothic', 'graphic', 'genetic'],
    'GGA': ['giga', 'saga', 'omega'],
    'GGT': ['giant', 'gloat', 'ghost'],
    'GGG': ['giggle', 'google', 'goggle'],
    'GGC': ['magic', 'tragic', 'cosmic'],
    'GCA': ['grace', 'place', 'space'],
    'GCT': ['exact', 'react', 'intact'],
    'GCG': ['going', 'caring', 'racing'],
    'GCC': ['success', 'process', 'access'],
    'CAA': ['saga', 'camera', 'cabana'],
    'CAT': ['cat', 'catch', 'castle'],
    'CAG': ['cage', 'cargo', 'candle'],
    'CAC': ['cache', 'cactus', 'cascade'],
    'CTA': ['crystal', 'central', 'coastal'],
    'CTT': ['cotton', 'current', 'content'],
    'CTG': ['cutting', 'closing', 'creating'],
    'CTC': ['cosmic', 'classic', 'ceramic'],
    'CGA': ['mega', 'omega', 'sigma'],
    'CGT': ['bright', 'eight', 'light'],
    'CGG': ['digging', 'rigging', 'sagging'],
    'CGC': ['magic', 'civic', 'sonic'],
    'CCA': ['circa', 'orca', 'extra'],
    'CCT': ['connect', 'collect', 'correct'],
    'CCG': ['cycling', 'facing', 'placing'],
    'CCC': ['success', 'process', 'princess'],
  };
  
  let poetry = '';
  
  // Process DNA in codons (triplets)
  for (let i = 0; i <= dnaSequence.length - 3; i += 3) {
    const codon = dnaSequence.substring(i, i + 3);
    
    if (codonWordMap[codon]) {
      const words = codonWordMap[codon];
      poetry += words[Math.floor(Math.random() * words.length)] + ' ';
    } else {
      // Fallback to syllable mapping
      const syllables = codon.split('').map(base => syllableMap[base] || '').join('');
      poetry += syllables + ' ';
    }
  }
  
  // Add some random poetic connectors
  const connectors = ['through', 'within', 'beyond', 'across', 'beneath', 'above', 'around', 'inside'];
  if (Math.random() > 0.7) {
    poetry += connectors[Math.floor(Math.random() * connectors.length)] + ' ';
  }
  
  return poetry.trim();
}

function getDNAPoetryColor(word: string, colorShift: number): string {
  // Hash the word to get a consistent color
  let hash = 0;
  for (let i = 0; i < word.length; i++) {
    hash = ((hash << 5) - hash + word.charCodeAt(i)) & 0xffffffff;
  }
  
  const baseHue = Math.abs(hash) % 360;
  const shiftedHue = (baseHue + colorShift * 360) % 360;
  
  return `hsl(${shiftedHue}, 70%, 60%)`;
}

function shiftHue(hslColor: string, shiftAmount: number): string {
  const hueMatch = hslColor.match(/hsl\((\d+),/);
  if (!hueMatch) return hslColor;
  
  const currentHue = parseInt(hueMatch[1]);
  const newHue = (currentHue + shiftAmount) % 360;
  
  return hslColor.replace(/hsl\((\d+),/, `hsl(${Math.floor(newHue)},`);
}

function renderFloatingText(ctx: CanvasRenderingContext2D, text: FloatingText): void {
  ctx.save();
  
  // Set font and style
  ctx.font = `${text.size}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // Create text glow effect
  ctx.shadowColor = text.color;
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  
  // Draw text with opacity
  ctx.fillStyle = text.color.replace(')', `, ${text.opacity})`).replace('hsl', 'hsla');
  ctx.fillText(text.text, text.x, text.y);
  
  // Draw text outline
  ctx.shadowBlur = 0;
  ctx.strokeStyle = `rgba(255, 255, 255, ${text.opacity * 0.3})`;
  ctx.lineWidth = 1;
  ctx.strokeText(text.text, text.x, text.y);
  
  ctx.restore();
}
