import { Button } from "@/components/ui/button";
import { Flame, Mic, Laugh, Play } from "lucide-react";

const templates = [
  { title: "TikTok Viral", icon: Flame, color: "bg-primary/15 text-primary" },
  { title: "Podcast Clip", icon: Mic, color: "bg-accent/15 text-accent" },
  { title: "Meme Edit", icon: Laugh, color: "bg-destructive/15 text-destructive" },
  { title: "YouTube Shorts", icon: Play, color: "bg-primary/15 text-primary" },
];

const Templates = () => {
  return (
    <section id="templates" className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-14 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Start with a <span className="gradient-text">template</span>
          </h2>
          <p className="mt-4 text-muted-foreground">Pick a template and customize it in seconds.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {templates.map((t) => (
            <div
              key={t.title}
              className="group flex flex-col items-center rounded-xl border border-border bg-card p-6 text-center transition-all duration-300 hover:border-primary/40 hover:-translate-y-1"
            >
              {/* Preview thumbnail placeholder */}
              <div className="mb-4 flex aspect-[9/16] w-full items-center justify-center rounded-lg bg-muted">
                <div className={`flex h-12 w-12 items-center justify-center rounded-full ${t.color}`}>
                  <t.icon className="h-6 w-6" />
                </div>
              </div>
              <h3 className="mb-3 font-semibold text-foreground">{t.title}</h3>
              <Button variant="secondary" size="sm" className="w-full">
                Use Template
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Templates;
