export interface Body {
  // Keplerian Elements
  a: number;       // Semi-major axis (AU)
  e: number;       // Eccentricity
  phi: number;     // Longitude of perihelion (orientation)
  omega: number;   // Mean motion (rad/frame or similar unit)
  
  // Dynamic State
  theta: number;   // True anomaly (current angle in orbit)
  
  // Cartesian Position (Cached for rendering)
  x: number;
  y: number;

  // Visual Properties
  color: string;
  size: number;
  isPlanet9?: boolean; // Special flag
  id: number;
}

export interface SimulationConfig {
  timeSpeed: number;
  influenceStrength: number; // 0 to 0.5
  noiseStrength: number;     // 0 to 0.5
  bodyCount: number;
  phiTarget: number;         // Target angle for influence
}

export const DEFAULT_CONFIG: SimulationConfig = {
  timeSpeed: 1.0,
  influenceStrength: 0.0,
  noiseStrength: 0.05,
  bodyCount: 800,
  phiTarget: Math.PI, // Opposite to random start? Or typically aligned.
};

export interface Camera {
  x: number;
  y: number;
  zoom: number; // Pixels per AU
}
