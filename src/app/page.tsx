import { SimulationCanvas } from "@/components/SimulationCanvas";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Rocket, Atom, Sparkles, Wind, Target, Gauge } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header - Floating navbar with glass effect */}
      <header className="fixed top-4 left-4 right-4 z-50">
        <div className="mx-auto max-w-7xl">
          <nav className="glass rounded-2xl border border-border/50 px-6 py-4 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 animate-slide-down">
                <div className="flex size-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Atom className="size-5" />
                </div>
                <div>
                  <h1 className="text-xl font-bold gradient-text">Physics Lab</h1>
                  <p className="text-xs text-muted-foreground font-medium">Projectile Motion Simulator</p>
                </div>
              </div>
              
              {/* Sprint Badge */}
              <div className="hidden sm:flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-success/10 border border-success/20">
                  <span className="size-2 rounded-full bg-success animate-pulse"></span>
                  <span className="text-xs font-medium text-success">Sprint 2 & 3</span>
                </div>
                <ThemeToggle />
              </div>
              
              <div className="sm:hidden">
                <ThemeToggle />
              </div>
            </div>
          </nav>
        </div>
      </header>

      {/* Main Content - Account for fixed navbar */}
      <main className="px-4 pt-28 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-12">
          {/* Hero Section */}
          <section className="space-y-6 text-center animate-fade-in pt-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-4 py-2 text-sm font-medium text-accent">
              <Sparkles className="size-4" />
              Interactive Physics Simulation
            </div>
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl leading-tight">
              <span className="gradient-text">Projectile Motion</span>
              <br />
              <span className="text-foreground">Visualization</span>
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground leading-relaxed">
              Explore the physics of projectile motion with real-time simulation.
              Drag the cannon to aim, adjust parameters, and watch how gravity and air resistance affect trajectories.
            </p>
          </section>

          {/* Simulation Canvas */}
          <section className="flex justify-center animate-scale-in">
            <SimulationCanvas />
          </section>

          {/* Feature Cards Grid */}
          <section className="grid gap-6 md:grid-cols-3 animate-slide-up">
            {/* Launcher Card */}
            <div className="glass rounded-2xl p-6 card-hover cursor-pointer">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex size-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Target className="size-5" />
                </div>
                <h3 className="text-xl font-bold">Interactive Launcher</h3>
              </div>
              <div className="space-y-3 text-muted-foreground leading-relaxed">
                <p>
                  <strong className="text-accent font-semibold">Drag</strong> the cannon to set your launch angle.
                  <strong className="text-accent font-semibold"> Scroll</strong> to adjust power.
                </p>
                <p className="text-sm">
                  The hybrid control system lets you aim intuitively while fine-tuning with precise sliders.
                </p>
              </div>
            </div>

            {/* Air Resistance Card */}
            <div className="glass rounded-2xl p-6 card-hover cursor-pointer">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                  <Wind className="size-5" />
                </div>
                <h3 className="text-xl font-bold">Air Resistance</h3>
              </div>
              <div className="space-y-3 text-muted-foreground leading-relaxed">
                <p>
                  Toggle <strong className="text-destructive font-semibold">aerodynamic drag</strong> to see 
                  realistic physics. The drag force follows the equation:
                </p>
                <p className="text-sm font-mono bg-secondary/30 rounded-lg px-3 py-2">
                  F<sub>d</sub> = -½ρv²C<sub>d</sub>A
                </p>
              </div>
            </div>

            {/* Vector Visualization Card */}
            <div className="glass rounded-2xl p-6 card-hover cursor-pointer">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex size-10 items-center justify-center rounded-xl bg-success/10 text-success">
                  <Gauge className="size-5" />
                </div>
                <h3 className="text-xl font-bold">Vector Arrows</h3>
              </div>
              <div className="space-y-3 text-muted-foreground leading-relaxed">
                <p>
                  Real-time <strong className="text-success font-semibold">force vectors</strong> show 
                  velocity, gravity, and drag acting on the projectile.
                </p>
                <p className="text-sm">
                  Toggle vectors on/off to focus on trajectory or force analysis.
                </p>
              </div>
            </div>
          </section>

          {/* Info Cards Grid */}
          <section className="grid gap-6 md:grid-cols-2 animate-slide-up">
            {/* About Card */}
            <div className="glass rounded-2xl p-6 card-hover cursor-pointer">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex size-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Rocket className="size-5" />
                </div>
                <h3 className="text-xl font-bold">About This Simulation</h3>
              </div>
              <div className="space-y-3 text-muted-foreground leading-relaxed">
                <p>
                  This simulation demonstrates projectile motion using{" "}
                  <strong className="text-accent font-semibold">Euler integration</strong> to
                  calculate position and velocity over time.
                </p>
                <p>
                  Sprint 2 added the interactive launcher and control sidebar.
                  Sprint 3 introduced air resistance and vector visualization.
                </p>
              </div>
            </div>

            {/* Physics Card */}
            <div className="glass rounded-2xl p-6 card-hover cursor-pointer">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex size-10 items-center justify-center rounded-xl bg-success/10 text-success">
                  <Atom className="size-5" />
                </div>
                <h3 className="text-xl font-bold">Physics Principles</h3>
              </div>
              <div className="space-y-3 text-muted-foreground leading-relaxed">
                <p>
                  The simulation models gravity and optional drag force.
                  Try different planetary presets (Earth, Moon, Mars, Jupiter) to see how gravity affects trajectories.
                </p>
                <div className="pt-3 border-t border-border/50">
                  <p className="text-sm text-accent/80 font-medium">
                    Compare trajectories with and without air resistance to understand real-world physics!
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center gap-4 text-center">
            <p className="text-sm text-muted-foreground">
              Built with{" "}
              <span className="text-accent font-semibold">Next.js 16</span>,{" "}
              <span className="text-accent font-semibold">Tailwind CSS v4</span>, and{" "}
              <span className="text-accent font-semibold">HTML5 Canvas</span>
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground/60">
              <span>React 19</span>
              <span className="size-1 rounded-full bg-muted-foreground/30"></span>
              <span>TypeScript</span>
              <span className="size-1 rounded-full bg-muted-foreground/30"></span>
              <span>Lucide Icons</span>
              <span className="size-1 rounded-full bg-muted-foreground/30"></span>
              <span>Euler Integration</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
