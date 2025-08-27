import { Particle, PhysicsParams, TripletRule } from '@/shared/types';

// Base visual engine interface
export interface VisualEngine {
  update(particles: Particle[], params: PhysicsParams, rules: TripletRule[], deltaTime: number): void;
  render(ctx: CanvasRenderingContext2D, particles: Particle[]): void;
  initialize(particles: Particle[], width: number, height: number): void;
}

// Fractal Growth Engine
export class FractalEngine implements VisualEngine {
  private branches: FractalBranch[] = [];
  
  initialize(_particles: Particle[], _width: number, _height: number): void {
    this.branches = [];
    
    // Create initial branches based on particles
    for (let i = 0; i < Math.min(_particles.length, 5); i++) {
      const particle = _particles[i];
      this.branches.push({
        x: particle.x,
        y: particle.y,
        angle: Math.random() * Math.PI * 2,
        length: 20,
        width: 3,
        generation: 0,
        maxGeneration: 6,
        color: particle.color,
        alpha: 1,
        children: [],
      });
    }
  }
  
  update(_particles: Particle[], params: PhysicsParams, _rules: TripletRule[], _deltaTime: number): void {
    // Grow fractal branches based on DNA parameters
    const growthRate = params.oscillation * 2;
    const branchingAngle = params.spin * Math.PI;
    const maxDepth = Math.floor(params.gravity * 10) + 3;
    
    this.growBranches(this.branches, growthRate, branchingAngle, maxDepth);
    
    // Update branch alpha based on age
    this.updateBranchAlpha(this.branches, _deltaTime);
  }
  
  private growBranches(branches: FractalBranch[], growthRate: number, branchingAngle: number, maxDepth: number): void {
    for (const branch of branches) {
      if (branch.generation < maxDepth && Math.random() < growthRate * 0.01) {
        // Create new child branches
        if (branch.children.length < 2) {
          const angleOffset = (Math.random() - 0.5) * branchingAngle;
          const newAngle = branch.angle + angleOffset;
          
          const endX = branch.x + Math.cos(branch.angle) * branch.length;
          const endY = branch.y + Math.sin(branch.angle) * branch.length;
          
          branch.children.push({
            x: endX,
            y: endY,
            angle: newAngle,
            length: branch.length * 0.7,
            width: branch.width * 0.8,
            generation: branch.generation + 1,
            maxGeneration: maxDepth,
            color: branch.color,
            alpha: branch.alpha * 0.9,
            children: [],
          });
        }
      }
      
      if (branch.children.length > 0) {
        this.growBranches(branch.children, growthRate, branchingAngle, maxDepth);
      }
    }
  }
  
  private updateBranchAlpha(branches: FractalBranch[], _deltaTime: number): void {
    for (const branch of branches) {
      branch.alpha = Math.max(0.1, branch.alpha * 0.9995);
      this.updateBranchAlpha(branch.children, _deltaTime);
    }
  }
  
  render(ctx: CanvasRenderingContext2D, _particles: Particle[]): void {
    this.renderBranches(ctx, this.branches);
  }
  
  private renderBranches(ctx: CanvasRenderingContext2D, branches: FractalBranch[]): void {
    for (const branch of branches) {
      const endX = branch.x + Math.cos(branch.angle) * branch.length;
      const endY = branch.y + Math.sin(branch.angle) * branch.length;
      
      // Draw branch with glow
      ctx.strokeStyle = branch.color.replace(')', `, ${branch.alpha})`).replace('hsl', 'hsla');
      ctx.lineWidth = branch.width;
      ctx.lineCap = 'round';
      
      // Glow effect
      ctx.shadowColor = branch.color;
      ctx.shadowBlur = branch.width * 2;
      
      ctx.beginPath();
      ctx.moveTo(branch.x, branch.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      
      ctx.shadowBlur = 0;
      
      // Render children
      if (branch.children.length > 0) {
        this.renderBranches(ctx, branch.children);
      }
    }
  }
}

// Fluid Simulation Engine
export class FluidEngine implements VisualEngine {
  private flowField: FlowField[][] = [];
  private gridSize = 20;
  
