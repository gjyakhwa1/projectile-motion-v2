/**
 * Physics Engine for Projectile Motion Simulation
 * Uses Euler Integration for position and velocity updates
 * Sprint 3: Added aerodynamic drag calculations
 */

// ============================================================================
// Type Definitions
// ============================================================================

export interface Vector2D {
  x: number;
  y: number;
}

export interface PhysicsConfig {
  initialVelocity: number; // m/s
  launchAngle: number; // degrees
  gravity: number; // m/s²
  mass: number; // kg
  // Sprint 3: Drag parameters
  dragEnabled: boolean;
  dragCoefficient: number; // Cd (dimensionless)
  fluidDensity: number; // ρ (kg/m³)
  crossSectionalArea: number; // A (m²)
}

export interface PhysicsState {
  position: Vector2D; // meters
  velocity: Vector2D; // m/s
  acceleration: Vector2D; // m/s²
  time: number; // seconds
  isActive: boolean;
  // Sprint 3: Force tracking for visualization
  dragForce: Vector2D; // N
  gravityForce: Vector2D; // N
  speed: number; // m/s (magnitude of velocity)
}

// ============================================================================
// Constants
// ============================================================================

export const DEFAULT_GRAVITY = 9.81; // m/s² (Earth)
export const DEFAULT_INITIAL_VELOCITY = 20; // m/s
export const DEFAULT_LAUNCH_ANGLE = 45; // degrees
export const DEFAULT_MASS = 1; // kg

// Sprint 3: Drag constants
export const DEFAULT_DRAG_COEFFICIENT = 0.47; // Sphere
export const DEFAULT_FLUID_DENSITY = 1.225; // kg/m³ (Air at sea level)
export const DEFAULT_CROSS_SECTIONAL_AREA = 0.01; // m² (10cm diameter sphere)

// Fluid density presets
export const FLUID_DENSITIES = {
  vacuum: 0,
  air: 1.225,
  water: 1000,
  oil: 900,
} as const;

// Drag coefficient presets for different shapes
export const DRAG_COEFFICIENTS = {
  sphere: 0.47,
  cube: 1.05,
  cylinder: 0.82,
  streamlined: 0.04,
  flatPlate: 1.28,
} as const;

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Convert degrees to radians
 */
function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Create a 2D vector
 */
export function createVector(x: number, y: number): Vector2D {
  return { x, y };
}

/**
 * Add two vectors
 */
export function addVectors(v1: Vector2D, v2: Vector2D): Vector2D {
  return {
    x: v1.x + v2.x,
    y: v1.y + v2.y,
  };
}

/**
 * Subtract two vectors (v1 - v2)
 */
export function subtractVectors(v1: Vector2D, v2: Vector2D): Vector2D {
  return {
    x: v1.x - v2.x,
    y: v1.y - v2.y,
  };
}

/**
 * Multiply vector by scalar
 */
export function scaleVector(v: Vector2D, scalar: number): Vector2D {
  return {
    x: v.x * scalar,
    y: v.y * scalar,
  };
}

/**
 * Calculate magnitude of a vector
 */
export function vectorMagnitude(v: Vector2D): number {
  return Math.sqrt(v.x * v.x + v.y * v.y);
}

/**
 * Normalize a vector (unit vector)
 */
export function normalizeVector(v: Vector2D): Vector2D {
  const mag = vectorMagnitude(v);
  if (mag === 0) return createVector(0, 0);
  return scaleVector(v, 1 / mag);
}

/**
 * Calculate drag force using the drag equation
 * F_d = -0.5 * ρ * v² * C_d * A * v̂
 * 
 * Where:
 * - ρ (rho) = fluid density (kg/m³)
 * - v = velocity magnitude (m/s)
 * - C_d = drag coefficient (dimensionless)
 * - A = cross-sectional area (m²)
 * - v̂ = unit vector in direction of velocity
 * 
 * The negative sign indicates drag opposes motion
 */
export function calculateDragForce(
  velocity: Vector2D,
  fluidDensity: number,
  dragCoefficient: number,
  crossSectionalArea: number
): Vector2D {
  const speed = vectorMagnitude(velocity);
  
  if (speed === 0 || fluidDensity === 0) {
    return createVector(0, 0);
  }
  
  // Drag magnitude: 0.5 * ρ * v² * Cd * A
  const dragMagnitude = 0.5 * fluidDensity * speed * speed * dragCoefficient * crossSectionalArea;
  
  // Direction: opposite to velocity (negative of unit velocity vector)
  const velocityUnit = normalizeVector(velocity);
  
  return scaleVector(velocityUnit, -dragMagnitude);
}

// ============================================================================
// Physics State Management
// ============================================================================

/**
 * Create initial physics state from configuration
 */
