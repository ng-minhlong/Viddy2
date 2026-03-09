import { Captions, Sparkles, Music, Globe } from "lucide-react";

const features = [
  {
    icon: Captions,
    title: "Smart Subtitles",
    description: "Auto-generate stylish subtitles with highlights and emojis.",
  },
  {
    icon: Sparkles,
    title: "Meme Effects",
    description: "Add zooms, shakes, and viral meme effects with one click.",
  },
  {
    icon: Music,
    title: "Beat Sync Editing",
    description: "Automatically cut videos to match music beats.",
  },
  {
    icon: Globe,
    title: "Browser Video Editor",
    description: "Edit videos directly in your browser with no installation.",
  },
];

const Features = () => {
  return (
    <section id="features" className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-14 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to go <span className="gradient-text">viral</span>
          </h2>
          <p className="mt-4 text-muted-foreground">Powerful tools that make video editing effortless.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mb-2 font-semibold text-foreground">{f.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
