"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Play, RotateCcw, Pause, Eye, EyeOff, Wind } from "lucide-react";
import {
  createDefaultConfig,
  createInitialState,
  updatePhysicsState,
  type PhysicsState,
  type PhysicsConfig,
} from "@/lib/physics";
import { Launcher } from "./Launcher";
import { ControlSidebar } from "./ControlSidebar";
import { VectorOverlay } from "./VectorOverlay";

// ============================================================================
// Constants
// ============================================================================

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 500;
const PIXELS_PER_METER = 10;
const FPS = 60;
const TIME_STEP = 1 / FPS;

// Colors - Physics Lab theme
const COLORS = {
  background: "#0C0A09",
  grid: "rgba(68, 64, 60, 0.15)",
  gridAxis: "rgba(68, 64, 60, 0.4)",
  projectile: "#10B981",
  trajectory: "rgba(16, 185, 129, 0.4)",
  trajectoryDrag: "rgba(239, 68, 68, 0.4)",
  text: "#FAFAF9",
  textMuted: "#A8A29E",
  accent: "#CA8A04",
};

// ============================================================================
// Helper Functions
// ============================================================================

const physicsToCanvas = (
  x: number,
  y: number,
  canvasHeight: number
): { x: number; y: number } => ({
  x: x * PIXELS_PER_METER,
  y: canvasHeight - y * PIXELS_PER_METER,
});

// ============================================================================
// Component
// ============================================================================