  initialize(_particles: Particle[], _width: number, _height: number): void {
    // Initialize flow field
    const cols = Math.ceil(_width / this.gridSize);
    const rows = Math.ceil(_height / this.gridSize);
    
    this.flowField = [];
    for (let x = 0; x < cols; x++) {
      this.flowField[x] = [];
      for (let y = 0; y < rows; y++) {
        this.flowField[x][y] = {
          vx: 0,
          vy: 0,
          pressure: 0,
        };
      }
    }
  }
  
  update(particles: Particle[], params: PhysicsParams, _rules: TripletRule[], _deltaTime: number): void {
    // Update flow field based on DNA parameters
    const viscosity = params.gravity * 0.1;
    const turbulence = params.oscillation * 2;
    const flowStrength = params.spin * 0.5;
    
    this.updateFlowField(turbulence, flowStrength);
    
    // Apply fluid forces to particles
    for (const particle of particles) {
      const gridX = Math.floor(particle.x / this.gridSize);
      const gridY = Math.floor(particle.y / this.gridSize);
      
      if (gridX >= 0 && gridX < this.flowField.length && gridY >= 0 && gridY < this.flowField[0].length) {
        const field = this.flowField[gridX][gridY];
        
        particle.vx += field.vx * flowStrength;
        particle.vy += field.vy * flowStrength;
        
        // Apply viscosity
        particle.vx *= (1 - viscosity);
        particle.vy *= (1 - viscosity);
      }
    }
  }
  
  private updateFlowField(turbulence: number, flowStrength: number): void {
    const time = Date.now() * 0.001;
    
    for (let x = 0; x < this.flowField.length; x++) {
      for (let y = 0; y < this.flowField[x].length; y++) {
        const field = this.flowField[x][y];
        
        // Create swirling flow patterns
        const angle = Math.sin(x * 0.1 + time) * Math.cos(y * 0.1 + time) * turbulence;
        
        field.vx = Math.cos(angle) * flowStrength;
        field.vy = Math.sin(angle) * flowStrength;
      }
    }
  }
  
  render(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
    // Render flow field as faint lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    
    for (let x = 0; x < this.flowField.length; x += 2) {
      for (let y = 0; y < this.flowField[x].length; y += 2) {
        const field = this.flowField[x][y];
        const centerX = x * this.gridSize + this.gridSize / 2;
        const centerY = y * this.gridSize + this.gridSize / 2;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX + field.vx * 10, centerY + field.vy * 10);
        ctx.stroke();
      }
    }
    
    // Render particles with fluid-like connections
    for (let i = 0; i < particles.length; i++) {
      const particle = particles[i];
      
      // Find nearby particles for connections
      for (let j = i + 1; j < particles.length; j++) {
        const other = particles[j];
        const dx = other.x - particle.x;
        const dy = other.y - particle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 80) {
          ctx.strokeStyle = particle.color.replace(')', `, ${0.3 * (1 - distance / 80)})`).replace('hsl', 'hsla');
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particle.x, particle.y);
          ctx.lineTo(other.x, other.y);
          ctx.stroke();
        }
      }
    }
  }
}

// Chaos Attractor Engine
export class ChaosEngine implements VisualEngine {
  private attractorPoints: AttractorPoint[] = [];
  private lorenzState = { x: 1, y: 1, z: 1 };
  private width = 800;
  private height = 600;
  
  initialize(_particles: Particle[], _width: number, _height: number): void {
    this.width = _width;
    this.height = _height;
    this.attractorPoints = [];
    this.lorenzState = { x: 1, y: 1, z: 1 };
  }
  
