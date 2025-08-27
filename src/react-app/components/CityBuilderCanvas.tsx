import { useRef, useEffect } from 'react';

interface Building {
  x: number;
  y: number;
  width: number;
  height: number;
  depth: number;
  color: string;
  type: string;
}

interface CityBuilderCanvasProps {
  width: number;
  height: number;
  dnaSequence: string;
  physicsParams: any;
  isActive: boolean;
}

export default function CityBuilderCanvas({ 
  width, 
  height, 
  dnaSequence, 
  physicsParams, 
  isActive 
}: CityBuilderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const buildingsRef = useRef<Building[]>([]);

  useEffect(() => {
    if (!isActive || !dnaSequence) return;
    
    // Generate city from DNA
    buildingsRef.current = generateCityFromDNA(dnaSequence, physicsParams, width, height);
  }, [isActive, dnaSequence, physicsParams, width, height]);

  useEffect(() => {
    if (!isActive || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    let angle = 0;

    const animate = () => {
      if (!ctx || !isActive) return;

      // Clear canvas
      ctx.fillStyle = '#000011';
      ctx.fillRect(0, 0, width, height);

      // Rotate city view
      angle += physicsParams?.spin * 0.01 || 0.001;
      
      // Render 3D city
      render3DCity(ctx, buildingsRef.current, width, height, angle, physicsParams);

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
        <div>DNA City Builder</div>
        <div className="text-xs text-gray-400">{buildingsRef.current.length} buildings</div>
      </div>
      
      <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm border border-gray-600 rounded px-3 py-2 text-white text-xs">
        <div>Gravity: Building Heights</div>
        <div>Oscillation: Street Layout</div>
        <div>Spin: Architecture Style</div>
        <div>Color: Building Materials</div>
      </div>
    </div>
  );
}

function generateCityFromDNA(dnaSequence: string, physicsParams: any, width: number, height: number): Building[] {
  const buildings: Building[] = [];
  const gridSize = 40;
  const citySize = Math.min(width, height) * 0.8;
  const centerX = width / 2;
  const centerY = height / 2;
  
  // Process DNA in chunks for city generation
  for (let i = 0; i < dnaSequence.length - 3; i += 4) {
    const quad = dnaSequence.substring(i, i + 4);
    if (quad.length < 4) continue;
    
    // Determine building properties from DNA
    const baseHeight = physicsParams?.gravity * 200 + 20;
    const heightVariation = getBaseValue(quad[0]) * 100;
    const widthFactor = getBaseValue(quad[1]) * 0.8 + 0.2;
    const depthFactor = getBaseValue(quad[2]) * 0.8 + 0.2;
    
    // Position in grid
    const gridX = (i / 4) % 10;
    const gridY = Math.floor((i / 4) / 10) % 10;
    
    const buildingX = centerX - citySize/2 + (gridX * gridSize) + (Math.random() - 0.5) * 20;
    const buildingY = centerY - citySize/2 + (gridY * gridSize) + (Math.random() - 0.5) * 20;
    
    // Skip if building would be outside canvas
    if (buildingX < 0 || buildingX > width || buildingY < 0 || buildingY > height) continue;
    
    const building: Building = {
      x: buildingX,
      y: buildingY,
      width: gridSize * widthFactor,
      height: baseHeight + heightVariation,
      depth: gridSize * depthFactor,
      color: getDNAColor(quad[3], physicsParams?.colorShift || 0),
      type: getBuildingType(quad),
    };
    
    buildings.push(building);
  }
  
  return buildings;
}

function getBaseValue(base: string): number {
  const values = { 'A': 0.25, 'T': 0.5, 'G': 0.75, 'C': 1.0 };
  return values[base as keyof typeof values] || 0.5;
}

function getDNAColor(base: string, colorShift: number): string {
  const baseColors = {
    'A': 0,   // Red
    'T': 90,  // Green
    'G': 180, // Blue
    'C': 270, // Purple
  };
  
  const hue = (baseColors[base as keyof typeof baseColors] + colorShift * 360) % 360;
  return `hsl(${hue}, 60%, 50%)`;
}

function getBuildingType(quad: string): string {
  const hash = quad.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const types = ['residential', 'commercial', 'industrial', 'office', 'mixed'];
  return types[hash % types.length];
}

function render3DCity(
  ctx: CanvasRenderingContext2D, 
  buildings: Building[], 
  width: number, 
  height: number, 
  angle: number,
  physicsParams: any
): void {
  const centerX = width / 2;
  const centerY = height / 2;
  const perspective = 300;
  
  // Sort buildings by depth for proper 3D rendering
  const sortedBuildings = buildings
    .map(building => {
      // Rotate building position
      const rotatedX = Math.cos(angle) * (building.x - centerX) - Math.sin(angle) * (building.y - centerY);
      const rotatedY = Math.sin(angle) * (building.x - centerX) + Math.cos(angle) * (building.y - centerY);
      
      return {
        ...building,
        rotatedX: rotatedX + centerX,
        rotatedY: rotatedY + centerY,
        distance: Math.sqrt(rotatedX * rotatedX + rotatedY * rotatedY),
      };
    })
    .sort((a, b) => b.distance - a.distance);
  
  // Draw ground grid
  drawGrid(ctx, width, height, angle, centerX, centerY);
  
  // Draw buildings
  for (const building of sortedBuildings) {
    draw3DBuilding(ctx, building, perspective, physicsParams);
  }
  
  // Draw atmosphere effects
  drawAtmosphere(ctx, width, height, physicsParams);
}

function drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number, angle: number, centerX: number, centerY: number): void {
  ctx.strokeStyle = 'rgba(0, 100, 200, 0.2)';
  ctx.lineWidth = 1;
  
  const gridSpacing = 40;
  const gridSize = Math.min(width, height);
  
  for (let i = -gridSize; i <= gridSize; i += gridSpacing) {
    // Horizontal lines
    const x1 = centerX + Math.cos(angle) * (-gridSize) - Math.sin(angle) * i;
    const y1 = centerY + Math.sin(angle) * (-gridSize) + Math.cos(angle) * i;
    const x2 = centerX + Math.cos(angle) * gridSize - Math.sin(angle) * i;
    const y2 = centerY + Math.sin(angle) * gridSize + Math.cos(angle) * i;
    
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    
    // Vertical lines
    const x3 = centerX + Math.cos(angle) * i - Math.sin(angle) * (-gridSize);
    const y3 = centerY + Math.sin(angle) * i + Math.cos(angle) * (-gridSize);
    const x4 = centerX + Math.cos(angle) * i - Math.sin(angle) * gridSize;
    const y4 = centerY + Math.sin(angle) * i + Math.cos(angle) * gridSize;
    
    ctx.beginPath();
    ctx.moveTo(x3, y3);
    ctx.lineTo(x4, y4);
    ctx.stroke();
  }
}

function draw3DBuilding(ctx: CanvasRenderingContext2D, building: any, perspective: number, physicsParams: any): void {
  const { rotatedX, rotatedY, width: bWidth, height: bHeight, depth, color, distance } = building;
  
  // Apply perspective
  const scale = perspective / (perspective + distance * 0.5);
  const screenX = rotatedX * scale + (1 - scale) * ctx.canvas.width / 2;
  const screenY = rotatedY * scale + (1 - scale) * ctx.canvas.height / 2;
  
  const scaledWidth = bWidth * scale;
  const scaledDepth = depth * scale;
  const scaledHeight = bHeight * scale;
  
  // Building base (ground level)
  const baseX = screenX - scaledWidth / 2;
  const baseY = screenY - scaledDepth / 2;
  
  // Draw building shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fillRect(baseX + scaledHeight * 0.3, baseY + scaledHeight * 0.3, scaledWidth, scaledDepth);
  
  // Draw building faces
  // Front face
  ctx.fillStyle = color;
  ctx.fillRect(baseX, baseY, scaledWidth, scaledHeight);
  
  // Right face (darker)
  const rightColor = color.replace(/hsl\((\d+),/, 'hsl($1,').replace(/(\d+)%\)/, (_match: string, lightness: string) => {
    return (parseInt(lightness) * 0.7) + '%)';
  });
  
  ctx.fillStyle = rightColor;
  ctx.beginPath();
  ctx.moveTo(baseX + scaledWidth, baseY);
  ctx.lineTo(baseX + scaledWidth + scaledDepth * 0.5, baseY - scaledDepth * 0.5);
  ctx.lineTo(baseX + scaledWidth + scaledDepth * 0.5, baseY - scaledDepth * 0.5 + scaledHeight);
  ctx.lineTo(baseX + scaledWidth, baseY + scaledHeight);
  ctx.closePath();
  ctx.fill();
  
  // Top face (lighter)
  const topColor = color.replace(/(\d+)%\)/, (_match: string, lightness: string) => {
    return Math.min(parseInt(lightness) * 1.2, 90) + '%)';
  });
  
  ctx.fillStyle = topColor;
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.lineTo(baseX + scaledDepth * 0.5, baseY - scaledDepth * 0.5);
  ctx.lineTo(baseX + scaledWidth + scaledDepth * 0.5, baseY - scaledDepth * 0.5);
  ctx.lineTo(baseX + scaledWidth, baseY);
  ctx.closePath();
  ctx.fill();
  
  // Add building details based on DNA
  if (building.type === 'office') {
    // Windows
    ctx.fillStyle = 'rgba(255, 255, 100, 0.8)';
    for (let i = 2; i < scaledHeight - 5; i += 8) {
      for (let j = 2; j < scaledWidth - 5; j += 6) {
        ctx.fillRect(baseX + j, baseY + i, 3, 4);
      }
    }
  } else if (building.type === 'residential') {
    // Balconies
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    for (let i = 10; i < scaledHeight - 5; i += 15) {
      ctx.strokeRect(baseX + scaledWidth - 2, baseY + i, 4, 3);
    }
  }
  
  // Add glow effect for night time
  if (physicsParams?.oscillation > 0.3) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(baseX, baseY, scaledWidth, scaledHeight);
    ctx.shadowBlur = 0;
  }
}

function drawAtmosphere(ctx: CanvasRenderingContext2D, width: number, height: number, physicsParams: any): void {
  // Add atmospheric fog
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, 'rgba(0, 0, 50, 0)');
  gradient.addColorStop(1, `rgba(0, 0, 50, ${physicsParams?.gravity * 0.3})`);
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  
  // Add stars
  if (physicsParams?.colorShift > 0.2) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let i = 0; i < 50; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height * 0.4;
      ctx.beginPath();
      ctx.arc(x, y, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
