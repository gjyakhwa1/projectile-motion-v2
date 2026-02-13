"use client";

import { useRef, useState, useCallback, useEffect } from "react";

// ============================================================================
// Types
// ============================================================================

export interface LauncherProps {
  angle: number;
  power: number; // 0-100 percentage
  onAngleChange: (angle: number) => void;
  onPowerChange: (power: number) => void;
  disabled?: boolean;
}

interface DragState {
  isDragging: boolean;
  startAngle: number;
  startY: number;
}

// ============================================================================
// Constants
// ============================================================================

const MIN_ANGLE = 0;
const MAX_ANGLE = 90;
const CANNON_LENGTH = 80;
const CANNON_WIDTH = 24;
const BASE_RADIUS = 35;

// ============================================================================
// Component
// ============================================================================

export const Launcher = ({
  angle,
  power,
  onAngleChange,
  onPowerChange,
  disabled = false,
}: LauncherProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    startAngle: 0,
    startY: 0,
  });
  const [isHovering, setIsHovering] = useState(false);

  // ============================================================================
  // Drag Handlers
  // ============================================================================

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (disabled) return;
      e.preventDefault();
      setDragState({
        isDragging: true,
        startAngle: angle,
        startY: e.clientY,
      });
    },
    [angle, disabled]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!dragState.isDragging || disabled) return;

      const svg = svgRef.current;
      if (!svg) return;

      const rect = svg.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height - 20; // Base position

      const dx = e.clientX - centerX;
      const dy = centerY - e.clientY;

      // Calculate angle from mouse position
      let newAngle = Math.atan2(dy, dx) * (180 / Math.PI);
      newAngle = Math.max(MIN_ANGLE, Math.min(MAX_ANGLE, newAngle));

      onAngleChange(Math.round(newAngle));
    },
    [dragState.isDragging, disabled, onAngleChange]
  );

  const handleMouseUp = useCallback(() => {
    setDragState((prev) => ({ ...prev, isDragging: false }));
  }, []);

  // ============================================================================
  // Power Adjustment via Scroll
  // ============================================================================

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (disabled) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -5 : 5;
      const newPower = Math.max(0, Math.min(100, power + delta));
      onPowerChange(newPower);
    },
    [power, disabled, onPowerChange]
  );

  // ============================================================================
  // Event Listeners
  // ============================================================================

  useEffect(() => {
    if (dragState.isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [dragState.isDragging, handleMouseMove, handleMouseUp]);

  // ============================================================================
  // Calculations
  // ============================================================================

  const angleRad = (angle * Math.PI) / 180;
  const cannonEndX = Math.cos(angleRad) * CANNON_LENGTH;
  const cannonEndY = -Math.sin(angleRad) * CANNON_LENGTH;

  // Power indicator color
  const powerColor =
    power < 30
      ? "#10B981"
      : power < 70
        ? "#CA8A04"
        : "#EF4444";

  // ============================================================================
  // Render
  // ============================================================================

  return (
    <div className="relative flex flex-col items-center">
      <svg
        ref={svgRef}
        viewBox="-100 -120 200 140"
        className={`w-48 h-36 select-none ${disabled ? "opacity-50" : ""}`}
        onMouseDown={handleMouseDown}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onWheel={handleWheel}
      >
        <defs>
          {/* Gradient for cannon barrel */}
          <linearGradient id="cannonGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#44403C" />
            <stop offset="50%" stopColor="#57534E" />
            <stop offset="100%" stopColor="#44403C" />
          </linearGradient>

          {/* Gradient for base */}
          <radialGradient id="baseGradient" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#57534E" />
            <stop offset="100%" stopColor="#292524" />
          </radialGradient>

          {/* Glow filter */}
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Power glow */}
          <filter id="powerGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Angle arc indicator */}
        <path
          d={`M 30 0 A 30 30 0 0 0 ${30 * Math.cos(angleRad)} ${-30 * Math.sin(angleRad)}`}
          fill="none"
          stroke="#CA8A04"
          strokeWidth="2"
          strokeDasharray="4 2"
          opacity={isHovering || dragState.isDragging ? 0.8 : 0.4}
          className="transition-opacity duration-200"
        />

        {/* Angle text */}
        <text
          x={45 * Math.cos(angleRad / 2)}
          y={-45 * Math.sin(angleRad / 2)}
          fill="#CA8A04"
          fontSize="12"
          fontWeight="600"
          textAnchor="middle"
          dominantBaseline="middle"
          opacity={isHovering || dragState.isDragging ? 1 : 0.6}
          className="transition-opacity duration-200 font-mono"
        >
          {angle}°
        </text>

        {/* Base platform */}
        <ellipse
          cx="0"
          cy="0"
          rx={BASE_RADIUS}
          ry={BASE_RADIUS * 0.4}
          fill="url(#baseGradient)"
          stroke="#44403C"
          strokeWidth="2"
        />

        {/* Base center decoration */}
        <circle
          cx="0"
          cy="0"
          r="15"
          fill="#292524"
          stroke="#44403C"
          strokeWidth="2"
        />

        {/* Cannon barrel group */}
        <g
          transform={`rotate(${-angle})`}
          className={`${!disabled ? "cursor-grab" : ""} ${dragState.isDragging ? "cursor-grabbing" : ""}`}
        >
          {/* Barrel shadow */}
          <rect
            x="0"
            y={-CANNON_WIDTH / 2 + 2}
            width={CANNON_LENGTH}
            height={CANNON_WIDTH}
            rx="4"
            fill="rgba(0,0,0,0.3)"
          />

          {/* Main barrel */}
          <rect
            x="0"
            y={-CANNON_WIDTH / 2}
            width={CANNON_LENGTH}
            height={CANNON_WIDTH}
            rx="4"
            fill="url(#cannonGradient)"
            stroke="#57534E"
            strokeWidth="1"
          />

          {/* Barrel rings */}
          <rect x="15" y={-CANNON_WIDTH / 2 - 2} width="6" height={CANNON_WIDTH + 4} rx="2" fill="#44403C" />
          <rect x="55" y={-CANNON_WIDTH / 2 - 2} width="6" height={CANNON_WIDTH + 4} rx="2" fill="#44403C" />

          {/* Barrel opening */}
          <ellipse
            cx={CANNON_LENGTH}
            cy="0"
            rx="4"
            ry={CANNON_WIDTH / 2 - 2}
            fill="#1C1917"
          />

          {/* Power indicator inside barrel */}
          <rect
            x="8"
            y={-4}
            width={(CANNON_LENGTH - 20) * (power / 100)}
            height="8"
            rx="2"
            fill={powerColor}
            filter="url(#powerGlow)"
            opacity={0.8}
            className="transition-all duration-150"
          />
        </g>

        {/* Aim crosshair at end */}
        <g
          transform={`translate(${cannonEndX + 15 * Math.cos(angleRad)}, ${cannonEndY - 15 * Math.sin(angleRad)})`}
          opacity={isHovering || dragState.isDragging ? 1 : 0}
          className="transition-opacity duration-200"
        >
          <circle r="8" fill="none" stroke="#CA8A04" strokeWidth="1.5" strokeDasharray="2 2" />
          <line x1="-12" y1="0" x2="12" y2="0" stroke="#CA8A04" strokeWidth="1" />
          <line x1="0" y1="-12" x2="0" y2="12" stroke="#CA8A04" strokeWidth="1" />
        </g>
      </svg>

      {/* Instructions */}
      <div className="text-center mt-2 space-y-1">
        <p className="text-xs text-muted-foreground">
          <span className="text-accent font-medium">Drag</span> to aim
        </p>
        <p className="text-xs text-muted-foreground">
          <span className="text-accent font-medium">Scroll</span> to adjust power
        </p>
      </div>
    </div>
  );
};