  update(particles: Particle[], params: PhysicsParams, _rules: TripletRule[], _deltaTime: number): void {
    // Lorenz attractor parameters from DNA
    const sigma = 10 + params.gravity * 20;
    const rho = 20 + params.oscillation * 40;
    const beta = 8/3 + params.spin * 2;
    
    // Update Lorenz system
    const dt = 0.01;
    const dx = sigma * (this.lorenzState.y - this.lorenzState.x) * dt;
    const dy = (this.lorenzState.x * (rho - this.lorenzState.z) - this.lorenzState.y) * dt;
    const dz = (this.lorenzState.x * this.lorenzState.y - beta * this.lorenzState.z) * dt;
    
    this.lorenzState.x += dx;
    this.lorenzState.y += dy;
    this.lorenzState.z += dz;
    
    // Convert to screen coordinates
    const screenX = this.width / 2 + this.lorenzState.x * 10;
    const screenY = this.height / 2 + this.lorenzState.y * 10;
    
    this.attractorPoints.push({
      x: screenX,
      y: screenY,
      alpha: 1,
      color: `hsl(${(Date.now() * params.colorShift) % 360}, 70%, 60%)`,
    });
    
    // Limit history
    if (this.attractorPoints.length > 2000) {
      this.attractorPoints.shift();
    }
    
    // Update alphas
    for (let i = 0; i < this.attractorPoints.length; i++) {
      this.attractorPoints[i].alpha = i / this.attractorPoints.length;
    }
    
    // Attract particles to attractor path
    const attractionStrength = params.gravity * 0.001;
    for (const particle of particles) {
      if (this.attractorPoints.length > 0) {
        const target = this.attractorPoints[this.attractorPoints.length - 1];
        const dx = target.x - particle.x;
        const dy = target.y - particle.y;
        
        particle.vx += dx * attractionStrength;
        particle.vy += dy * attractionStrength;
      }
    }
  }
  
  render(ctx: CanvasRenderingContext2D, _particles: Particle[]): void {
    // Render attractor path
    for (let i = 1; i < this.attractorPoints.length; i++) {
      const current = this.attractorPoints[i];
      const prev = this.attractorPoints[i - 1];
      
      ctx.strokeStyle = current.color.replace(')', `, ${current.alpha * 0.5})`).replace('hsl', 'hsla');
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(current.x, current.y);
      ctx.stroke();
    }
  }
}

// Black Hole Lensing Engine
export class BlackHoleEngine implements VisualEngine {
  private blackHoles: BlackHole[] = [];
  private width = 800;
  private height = 600;
  
  initialize(_particles: Particle[], _width: number, _height: number): void {
    this.width = _width;
    this.height = _height;
    
    // Create black holes
    this.blackHoles = [
      { x: this.width / 2, y: this.height / 2, mass: 1000, radius: 50 },
    ];
  }
  
  update(particles: Particle[], params: PhysicsParams, _rules: TripletRule[], _deltaTime: number): void {
    // Update black hole properties
    const blackHole = this.blackHoles[0];
    blackHole.mass = 500 + params.gravity * 2000;
    blackHole.radius = 30 + params.oscillation * 100;
    
    // Apply gravitational lensing to particles
    for (const particle of particles) {
      const dx = blackHole.x - particle.x;
      const dy = blackHole.y - particle.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance > blackHole.radius) {
        // Gravitational attraction
        const force = blackHole.mass / (distance * distance) * 0.001;
        particle.vx += (dx / distance) * force;
        particle.vy += (dy / distance) * force;
        
        // Lensing effect on color
        const lensStrength = blackHole.mass / distance * 0.001;
        const hueShift = lensStrength * params.colorShift * 100;
        
        // Extract and modify hue from HSL color
        const hslMatch = particle.color.match(/hsl\((\d+),/);
        if (hslMatch) {
          const currentHue = parseInt(hslMatch[1]);
          const newHue = (currentHue + hueShift) % 360;
          particle.color = particle.color.replace(`hsl(${currentHue},`, `hsl(${newHue},`);
        }
      } else if (distance < blackHole.radius * 0.5) {
        // Particles too close get absorbed
        particle.alpha *= 0.9;
      }
    }
  }
  
