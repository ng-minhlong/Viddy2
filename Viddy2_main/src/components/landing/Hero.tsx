import { Button } from "@/components/ui/button";
import { Play, ArrowRight } from "lucide-react";
import EditorMockup from "./EditorMockup";

const Hero = () => {
  return (
    <section className="relative overflow-hidden">
      {/* Background glow */}
      <div className="hero-glow pointer-events-none absolute inset-0" />

      <div className="mx-auto max-w-7xl px-6 pb-20 pt-20 lg:pt-32">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left */}
          <div className="flex flex-col gap-6">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Now in public beta
            </div>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Create Viral Videos{" "}
              <span className="gradient-text">in Minutes</span>
            </h1>

            <p className="max-w-lg text-lg text-muted-foreground">
              Edit, add subtitles, effects, and memes directly in your browser. No downloads, no complexity.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button variant="default" size="lg" className="gap-2">
                Start Editing <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="lg" className="gap-2">
                <Play className="h-4 w-4" /> Watch Demo
              </Button>
            </div>
          </div>

          {/* Right - Editor Mockup */}
          <div className="animate-float">
            <EditorMockup />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
