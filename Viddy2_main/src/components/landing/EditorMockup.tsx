const EditorMockup = () => {
    return (
      <div className="rounded-xl border border-border bg-card p-2 shadow-2xl glow-primary">
        {/* Title bar */}
        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <div className="flex gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-destructive/60" />
            <div className="h-2.5 w-2.5 rounded-full bg-accent/40" />
            <div className="h-2.5 w-2.5 rounded-full bg-primary/40" />
          </div>
          <span className="ml-2 text-xs text-muted-foreground">ClipAI Editor</span>
        </div>
  
        {/* Editor body */}
        <div className="flex flex-col gap-2 p-3">
          {/* Video preview area */}
          <div className="flex aspect-video items-center justify-center rounded-lg bg-muted">
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/20">
                <div className="h-0 w-0 border-l-[10px] border-t-[6px] border-b-[6px] border-l-primary border-t-transparent border-b-transparent ml-1" />
              </div>
              <span className="text-xs text-muted-foreground">Preview</span>
            </div>
          </div>
  
          {/* Text layer */}
          <div className="flex items-center gap-2 rounded-md bg-secondary px-3 py-2">
            <span className="text-xs font-medium text-primary">T</span>
            <div className="h-1.5 w-24 rounded-full bg-primary/30" />
            <div className="h-1.5 w-16 rounded-full bg-accent/30" />
          </div>
  
          {/* Timeline */}
          <div className="rounded-md bg-muted p-2">
            <div className="flex items-center gap-1">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="h-6 flex-1 rounded-sm"
                  style={{
                    backgroundColor: i < 4
                      ? "hsl(217 91% 60% / 0.3)"
                      : i < 8
                        ? "hsl(270 80% 65% / 0.25)"
                        : "hsl(240 5% 30% / 0.4)",
                  }}
                />
              ))}
            </div>
            <div className="mt-1.5 flex items-center gap-1">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="h-3 flex-1 rounded-sm bg-secondary"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  export default EditorMockup;
  