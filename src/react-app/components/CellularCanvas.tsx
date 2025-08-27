import { useRef, useEffect, useState } from 'react';

interface Cell {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  health: number;
  generation: number;
  color: string;
  rule: string;
  age: number;
}

interface CellularCanvasProps {
  width: number;
  height: number;
  dnaSequence: string;
  physicsParams: any;
  tripletRules: any[];
  isActive: boolean;
}

export default function CellularCanvas({ 
  width, 
  height, 
  dnaSequence, 
  physicsParams, 
  tripletRules: _tripletRules,
  isActive 
}: CellularCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cells, setCells] = useState<Cell[]>([]);
  const animationRef = useRef<number | undefined>(undefined);

  // Initialize cells from DNA
  useEffect(() => {
    if (!isActive || !dnaSequence) return;

    const initialCells: Cell[] = [];
    const codons = [];
    
    // Extract codons (triplets)
    for (let i = 0; i <= dnaSequence.length - 3; i += 3) {
      codons.push(dnaSequence.substring(i, i + 3));
    }

    // Create cells from codons
    codons.forEach((codon, index) => {
      initialCells.push({
        id: `cell-${index}`,
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        size: 5 + Math.random() * 10,
        health: 100,
        generation: 0,
        color: getCodonColor(codon),
        rule: getCodonRule(codon),
        age: 0,
      });
    });

    setCells(initialCells);
  }, [isActive, dnaSequence, width, height]);

  // Animation loop
  useEffect(() => {
    if (!isActive || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    const animate = () => {
      if (!ctx || !isActive) return;

      // Clear canvas
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, width, height);

      setCells(prevCells => {
        let newCells = [...prevCells];

        // Update each cell
        newCells = newCells.map(cell => {
          const updatedCell = { ...cell };
          
          // Age the cell
          updatedCell.age++;
          
          // Move cell
          updatedCell.x += updatedCell.vx;
          updatedCell.y += updatedCell.vy;
          
          // Boundary conditions
          if (updatedCell.x < 0 || updatedCell.x > width) updatedCell.vx *= -1;
          if (updatedCell.y < 0 || updatedCell.y > height) updatedCell.vy *= -1;
          updatedCell.x = Math.max(0, Math.min(width, updatedCell.x));
          updatedCell.y = Math.max(0, Math.min(height, updatedCell.y));
          
          // Apply cellular rules
          applyCellularRule(updatedCell, newCells, physicsParams);
          
          return updatedCell;
        });

        // Cell interactions
        newCells = processCellInteractions(newCells, physicsParams);
        
        // Remove dead cells
        newCells = newCells.filter(cell => cell.health > 0);
        
        // Limit cell count
        if (newCells.length > 100) {
          newCells = newCells.slice(0, 100);
        }

        // Render cells
        renderCells(ctx, newCells);

        return newCells;
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, width, height, physicsParams]);

  return (
    <div className="relative bg-black rounded-xl overflow-hidden border border-gray-700">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="block w-full h-full"
      />
      
      <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm border border-gray-600 rounded px-3 py-2 text-white text-sm">
        <div>Cellular Automata</div>
        <div className="text-xs text-gray-400">{cells.length} cells</div>
      </div>
    </div>
  );
}

function getCodonColor(codon: string): string {
  const colorMap: Record<string, number> = {
    'AAA': 0, 'AAT': 30, 'AAG': 60, 'AAC': 90,
    'ATA': 120, 'ATT': 150, 'ATG': 180, 'ATC': 210,
    'AGA': 240, 'AGT': 270, 'AGG': 300, 'AGC': 330,
    'ACA': 20, 'ACT': 50, 'ACG': 80, 'ACC': 110,
    'TAA': 140, 'TAT': 170, 'TAG': 200, 'TAC': 230,
    'TTA': 260, 'TTT': 290, 'TTG': 320, 'TTC': 350,
    'TGA': 10, 'TGT': 40, 'TGG': 70, 'TGC': 100,
    'TCA': 130, 'TCT': 160, 'TCG': 190, 'TCC': 220,
    'GAA': 250, 'GAT': 280, 'GAG': 310, 'GAC': 340,
    'GTA': 15, 'GTT': 45, 'GTG': 75, 'GTC': 105,
    'GGA': 135, 'GGT': 165, 'GGG': 195, 'GGC': 225,
    'GCA': 255, 'GCT': 285, 'GCG': 315, 'GCC': 345,
    'CAA': 25, 'CAT': 55, 'CAG': 85, 'CAC': 115,
    'CTA': 145, 'CTT': 175, 'CTG': 205, 'CTC': 235,
    'CGA': 265, 'CGT': 295, 'CGG': 325, 'CGC': 355,
    'CCA': 35, 'CCT': 65, 'CCG': 95, 'CCC': 125,
  };
  
  const hue = colorMap[codon] || Math.random() * 360;
  return `hsl(${hue}, 70%, 60%)`;
}

function getCodonRule(codon: string): string {
  const ruleMap: Record<string, string> = {
    'AAA': 'divide', 'AAT': 'hunt', 'AAG': 'flee', 'AAC': 'rest',
    'ATA': 'migrate', 'ATT': 'divide', 'ATG': 'hunt', 'ATC': 'flee',
    'AGA': 'rest', 'AGT': 'migrate', 'AGG': 'divide', 'AGC': 'hunt',
    'ACA': 'flee', 'ACT': 'rest', 'ACG': 'migrate', 'ACC': 'divide',
    'TAA': 'hunt', 'TAT': 'flee', 'TAG': 'rest', 'TAC': 'migrate',
    'TTA': 'divide', 'TTT': 'hunt', 'TTG': 'flee', 'TTC': 'rest',
    'TGA': 'migrate', 'TGT': 'divide', 'TGG': 'hunt', 'TGC': 'flee',
    'TCA': 'rest', 'TCT': 'migrate', 'TCG': 'divide', 'TCC': 'hunt',
    'GAA': 'flee', 'GAT': 'rest', 'GAG': 'migrate', 'GAC': 'divide',
    'GTA': 'hunt', 'GTT': 'flee', 'GTG': 'rest', 'GTC': 'migrate',
    'GGA': 'divide', 'GGT': 'hunt', 'GGG': 'flee', 'GGC': 'rest',
    'GCA': 'migrate', 'GCT': 'divide', 'GCG': 'hunt', 'GCC': 'flee',
    'CAA': 'rest', 'CAT': 'migrate', 'CAG': 'divide', 'CAC': 'hunt',
    'CTA': 'flee', 'CTT': 'rest', 'CTG': 'migrate', 'CTC': 'divide',
    'CGA': 'hunt', 'CGT': 'flee', 'CGG': 'rest', 'CGC': 'migrate',
    'CCA': 'divide', 'CCT': 'hunt', 'CCG': 'flee', 'CCC': 'rest',
  };
  
  return ruleMap[codon] || 'rest';
}

function applyCellularRule(cell: Cell, _allCells: Cell[], physicsParams: any): void {
  switch (cell.rule) {
    case 'divide':
      if (cell.age % 60 === 0 && cell.health > 50) {
        cell.health -= 25; // Division costs energy
      }
      break;
      
    case 'hunt':
      cell.size = Math.min(cell.size + 0.1, 20);
      cell.vx += (Math.random() - 0.5) * physicsParams?.gravity * 2;
      cell.vy += (Math.random() - 0.5) * physicsParams?.gravity * 2;
      break;
      
    case 'flee':
      cell.vx += (Math.random() - 0.5) * physicsParams?.oscillation * 4;
      cell.vy += (Math.random() - 0.5) * physicsParams?.oscillation * 4;
      cell.size = Math.max(cell.size - 0.05, 3);
      break;
      
    case 'rest':
      cell.health = Math.min(cell.health + 0.5, 100);
      cell.vx *= 0.95;
      cell.vy *= 0.95;
      break;
      
    case 'migrate':
      const angle = cell.age * physicsParams?.spin * 0.1;
      cell.vx += Math.cos(angle) * 0.1;
      cell.vy += Math.sin(angle) * 0.1;
      break;
  }
  
  // Apply general physics
  cell.vx *= 0.99; // Friction
  cell.vy *= 0.99;
  
  // Health decay
  cell.health -= 0.1;
}

function processCellInteractions(cells: Cell[], _physicsParams: any): Cell[] {
  const newCells = [...cells];
  
  for (let i = 0; i < cells.length; i++) {
    const cell1 = cells[i];
    
    for (let j = i + 1; j < cells.length; j++) {
      const cell2 = cells[j];
      
      const dx = cell2.x - cell1.x;
      const dy = cell2.y - cell1.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < cell1.size + cell2.size) {
        // Collision detected
        if (cell1.rule === 'hunt' && cell2.rule === 'flee') {
          // Hunter catches prey
          cell1.health += 20;
          cell1.size += 1;
          cell2.health -= 30;
        } else if (cell1.rule === 'divide' && cell2.rule === 'divide' && cell1.health > 60 && cell2.health > 60) {
          // Reproduction
          if (newCells.length < 80) {
            newCells.push({
              id: `cell-${Date.now()}-${Math.random()}`,
              x: (cell1.x + cell2.x) / 2,
              y: (cell1.y + cell2.y) / 2,
              vx: (Math.random() - 0.5) * 2,
              vy: (Math.random() - 0.5) * 2,
              size: Math.min(cell1.size, cell2.size),
              health: 50,
              generation: Math.max(cell1.generation, cell2.generation) + 1,
              color: cell1.generation > cell2.generation ? cell1.color : cell2.color,
              rule: Math.random() > 0.5 ? cell1.rule : cell2.rule,
              age: 0,
            });
            
            cell1.health -= 20;
            cell2.health -= 20;
          }
        } else {
          // Simple collision response
          const force = 2;
          cell1.vx -= (dx / distance) * force;
          cell1.vy -= (dy / distance) * force;
          cell2.vx += (dx / distance) * force;
          cell2.vy += (dy / distance) * force;
        }
      }
    }
  }
  
  return newCells;
}

function renderCells(ctx: CanvasRenderingContext2D, cells: Cell[]): void {
  for (const cell of cells) {
    // Draw cell body
    const gradient = ctx.createRadialGradient(
      cell.x, cell.y, 0,
      cell.x, cell.y, cell.size * 2
    );
    gradient.addColorStop(0, cell.color);
    gradient.addColorStop(1, cell.color.replace(')', ', 0)').replace('hsl', 'hsla'));
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(cell.x, cell.y, cell.size * 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw cell core
    ctx.fillStyle = cell.color;
    ctx.beginPath();
    ctx.arc(cell.x, cell.y, cell.size, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw health indicator
    const healthRatio = cell.health / 100;
    ctx.fillStyle = `hsl(${healthRatio * 120}, 100%, 50%)`;
    ctx.fillRect(cell.x - cell.size, cell.y - cell.size - 5, cell.size * 2 * healthRatio, 2);
    
    // Draw generation indicator
    if (cell.generation > 0) {
      ctx.fillStyle = 'white';
      ctx.font = '8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(cell.generation.toString(), cell.x, cell.y + cell.size + 10);
    }
  }
}
