"use client";

import { useMemo } from "react";
import type { PhysicsState, Vector2D } from "@/lib/physics";
import { vectorMagnitude } from "@/lib/physics";

// ============================================================================
// Types
// ============================================================================

export interface VectorOverlayProps {
  state: PhysicsState | null;
  canvasWidth: number;
  canvasHeight: number;
  pixelsPerMeter: number;
  showVelocity?: boolean;
  showGravity?: boolean;
  showDrag?: boolean;
  showNetForce?: boolean;
}

interface ArrowProps {
  startX: number;
  startY: number;
  vector: Vector2D;
  scale: number;
  color: string;
  label: string;
  strokeWidth?: number;
  opacity?: number;
}

// ============================================================================
// Constants
// ============================================================================

const ARROW_HEAD_SIZE = 10;
const MIN_ARROW_LENGTH = 5;

// ============================================================================
// Arrow Component
// ============================================================================

const Arrow = ({
  startX,
  startY,
  vector,
  scale,
  color,
  label,
  strokeWidth = 3,
  opacity = 0.9,
}: ArrowProps) => {
  const magnitude = vectorMagnitude(vector);
  
  if (magnitude < 0.01) return null;
  
  // Scale the vector for visualization
  const scaledX = vector.x * scale;
  const scaledY = -vector.y * scale; // Flip Y for canvas coordinates
  
  const length = Math.sqrt(scaledX * scaledX + scaledY * scaledY);
  
  if (length < MIN_ARROW_LENGTH) return null;
  
  const endX = startX + scaledX;
  const endY = startY + scaledY;
  
  // Calculate arrow head points
  const angle = Math.atan2(scaledY, scaledX);
  const headAngle1 = angle + Math.PI * 0.85;
  const headAngle2 = angle - Math.PI * 0.85;
  
  const head1X = endX + ARROW_HEAD_SIZE * Math.cos(headAngle1);
  const head1Y = endY + ARROW_HEAD_SIZE * Math.sin(headAngle1);
  const head2X = endX + ARROW_HEAD_SIZE * Math.cos(headAngle2);
  const head2Y = endY + ARROW_HEAD_SIZE * Math.sin(headAngle2);
  
  // Label position (offset from arrow end)
  const labelOffset = 20;
  const labelX = endX + labelOffset * Math.cos(angle);
  const labelY = endY + labelOffset * Math.sin(angle);
  
  return (
    <g opacity={opacity}>
      {/* Glow effect */}
      <line
        x1={startX}
        y1={startY}
        x2={endX}
        y2={endY}
        stroke={color}
        strokeWidth={strokeWidth + 4}
        strokeLinecap="round"
        opacity={0.3}
        filter="url(#vectorGlow)"
      />
      
      {/* Main line */}
      <line
        x1={startX}
        y1={startY}
        x2={endX}
        y2={endY}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      
      {/* Arrow head */}
      <polygon
        points={`${endX},${endY} ${head1X},${head1Y} ${head2X},${head2Y}`}
        fill={color}
      />
      
      {/* Label */}
      <text
        x={labelX}
        y={labelY}
        fill={color}
        fontSize="11"
        fontWeight="600"
        textAnchor="middle"
        dominantBaseline="middle"
        className="font-mono"
      >
        {label}
      </text>
    </g>
  );
};

// ============================================================================
// Main Component
// ============================================================================