  render(ctx: CanvasRenderingContext2D, _particles: Particle[]): void {
    // Render black hole
    const blackHole = this.blackHoles[0];
    
    // Event horizon
    const gradient = ctx.createRadialGradient(
      blackHole.x, blackHole.y, 0,
      blackHole.x, blackHole.y, blackHole.radius
    );
    gradient.addColorStop(0, 'rgba(0, 0, 0, 1)');
    gradient.addColorStop(0.8, 'rgba(0, 0, 0, 0.8)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0.1)');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(blackHole.x, blackHole.y, blackHole.radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Accretion disk
    ctx.strokeStyle = 'rgba(255, 100, 0, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(blackHole.x, blackHole.y, blackHole.radius * 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// Mandala Engine
export class MandalaEngine implements VisualEngine {
  private symmetryCount = 6;
  private patterns: MandalaPattern[] = [];
  private width = 800;
  private height = 600;
  
  initialize(_particles: Particle[], _width: number, _height: number): void {
    this.width = _width;
    this.height = _height;
    this.patterns = [];
  }
  
  update(_particles: Particle[], params: PhysicsParams, _rules: TripletRule[], _deltaTime: number): void {
    // Update symmetry based on DNA
    this.symmetryCount = Math.floor(params.gravity * 12) + 3;
    
    // Create mandala patterns from particle positions
    const centerX = this.width / 2;
    const centerY = this.height / 2;
    
    this.patterns = _particles.map((particle: Particle) => ({
      distance: Math.sqrt((particle.x - centerX) ** 2 + (particle.y - centerY) ** 2),
      angle: Math.atan2(particle.y - centerY, particle.x - centerX),
      color: particle.color,
      alpha: particle.alpha,
      size: particle.size,
    }));
  }
  
  render(ctx: CanvasRenderingContext2D, _particles: Particle[]): void {
    const centerX = this.width / 2;
    const centerY = this.height / 2;
    
    // Render mandala patterns with symmetry
    for (const pattern of this.patterns) {
      for (let i = 0; i < this.symmetryCount; i++) {
        const angle = pattern.angle + (i * 2 * Math.PI) / this.symmetryCount;
        const x = centerX + Math.cos(angle) * pattern.distance;
        const y = centerY + Math.sin(angle) * pattern.distance;
        
        // Render point with glow
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, pattern.size * 3);
        gradient.addColorStop(0, pattern.color.replace(')', `, ${pattern.alpha})`).replace('hsl', 'hsla'));
        gradient.addColorStop(1, pattern.color.replace(')', ', 0)').replace('hsl', 'hsla'));
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, pattern.size * 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Render core
        ctx.fillStyle = pattern.color.replace(')', `, ${pattern.alpha})`).replace('hsl', 'hsla');
        ctx.beginPath();
        ctx.arc(x, y, pattern.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    
    // Render connecting lines between symmetry points
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    
    for (const pattern of this.patterns) {
      for (let i = 0; i < this.symmetryCount; i++) {
        const angle1 = pattern.angle + (i * 2 * Math.PI) / this.symmetryCount;
        const angle2 = pattern.angle + ((i + 1) * 2 * Math.PI) / this.symmetryCount;
        
        const x1 = centerX + Math.cos(angle1) * pattern.distance;
        const y1 = centerY + Math.sin(angle1) * pattern.distance;
        const x2 = centerX + Math.cos(angle2) * pattern.distance;
        const y2 = centerY + Math.sin(angle2) * pattern.distance;
        
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }
  }
}

// Type definitions
interface FractalBranch {
  x: number;
  y: number;
  angle: number;
  length: number;
  width: number;
  generation: number;
  maxGeneration: number;
  color: string;
  alpha: number;
  children: FractalBranch[];
}

interface FlowField {
  vx: number;
  vy: number;
  pressure: number;
}

interface AttractorPoint {
  x: number;
  y: number;
  alpha: number;
  color: string;
}

interface BlackHole {
  x: number;
  y: number;
  mass: number;
  radius: number;
}

interface MandalaPattern {
  distance: number;
  angle: number;
  color: string;
  alpha: number;
  size: number;
}
