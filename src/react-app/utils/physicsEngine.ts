import { Particle, PhysicsParams, TripletRule } from '@/shared/types';

export class PhysicsEngine {
  private width: number;
  private height: number;
  
  constructor(width: number = 800, height: number = 600) {
    this.width = width;
    this.height = height;
  }
  
  updateDimensions(width: number, height: number) {
    this.width = width;
    this.height = height;
  }
  
  // Update particle physics
  updateParticle(particle: Particle, params: PhysicsParams, rules: TripletRule[], allParticles: Particle[]): void {
    const { gravity, oscillation, spin, colorShift } = params;
    
    // Apply gravity (A base influence)
    particle.vy += gravity;
    
    // Apply oscillation (T base influence)
    const time = Date.now() * 0.001;
    particle.vx += Math.sin(time + particle.id.length) * oscillation;
    
    // Apply spin (G base influence)
    const centerX = this.width / 2;
    const centerY = this.height / 2;
    const dx = particle.x - centerX;
    const dy = particle.y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > 0) {
      particle.vx += (-dy / distance) * spin;
      particle.vy += (dx / distance) * spin;
    }
    
    // Apply triplet rules
    this.applyTripletRules(particle, rules, allParticles);
    
    // Update position
    particle.x += particle.vx;
    particle.y += particle.vy;
    
    // Apply damping
    particle.vx *= 0.995;
    particle.vy *= 0.995;
    
    // Boundary conditions with soft bounce
    if (particle.x <= 0 || particle.x >= this.width) {
      particle.vx *= -0.8;
      particle.x = Math.max(0, Math.min(this.width, particle.x));
    }
    if (particle.y <= 0 || particle.y >= this.height) {
      particle.vy *= -0.8;
      particle.y = Math.max(0, Math.min(this.height, particle.y));
    }
    
    // Update color based on color shift (C base influence)
    if (colorShift > 0) {
      const hue = (time * colorShift * 50 + particle.id.length * 10) % 360;
      particle.color = `hsl(${hue}, 70%, 60%)`;
    }
    
    // Update age and alpha
    particle.age++;
    particle.alpha = Math.max(0, 1 - (particle.age / particle.maxAge));
    
    // Update trail
    particle.trail.unshift({ x: particle.x, y: particle.y, alpha: particle.alpha });
    if (particle.trail.length > 20) {
      particle.trail.pop();
    }
  }
  
  private applyTripletRules(particle: Particle, rules: TripletRule[], allParticles: Particle[]): void {
    for (const rule of rules) {
      switch (rule) {
        case 'attract':
          this.applyAttraction(particle, allParticles);
          break;
        case 'repel':
          this.applyRepulsion(particle, allParticles);
          break;
        case 'turbulence':
          this.applyTurbulence(particle);
          break;
        case 'spiral':
          this.applySpiral(particle);
          break;
        case 'orbit':
          this.applyOrbit(particle);
          break;
      }
    }
  }
  
  private applyAttraction(particle: Particle, allParticles: Particle[]): void {
    const attractionStrength = 0.0001;
    
    for (const other of allParticles) {
      if (other.id === particle.id) continue;
      
      const dx = other.x - particle.x;
      const dy = other.y - particle.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance > 0 && distance < 100) {
        const force = attractionStrength * other.mass / (distance * distance);
        particle.vx += (dx / distance) * force;
        particle.vy += (dy / distance) * force;
      }
    }
  }
  
  private applyRepulsion(particle: Particle, allParticles: Particle[]): void {
    const repulsionStrength = 0.0005;
    
    for (const other of allParticles) {
      if (other.id === particle.id) continue;
      
      const dx = particle.x - other.x;
      const dy = particle.y - other.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance > 0 && distance < 50) {
        const force = repulsionStrength / (distance * distance);
        particle.vx += (dx / distance) * force;
        particle.vy += (dy / distance) * force;
      }
    }
  }
  
  private applyTurbulence(particle: Particle): void {
    const turbulenceStrength = 0.02;
    const time = Date.now() * 0.001;
    
    particle.vx += (Math.random() - 0.5) * turbulenceStrength;
    particle.vy += (Math.random() - 0.5) * turbulenceStrength;
    
    // Add some noise based on position
    const noiseX = Math.sin(particle.x * 0.01 + time) * turbulenceStrength;
    const noiseY = Math.cos(particle.y * 0.01 + time) * turbulenceStrength;
    
    particle.vx += noiseX;
    particle.vy += noiseY;
  }
  
  private applySpiral(particle: Particle): void {
    const spiralStrength = 0.01;
    const centerX = this.width / 2;
    const centerY = this.height / 2;
    const dx = particle.x - centerX;
    const dy = particle.y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > 0) {
      // Spiral inward
      particle.vx += (-dx / distance) * spiralStrength + (-dy / distance) * spiralStrength * 0.1;
      particle.vy += (-dy / distance) * spiralStrength + (dx / distance) * spiralStrength * 0.1;
    }
  }
  
  private applyOrbit(particle: Particle): void {
    const orbitStrength = 0.005;
    const centerX = this.width / 2;
    const centerY = this.height / 2;
    const dx = particle.x - centerX;
    const dy = particle.y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > 0) {
      // Circular orbit
      particle.vx += (-dy / distance) * orbitStrength;
      particle.vy += (dx / distance) * orbitStrength;
    }
  }
  
  // Create initial particles based on DNA sequence
  createParticles(sequence: string, count: number = 50): Particle[] {
    const particles: Particle[] = [];
    
    for (let i = 0; i < count; i++) {
      const baseIndex = i % sequence.length;
      const base = sequence[baseIndex];
      
      // Base-specific properties
      let color = '#FFFFFF';
      let mass = 1;
      let size = 2;
      
      switch (base.toUpperCase()) {
        case 'A':
          color = '#FF6B6B';
          mass = 1.5;
          size = 3;
          break;
        case 'T':
          color = '#4ECDC4';
          mass = 0.8;
          size = 2;
          break;
        case 'G':
          color = '#45B7D1';
          mass = 1.2;
          size = 2.5;
          break;
        case 'C':
          color = '#96CEB4';
          mass = 1.0;
          size = 2;
          break;
      }
      
      particles.push({
        id: `particle-${i}`,
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        mass,
        color,
        alpha: 1,
        size,
        age: 0,
        maxAge: 1000 + Math.random() * 2000,
        trail: [],
      });
    }
    
    return particles;
  }
}