export const VectorOverlay = ({
  state,
  canvasWidth,
  canvasHeight,
  pixelsPerMeter,
  showVelocity = true,
  showGravity = true,
  showDrag = true,
  showNetForce = false,
}: VectorOverlayProps) => {
  // Calculate projectile position in canvas coordinates
  const projectilePos = useMemo(() => {
    if (!state) return null;
    return {
      x: state.position.x * pixelsPerMeter,
      y: canvasHeight - state.position.y * pixelsPerMeter,
    };
  }, [state, canvasHeight, pixelsPerMeter]);
  
  if (!state || !projectilePos) return null;
  
  // Scale factors for different vector types
  const velocityScale = 3; // pixels per m/s
  const forceScale = 5; // pixels per N
  
  // Calculate net force
  const netForce: Vector2D = {
    x: state.gravityForce.x + state.dragForce.x,
    y: state.gravityForce.y + state.dragForce.y,
  };
  
  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
      preserveAspectRatio="none"
    >
      <defs>
        {/* Glow filter for vectors */}
        <filter id="vectorGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      
      {/* Velocity vector (cyan) */}
      {showVelocity && (
        <Arrow
          startX={projectilePos.x}
          startY={projectilePos.y}
          vector={state.velocity}
          scale={velocityScale}
          color="#06B6D4"
          label={`v: ${state.speed.toFixed(1)} m/s`}
          strokeWidth={3}
        />
      )}
      
      {/* Velocity components (lighter cyan, dashed) */}
      {showVelocity && (
        <>
          {/* Vx component */}
          <line
            x1={projectilePos.x}
            y1={projectilePos.y}
            x2={projectilePos.x + state.velocity.x * velocityScale}
            y2={projectilePos.y}
            stroke="#06B6D4"
            strokeWidth={1.5}
            strokeDasharray="4 2"
            opacity={0.5}
          />
          {/* Vy component */}
          <line
            x1={projectilePos.x}
            y1={projectilePos.y}
            x2={projectilePos.x}
            y2={projectilePos.y - state.velocity.y * velocityScale}
            stroke="#06B6D4"
            strokeWidth={1.5}
            strokeDasharray="4 2"
            opacity={0.5}
          />
        </>
      )}
      
      {/* Gravity force (yellow/gold) */}
      {showGravity && vectorMagnitude(state.gravityForce) > 0.01 && (
        <Arrow
          startX={projectilePos.x}
          startY={projectilePos.y}
          vector={state.gravityForce}
          scale={forceScale}
          color="#CA8A04"
          label={`Fg: ${vectorMagnitude(state.gravityForce).toFixed(1)} N`}
          strokeWidth={2.5}
          opacity={0.85}
        />
      )}
      
      {/* Drag force (red/orange) */}
      {showDrag && vectorMagnitude(state.dragForce) > 0.01 && (
        <Arrow
          startX={projectilePos.x}
          startY={projectilePos.y}
          vector={state.dragForce}
          scale={forceScale * 10} // Drag is usually smaller, scale up for visibility
          color="#EF4444"
          label={`Fd: ${vectorMagnitude(state.dragForce).toFixed(2)} N`}
          strokeWidth={2.5}
          opacity={0.85}
        />
      )}
      
      {/* Net force (green) */}
      {showNetForce && vectorMagnitude(netForce) > 0.01 && (
        <Arrow
          startX={projectilePos.x}
          startY={projectilePos.y}
          vector={netForce}
          scale={forceScale}
          color="#10B981"
          label={`Fnet: ${vectorMagnitude(netForce).toFixed(1)} N`}
          strokeWidth={3}
        />
      )}
      
      {/* Legend */}
      <g transform={`translate(${canvasWidth - 140}, 20)`}>
        <rect
          x="-10"
          y="-10"
          width="140"
          height={90 + (showNetForce ? 20 : 0)}
          rx="8"
          fill="rgba(12, 10, 9, 0.85)"
          stroke="rgba(202, 138, 4, 0.3)"
          strokeWidth="1"
        />
        
        <text x="5" y="8" fill="#FAFAF9" fontSize="11" fontWeight="600">
          Vector Legend
        </text>
        
        {showVelocity && (
          <g transform="translate(5, 25)">
            <line x1="0" y1="0" x2="20" y2="0" stroke="#06B6D4" strokeWidth="2" />
            <text x="28" y="4" fill="#A8A29E" fontSize="10">Velocity (v)</text>
          </g>
        )}
        
        {showGravity && (
          <g transform="translate(5, 45)">
            <line x1="0" y1="0" x2="20" y2="0" stroke="#CA8A04" strokeWidth="2" />
            <text x="28" y="4" fill="#A8A29E" fontSize="10">Gravity (Fg)</text>
          </g>
        )}
        
        {showDrag && (
          <g transform="translate(5, 65)">
            <line x1="0" y1="0" x2="20" y2="0" stroke="#EF4444" strokeWidth="2" />
            <text x="28" y="4" fill="#A8A29E" fontSize="10">Drag (Fd)</text>
          </g>
        )}
        
        {showNetForce && (
          <g transform="translate(5, 85)">
            <line x1="0" y1="0" x2="20" y2="0" stroke="#10B981" strokeWidth="2" />
            <text x="28" y="4" fill="#A8A29E" fontSize="10">Net Force</text>
          </g>
        )}
      </g>
    </svg>
  );
};