export const SimulationCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const trajectoryRef = useRef<{ x: number; y: number }[]>([]);

  const [physicsState, setPhysicsState] = useState<PhysicsState | null>(null);
  const [config, setConfig] = useState<PhysicsConfig>(createDefaultConfig());
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  // Sprint 2 & 3: New state
  const [power, setPower] = useState(50); // 0-100 percentage for launcher
  const [showVectors, setShowVectors] = useState(true);
  const [showDragComparison, setShowDragComparison] = useState(false);

  // ============================================================================
  // Config Handlers
  // ============================================================================

  const handleConfigChange = useCallback((newConfig: PhysicsConfig) => {
    setConfig(newConfig);
  }, []);

  const handleAngleChange = useCallback((angle: number) => {
    setConfig(prev => ({ ...prev, launchAngle: angle }));
  }, []);

  const handlePowerChange = useCallback((newPower: number) => {
    setPower(newPower);
    // Map power (0-100) to velocity (5-50 m/s)
    const velocity = 5 + (newPower / 100) * 45;
    setConfig(prev => ({ ...prev, initialVelocity: velocity }));
  }, []);

  const toggleDrag = useCallback(() => {
    setConfig(prev => ({ ...prev, dragEnabled: !prev.dragEnabled }));
  }, []);

  // ============================================================================
  // Rendering Functions
  // ============================================================================

  const drawGrid = (ctx: CanvasRenderingContext2D) => {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;

    // Vertical grid lines (every 5 meters)
    for (let x = 0; x <= width; x += 5 * PIXELS_PER_METER) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Horizontal grid lines (every 5 meters)
    for (let y = 0; y <= height; y += 5 * PIXELS_PER_METER) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw axes with thicker lines
    ctx.strokeStyle = COLORS.gridAxis;
    ctx.lineWidth = 2;

    // X-axis (ground level)
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(width, height);
    ctx.stroke();

    // Y-axis
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, height);
    ctx.stroke();
    
    // Axis labels
    ctx.fillStyle = COLORS.textMuted;
    ctx.font = "10px 'Inter', system-ui, sans-serif";
    
    // X-axis labels (every 10 meters)
    for (let x = 10; x <= width / PIXELS_PER_METER; x += 10) {
      const canvasX = x * PIXELS_PER_METER;
      ctx.fillText(`${x}m`, canvasX - 10, height - 5);
    }
    
    // Y-axis labels (every 10 meters)
    for (let y = 10; y <= height / PIXELS_PER_METER; y += 10) {
      const canvasY = height - y * PIXELS_PER_METER;
      ctx.fillText(`${y}m`, 5, canvasY + 4);
    }
  };

  const drawTrajectory = (ctx: CanvasRenderingContext2D) => {
    if (trajectoryRef.current.length < 2) return;

    const trajectoryColor = config.dragEnabled ? COLORS.trajectoryDrag : COLORS.trajectory;
    
    ctx.strokeStyle = trajectoryColor;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    const firstPoint = trajectoryRef.current[0];
    ctx.moveTo(firstPoint.x, firstPoint.y);

    for (let i = 1; i < trajectoryRef.current.length; i++) {
      const point = trajectoryRef.current[i];
      ctx.lineTo(point.x, point.y);
    }

    ctx.stroke();

    // Draw trajectory points
    ctx.fillStyle = trajectoryColor;
    for (const point of trajectoryRef.current) {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawProjectile = (
    ctx: CanvasRenderingContext2D,
    state: PhysicsState
  ) => {
    const canvasPos = physicsToCanvas(
      state.position.x,
      state.position.y,
      ctx.canvas.height
    );

    const radius = 10;

    // Outer glow
    const gradient = ctx.createRadialGradient(
      canvasPos.x,
      canvasPos.y,
      0,
      canvasPos.x,
      canvasPos.y,
      radius * 3
    );
    gradient.addColorStop(0, COLORS.projectile);
    gradient.addColorStop(0.4, "rgba(16, 185, 129, 0.5)");
    gradient.addColorStop(1, "transparent");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(canvasPos.x, canvasPos.y, radius * 3, 0, Math.PI * 2);
    ctx.fill();

    // Inner circle
    ctx.fillStyle = COLORS.projectile;
    ctx.beginPath();
    ctx.arc(canvasPos.x, canvasPos.y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    ctx.beginPath();
    ctx.arc(canvasPos.x - 3, canvasPos.y - 3, radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawInfo = (ctx: CanvasRenderingContext2D, state: PhysicsState) => {
    // Background panel
    ctx.fillStyle = "rgba(12, 10, 9, 0.85)";
    ctx.beginPath();
    ctx.roundRect(8, 8, 240, 130, 8);
    ctx.fill();
    
    ctx.strokeStyle = "rgba(202, 138, 4, 0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(8, 8, 240, 130, 8);
    ctx.stroke();

    ctx.fillStyle = COLORS.text;
    ctx.font = "600 13px 'Inter', system-ui, sans-serif";

    const info = [
      `Time: ${state.time.toFixed(2)}s`,
      `Position: (${state.position.x.toFixed(1)}m, ${state.position.y.toFixed(1)}m)`,
      `Velocity: (${state.velocity.x.toFixed(1)}, ${state.velocity.y.toFixed(1)}) m/s`,
      `Speed: ${state.speed.toFixed(1)} m/s`,
      `Drag: ${config.dragEnabled ? "ON" : "OFF"}`,
    ];

    info.forEach((text, i) => {
      ctx.fillStyle = i === 0 ? COLORS.accent : i === 4 ? (config.dragEnabled ? "#EF4444" : COLORS.textMuted) : COLORS.text;
      ctx.fillText(text, 20, 32 + i * 22);
    });
  };

  const drawLaunchIndicator = (ctx: CanvasRenderingContext2D) => {
    const launchPos = physicsToCanvas(0, 0, ctx.canvas.height);
    const angleRad = (config.launchAngle * Math.PI) / 180;
    const lineLength = 60;
    
    // Draw aim line
    ctx.strokeStyle = COLORS.accent;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(launchPos.x, launchPos.y);
    ctx.lineTo(
      launchPos.x + Math.cos(angleRad) * lineLength,
      launchPos.y - Math.sin(angleRad) * lineLength
    );
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Glow effect
    const gradient = ctx.createRadialGradient(
      launchPos.x,
      launchPos.y,
      0,
      launchPos.x,
      launchPos.y,
      20
    );
    gradient.addColorStop(0, COLORS.accent);
    gradient.addColorStop(0.5, "rgba(202, 138, 4, 0.3)");
    gradient.addColorStop(1, "transparent");
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(launchPos.x, launchPos.y, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = COLORS.accent;
    ctx.beginPath();
    ctx.arc(launchPos.x, launchPos.y, 8, 0, Math.PI * 2);
    ctx.fill();
  };

  const render = (ctx: CanvasRenderingContext2D, state: PhysicsState | null) => {
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    drawGrid(ctx);
    drawTrajectory(ctx);
    
    if (state) {
      drawProjectile(ctx, state);
      drawInfo(ctx, state);
    } else {
      drawLaunchIndicator(ctx);
    }
  };

  // ============================================================================
  // Animation Loop
  // ============================================================================

  useEffect(() => {
    if (!isRunning || !physicsState || isPaused) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastTime = performance.now();

    const animate = (currentTime: number) => {
      const deltaTime = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      const newState = updatePhysicsState(physicsState, config, TIME_STEP);
      setPhysicsState(newState);

      if (trajectoryRef.current.length === 0 || newState.time % 0.1 < TIME_STEP) {
        const canvasPos = physicsToCanvas(
          newState.position.x,
          newState.position.y,
          canvas.height
        );
        trajectoryRef.current.push(canvasPos);
      }

      render(ctx, newState);

      if (newState.isActive) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        setIsRunning(false);
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRunning, physicsState, isPaused, config]);

  // ============================================================================
  // Initial Render & Config Changes
  // ============================================================================

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    render(ctx, physicsState);
  }, [config, physicsState]);

  // ============================================================================
  // Event Handlers
  // ============================================================================

  const handleLaunch = () => {
    trajectoryRef.current = [];
    const newState = createInitialState(config);
    setPhysicsState(newState);
    setIsRunning(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsPaused(false);
    setPhysicsState(null);
    trajectoryRef.current = [];

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    render(ctx, null);
  };

  // ============================================================================
  // Render
  // ============================================================================

  return (
    <div className="flex flex-col lg:flex-row gap-8 w-full max-w-7xl">
      {/* Left Side: Launcher */}
      <div className="flex flex-col items-center gap-4 lg:w-48">
        <h3 className="text-lg font-bold text-foreground">Launcher</h3>
        <Launcher
          angle={config.launchAngle}
          power={power}
          onAngleChange={handleAngleChange}
          onPowerChange={handlePowerChange}
          disabled={isRunning}
        />
      </div>

      {/* Center: Canvas */}
      <div className="flex flex-col items-center gap-6 flex-1">
        {/* Canvas Container */}
        <div className="relative w-full overflow-hidden rounded-2xl border border-accent/20 bg-card shadow-2xl glow-sm hover:glow-md transition-all duration-300">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="block w-full h-auto"
          />
          
          {/* Vector Overlay */}
          {showVectors && physicsState && isRunning && (
            <VectorOverlay
              state={physicsState}
              canvasWidth={CANVAS_WIDTH}
              canvasHeight={CANVAS_HEIGHT}
              pixelsPerMeter={PIXELS_PER_METER}
              showVelocity={true}
              showGravity={true}
              showDrag={config.dragEnabled}
              showNetForce={false}
            />
          )}
        </div>

        {/* Controls */}
        <div className="flex flex-wrap gap-3 justify-center">
          <button
            onClick={handleLaunch}
            disabled={isRunning && !isPaused}
            className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-accent-foreground font-semibold rounded-xl 
                       hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed
                       cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]
                       shadow-lg hover:shadow-xl focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <Play className="size-5" />
            {isRunning ? "Relaunch" : "Launch Projectile"}
          </button>

          {isRunning && (
            <button
              onClick={handlePause}
              className="inline-flex items-center gap-2 px-6 py-3 bg-secondary text-secondary-foreground font-semibold rounded-xl 
                         hover:bg-secondary/80 cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]
                         shadow-lg hover:shadow-xl border border-border/50
                         focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Pause className="size-5" />
              {isPaused ? "Resume" : "Pause"}
            </button>
          )}

          <button
            onClick={handleReset}
            disabled={!physicsState && trajectoryRef.current.length === 0}
            className="inline-flex items-center gap-2 px-6 py-3 bg-secondary text-secondary-foreground font-semibold rounded-xl 
                       hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed
                       cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]
                       shadow-lg hover:shadow-xl border border-border/50
                       focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <RotateCcw className="size-5" />
            Reset
          </button>
        </div>

        {/* Toggle Buttons */}
        <div className="flex flex-wrap gap-3 justify-center">
          <button
            onClick={() => setShowVectors(!showVectors)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                       cursor-pointer transition-all duration-200
                       ${showVectors 
                         ? "bg-accent/20 text-accent border border-accent/30" 
                         : "bg-secondary/50 text-muted-foreground border border-border/50 hover:bg-secondary"}`}
          >
            {showVectors ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
            Vectors
          </button>
          
          <button
            onClick={toggleDrag}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                       cursor-pointer transition-all duration-200
                       ${config.dragEnabled 
                         ? "bg-destructive/20 text-destructive border border-destructive/30" 
                         : "bg-secondary/50 text-muted-foreground border border-border/50 hover:bg-secondary"}`}
          >
            <Wind className="size-4" />
            Air Resistance {config.dragEnabled ? "ON" : "OFF"}
          </button>
        </div>
      </div>

      {/* Right Side: Control Sidebar */}
      <div className="lg:w-80">
        <ControlSidebar
          config={config}
          onConfigChange={handleConfigChange}
          disabled={isRunning && !isPaused}
          showAdvanced={false}
        />
      </div>
    </div>
  );
};
