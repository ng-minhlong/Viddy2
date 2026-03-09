import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const CTA = () => {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="relative overflow-hidden rounded-2xl border border-border gradient-bg px-8 py-16 text-center sm:px-16">
          {/* Glow */}
          <div className="pointer-events-none absolute inset-0 hero-glow" />

          <h2 className="relative text-3xl font-bold tracking-tight sm:text-4xl">
            Start Creating Viral Videos <span className="gradient-text">Today</span>
          </h2>
          <p className="relative mt-4 text-muted-foreground">
            Join thousands of creators already using ClipAI.
          </p>
          <div className="relative mt-8">
            <Button variant="default" size="lg" className="gap-2">
              Start Editing Free <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
