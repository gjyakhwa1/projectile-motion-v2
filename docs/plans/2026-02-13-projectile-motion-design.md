# Design & Implementation Plan: Projectile Motion Visualization "Physics Lab"

## Date: 2026-02-13
## Topic: Projectile Motion Visualization

### 1. Overview
The "Physics Lab" projectile motion simulator is an educational web application designed for high school students. It balances interactive play with rigorous physical modeling, allowing users to explore how initial velocity, angle, gravity, and air resistance affect a projectile's path.

### 2. Architecture & Tech Stack
- **Framework**: Next.js 15+ (App Router)
- **Styling**: Tailwind CSS v4
- **Rendering**: HTML5 Canvas (for projectile and path) + SVG (for UI/Vectors)
- **Physics**: Custom 2D kinematics engine using Euler Integration.

### 3. Components
- **SimulationCanvas**: The primary view where the physics simulation is rendered.
- **Launcher (Cannon)**: An interactive SVG component that follows mouse/touch for aiming and power setting.
- **ControlSidebar**: 
  - **Environment**: Controls for gravity and fluid density (air/water/vacuum).
  - **Object**: Controls for initial velocity, launch angle, and mass.
- **TrajectoryComparison**: Logic to "freeze" a trajectory on the canvas to compare with a current one.
- **LiveDataTable**: A real-time readout of physics variables during simulation.

### 4. Physics Engine
The engine uses Euler integration to track position $(x, y)$ and velocity $(v_x, v_y)$:
1. **Drag Force**: $F_d = -0.5 \cdot \rho \cdot v^2 \cdot C_d \cdot A$
2. **Acceleration**: $\vec{a} = \vec{g} + (\vec{F}_d / m)$
3. **Step**: Update velocity and position based on $dt$.

### 5. Interaction Model
- **Hybrid Approach**: 
  - Direct manipulation of the launcher for angle and power.
  - Sidebar sliders for precise control and environment variables.

---

# Agile Implementation Plan

This plan follows an Agile Framework to build the Projectile Motion Visualization app in iterative phases (Sprints).

## Sprint 1: Foundation & Core Simulation
**Goal**: Set up the development environment and a basic 2D simulation with gravity.

### [NEW] [Project Setup](file:///home/gjyakhwa/projects/aitask-demo/package.json)
- Initialize Next.js 15+ project with Tailwind CSS v4.

### [NEW] [Physics Engine](file:///home/gjyakhwa/projects/aitask-demo/lib/physics.ts)
- Implement basic Euler Integration for position and gravity.

### [NEW] [Main Canvas](file:///home/gjyakhwa/projects/aitask-demo/components/SimulationCanvas.tsx)
- Render the projectile movement on a basic coordinate grid.

#### User Stories:
- **US1.1**: As a user, I want to see a projectile move across the screen so I can visualize basic motion.
- **US1.2**: As a developer, I want a clean Next.js setup so I can build features iteratively.

---

## Sprint 2: Interaction & Basic Controls
**Goal**: Implement the Hybrid interaction model for launch parameters.

### [NEW] [Launcher Component](file:///home/gjyakhwa/projects/aitask-demo/components/Launcher.tsx)
- Create an interactive SVG launcher (cannon) that users can drag to set angle and power.

### [NEW] [Control Sidebar](file:///home/gjyakhwa/projects/aitask-demo/components/ControlSidebar.tsx)
- Basic sliders for Initial Velocity and Angle.

#### User Stories:
- **US2.1**: As a user, I want to drag the cannon to set the launch angle so that it feels intuitive.
- **US2.2**: As a user, I want to use sliders for precise control of velocity and angle.

---

## Sprint 3: Realistic Physics & Visual Helpers
**Goal**: Add air resistance, variable gravity, and educational overlays.

### [MODIFY] [Physics Engine](file:///home/gjyakhwa/projects/aitask-demo/lib/physics.ts)
- Add aerodynamic drag calculations ($F_d$).

### [NEW] [Vector Arrows](file:///home/gjyakhwa/projects/aitask-demo/components/VectorOverlay.tsx)
- Dynamic SVG arrows showing Velocity ($v_x, v_y$) and Forces ($g, F_d$).

#### User Stories:
- **US3.1**: As a user, I want to see how air resistance affects the trajectory compared to a vacuum.
- **US3.2**: As a student, I want to see real-time vector arrows to understand how forces act on the object.

---

## Sprint 4: Data & Comparison
**Goal**: Implement trajectory comparison and real-time data logging.

### [NEW] [Trajectory Manager](file:///home/gjyakhwa/projects/aitask-demo/lib/trajectoryStore.ts)
- Logic to save and overlay multiple "ghost" trajectories.

### [NEW] [Live Data Table](file:///home/gjyakhwa/projects/aitask-demo/components/LiveDataTable.tsx)
- Real-time readout of time, position, and velocity components.

#### User Stories:
- **US4.1**: As a user, I want to "lock" a trajectory and then launch another to compare results.
- **US4.2**: As a student, I want to see numerical data for each point in the flight to use in my physics reports.

---

## Sprint 5: Polishing & UX
**Goal**: Final UI overhaul and performance optimization.

### [MODIFY] [Design System](file:///home/gjyakhwa/projects/aitask-demo/app/globals.css)
- Implement Glassmorphism and "Physics Lab" aesthetic using Tailwind v4.

### [NEW] [Environment Presets](file:///home/gjyakhwa/projects/aitask-demo/constants/presets.ts)
- Atmospheric presets for Earth, Moon, Mars, and Jupiter.

#### User Stories:
- **US5.1**: As a user, I want a visually stunning interface that feels like a premium educational tool.
- **US5.2**: As a user, I want to quickly switch between planetary presets to see different gravity effects.

---

## Verification Plan

### Automated Tests
- **Physics Validation**: Unit tests for `physics.ts` to ensure Euler integration matches analytical results for simple cases (vacuum).
- **Component Tests**: Check if sliders update the global simulation state.

### Manual Verification
- **Slingshot Test**: Launch projectile by dragging the launcher and verify it lands at the expected range.
- **Drag Test**: compare Earth (air) vs. Vacuum trajectories.
- **UI Review**: Verify glassmorphism effect and responsive layout on different screen sizes.
