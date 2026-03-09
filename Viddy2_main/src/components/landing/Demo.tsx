import { Check } from "lucide-react";
import EditorMockup from "./EditorMockup";

const points = [
  "Drag-and-drop timeline editing",
  "Real-time preview with instant playback",
  "One-click export for any platform",
  "AI-powered auto-editing suggestions",
];

const Demo = () => {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left */}
          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              A full editor, <span className="gradient-text">right in your browser</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              No heavy downloads. No complicated interfaces. Just open your browser and start creating professional-quality videos.
            </p>
            <ul className="mt-8 flex flex-col gap-3">
              {points.map((p) => (
                <li key={p} className="flex items-center gap-3 text-sm text-secondary-foreground">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Check className="h-3 w-3" />
                  </div>
                  {p}
                </li>
              ))}
            </ul>
          </div>

          {/* Right */}
          <div>
            <EditorMockup />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Demo;
