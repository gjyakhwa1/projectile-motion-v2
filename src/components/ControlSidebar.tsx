"use client";

import { useState } from "react";
import {
  Gauge,
  Target,
  Zap,
  Wind,
  Weight,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from "lucide-react";
import type { PhysicsConfig } from "@/lib/physics";
import {
  DEFAULT_GRAVITY,
  DEFAULT_INITIAL_VELOCITY,
  DEFAULT_LAUNCH_ANGLE,
  DEFAULT_MASS,
  DEFAULT_DRAG_COEFFICIENT,
  DEFAULT_FLUID_DENSITY,
  DEFAULT_CROSS_SECTIONAL_AREA,
} from "@/lib/physics";

// ============================================================================
// Types
// ============================================================================

export interface ControlSidebarProps {
  config: PhysicsConfig;
  onConfigChange: (config: PhysicsConfig) => void;
  disabled?: boolean;
  showAdvanced?: boolean;
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  icon: React.ReactNode;
  onChange: (value: number) => void;
  disabled?: boolean;
  accentColor?: "accent" | "success" | "destructive";
}

// ============================================================================
// Slider Component
// ============================================================================

const Slider = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  icon,
  onChange,
  disabled = false,
  accentColor = "accent",
}: SliderProps) => {
  const percentage = ((value - min) / (max - min)) * 100;

  const colorClasses = {
    accent: {
      bg: "bg-accent",
      text: "text-accent",
      ring: "focus-visible:ring-accent",
    },
    success: {
      bg: "bg-success",
      text: "text-success",
      ring: "focus-visible:ring-success",
    },
    destructive: {
      bg: "bg-destructive",
      text: "text-destructive",
      ring: "focus-visible:ring-destructive",
    },
  };

  const colors = colorClasses[accentColor];

  return (
    <div className="space-y-3">
      {/* Label Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={colors.text}>{icon}</span>
          <span className="text-sm font-medium text-foreground">{label}</span>
        </div>
        <div className="flex items-center gap-1 bg-secondary/50 rounded-lg px-2 py-1">
          <span className="text-sm font-bold text-foreground tabular-nums">
            {value.toFixed(step < 1 ? 1 : 0)}
          </span>
          <span className="text-xs text-muted-foreground">{unit}</span>
        </div>
      </div>

      {/* Slider Track */}
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          disabled={disabled}
          className={`
            w-full h-2 rounded-full appearance-none cursor-pointer
            bg-secondary/50
            disabled:opacity-50 disabled:cursor-not-allowed
            ${colors.ring}
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-5
            [&::-webkit-slider-thumb]:h-5
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:${colors.bg}
            [&::-webkit-slider-thumb]:shadow-lg
            [&::-webkit-slider-thumb]:cursor-pointer
            [&::-webkit-slider-thumb]:transition-transform
            [&::-webkit-slider-thumb]:duration-150
            [&::-webkit-slider-thumb]:hover:scale-110
            [&::-moz-range-thumb]:w-5
            [&::-moz-range-thumb]:h-5
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:${colors.bg}
            [&::-moz-range-thumb]:border-0
            [&::-moz-range-thumb]:shadow-lg
            [&::-moz-range-thumb]:cursor-pointer
          `}
          style={{
            background: `linear-gradient(to right, var(--color-${accentColor}) 0%, var(--color-${accentColor}) ${percentage}%, var(--color-secondary) ${percentage}%, var(--color-secondary) 100%)`,
          }}
        />

        {/* Min/Max Labels */}
        <div className="flex justify-between mt-1">
          <span className="text-xs text-muted-foreground">{min}</span>
          <span className="text-xs text-muted-foreground">{max}</span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// Main Component
// ============================================================================

export const ControlSidebar = ({
  config,
  onConfigChange,
  disabled = false,
  showAdvanced: initialShowAdvanced = false,
}: ControlSidebarProps) => {
  const [showAdvanced, setShowAdvanced] = useState(initialShowAdvanced);

  const updateConfig = (key: keyof PhysicsConfig, value: number) => {
    onConfigChange({ ...config, [key]: value });
  };

  const resetToDefaults = () => {
    onConfigChange({
      initialVelocity: DEFAULT_INITIAL_VELOCITY,
      launchAngle: DEFAULT_LAUNCH_ANGLE,
      gravity: DEFAULT_GRAVITY,
      mass: DEFAULT_MASS,
      dragEnabled: false,
      dragCoefficient: DEFAULT_DRAG_COEFFICIENT,
      fluidDensity: DEFAULT_FLUID_DENSITY,
      crossSectionalArea: DEFAULT_CROSS_SECTIONAL_AREA,
    });
  };

  return (
    <div className="w-full max-w-xs space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-foreground">Launch Parameters</h3>
        <button
          onClick={resetToDefaults}
          disabled={disabled}
          className="p-2 rounded-lg bg-secondary/50 text-muted-foreground 
                     hover:bg-secondary hover:text-foreground
                     disabled:opacity-50 disabled:cursor-not-allowed
                     transition-colors duration-200 cursor-pointer"
          title="Reset to defaults"
        >
          <RotateCcw className="size-4" />
        </button>
      </div>

      {/* Primary Controls */}
      <div className="glass rounded-xl p-5 space-y-6">
        <Slider
          label="Initial Velocity"
          value={config.initialVelocity}
          min={5}
          max={50}
          step={1}
          unit="m/s"
          icon={<Gauge className="size-4" />}
          onChange={(v) => updateConfig("initialVelocity", v)}
          disabled={disabled}
          accentColor="accent"
        />

        <Slider
          label="Launch Angle"
          value={config.launchAngle}
          min={0}
          max={90}
          step={1}
          unit="°"
          icon={<Target className="size-4" />}
          onChange={(v) => updateConfig("launchAngle", v)}
          disabled={disabled}
          accentColor="accent"
        />
      </div>

      {/* Advanced Controls Toggle */}
      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="w-full flex items-center justify-between px-4 py-3 
                   glass rounded-xl cursor-pointer
                   hover:bg-secondary/30 transition-colors duration-200"
      >
        <span className="text-sm font-medium text-foreground">
          Environment Settings
        </span>
        {showAdvanced ? (
          <ChevronUp className="size-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="size-4 text-muted-foreground" />
        )}
      </button>

      {/* Advanced Controls */}
      {showAdvanced && (
        <div className="glass rounded-xl p-5 space-y-6 animate-slide-down">
          <Slider
            label="Gravity"
            value={config.gravity}
            min={1}
            max={25}
            step={0.1}
            unit="m/s²"
            icon={<Zap className="size-4" />}
            onChange={(v) => updateConfig("gravity", v)}
            disabled={disabled}
            accentColor="success"
          />

          <Slider
            label="Mass"
            value={config.mass}
            min={0.1}
            max={10}
            step={0.1}
            unit="kg"
            icon={<Weight className="size-4" />}
            onChange={(v) => updateConfig("mass", v)}
            disabled={disabled}
            accentColor="success"
          />

          {/* Presets */}
          <div className="pt-4 border-t border-border/50">
            <p className="text-xs text-muted-foreground mb-3 font-medium">
              Quick Presets
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { name: "Earth", gravity: 9.81 },
                { name: "Moon", gravity: 1.62 },
                { name: "Mars", gravity: 3.71 },
                { name: "Jupiter", gravity: 24.79 },
              ].map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => updateConfig("gravity", preset.gravity)}
                  disabled={disabled}
                  className={`
                    px-3 py-2 rounded-lg text-xs font-medium
                    transition-all duration-200 cursor-pointer
                    ${
                      Math.abs(config.gravity - preset.gravity) < 0.1
                        ? "bg-accent text-accent-foreground"
                        : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }
                    disabled:opacity-50 disabled:cursor-not-allowed
                  `}
                >
                  {preset.name}
                  <span className="block text-[10px] opacity-70">
                    {preset.gravity} m/s²
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Info Card */}
      <div className="glass rounded-xl p-4 space-y-2">
        <div className="flex items-center gap-2 text-accent">
          <Wind className="size-4" />
          <span className="text-sm font-medium">Air Resistance</span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Enable air resistance in the simulation to see realistic drag effects
          on the projectile trajectory.
        </p>
      </div>
    </div>
  );
};