export function createInitialState(config: PhysicsConfig): PhysicsState {
  const angleRad = degreesToRadians(config.launchAngle);
  
  // Calculate initial velocity components
  const vx = config.initialVelocity * Math.cos(angleRad);
  const vy = config.initialVelocity * Math.sin(angleRad);
  
  const velocity = createVector(vx, vy);
  const gravityForce = createVector(0, -config.gravity * config.mass);
  
  // Calculate initial drag force if enabled
  let dragForce = createVector(0, 0);
  if (config.dragEnabled) {
    dragForce = calculateDragForce(
      velocity,
      config.fluidDensity,
      config.dragCoefficient,
      config.crossSectionalArea
    );
  }
  
  // Total acceleration = gravity + drag/mass
  const dragAccel = config.mass > 0 ? scaleVector(dragForce, 1 / config.mass) : createVector(0, 0);
  const acceleration = addVectors(createVector(0, -config.gravity), dragAccel);

  return {
    position: createVector(0, 0), // Start at origin
    velocity,
    acceleration,
    time: 0,
    isActive: true,
    dragForce,
    gravityForce,
    speed: vectorMagnitude(velocity),
  };
}

/**
 * Create default physics configuration
 */
export function createDefaultConfig(): PhysicsConfig {
  return {
    initialVelocity: DEFAULT_INITIAL_VELOCITY,
    launchAngle: DEFAULT_LAUNCH_ANGLE,
    gravity: DEFAULT_GRAVITY,
    mass: DEFAULT_MASS,
    // Sprint 3: Drag defaults
    dragEnabled: false,
    dragCoefficient: DEFAULT_DRAG_COEFFICIENT,
    fluidDensity: DEFAULT_FLUID_DENSITY,
    crossSectionalArea: DEFAULT_CROSS_SECTIONAL_AREA,
  };
}

// ============================================================================
// Physics Update (Euler Integration)
// ============================================================================

/**
 * Update physics state using Euler integration
 * 
 * Euler method:
 * v(t+dt) = v(t) + a(t) * dt
 * x(t+dt) = x(t) + v(t) * dt
 * 
 * Sprint 3: Now includes drag force calculations
 * 
 * @param state - Current physics state
 * @param config - Physics configuration (needed for drag calculations)
 * @param dt - Time step in seconds
 * @returns Updated physics state
 */
export function updatePhysicsState(
  state: PhysicsState,
  config: PhysicsConfig,
  dt: number
): PhysicsState {
  if (!state.isActive) {
    return state;
  }

  // Calculate forces
  const gravityForce = createVector(0, -config.gravity * config.mass);
  
  // Calculate drag force if enabled
  let dragForce = createVector(0, 0);
  if (config.dragEnabled) {
    dragForce = calculateDragForce(
      state.velocity,
      config.fluidDensity,
      config.dragCoefficient,
      config.crossSectionalArea
    );
  }
  
  // Calculate acceleration: a = (F_gravity + F_drag) / m
  // For gravity: a_g = g (downward)
  // For drag: a_d = F_d / m
  const gravityAccel = createVector(0, -config.gravity);
  const dragAccel = config.mass > 0 ? scaleVector(dragForce, 1 / config.mass) : createVector(0, 0);
  const newAcceleration = addVectors(gravityAccel, dragAccel);

  // Update velocity: v = v + a * dt
  const newVelocity = addVectors(
    state.velocity,
    scaleVector(newAcceleration, dt)
  );

  // Update position: x = x + v * dt
  const newPosition = addVectors(
    state.position,
    scaleVector(state.velocity, dt)
  );

  // Update time
  const newTime = state.time + dt;

  // Check if projectile has hit the ground (y <= 0)
  const isActive = newPosition.y >= 0;

  // If hit ground, clamp position to ground level
  if (!isActive) {
    newPosition.y = 0;
  }

  return {
    position: newPosition,
    velocity: newVelocity,
    acceleration: newAcceleration,
    time: newTime,
    isActive,
    dragForce,
    gravityForce,
    speed: vectorMagnitude(newVelocity),
  };
}

/**
 * Legacy update function for backward compatibility (no drag)
 * @deprecated Use updatePhysicsState with config parameter instead
 */
export function updatePhysicsStateLegacy(
  state: PhysicsState,
  dt: number
): PhysicsState {
  const config = createDefaultConfig();
  config.dragEnabled = false;
  return updatePhysicsState(state, config, dt);
}

/**
 * Calculate the theoretical range for a projectile in vacuum
 * Range = (v₀² * sin(2θ)) / g
 * 
 * Useful for verification and testing
 */
export function calculateTheoreticalRange(config: PhysicsConfig): number {
  const angleRad = degreesToRadians(config.launchAngle);
  const range =
    (config.initialVelocity * config.initialVelocity * Math.sin(2 * angleRad)) /
    config.gravity;
  return range;
}

/**
 * Calculate the theoretical maximum height
 * H = (v₀² * sin²(θ)) / (2g)
 */
export function calculateTheoreticalMaxHeight(config: PhysicsConfig): number {
  const angleRad = degreesToRadians(config.launchAngle);
  const sinAngle = Math.sin(angleRad);
  const maxHeight =
    (config.initialVelocity * config.initialVelocity * sinAngle * sinAngle) /
    (2 * config.gravity);
  return maxHeight;
}

/**
 * Calculate the theoretical time of flight
 * T = (2 * v₀ * sin(θ)) / g
 */
export function calculateTheoreticalFlightTime(config: PhysicsConfig): number {
  const angleRad = degreesToRadians(config.launchAngle);
  const flightTime =
    (2 * config.initialVelocity * Math.sin(angleRad)) / config.gravity;
  return flightTime;
}
