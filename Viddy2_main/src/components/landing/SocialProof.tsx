const brands = ["YouTube", "TikTok", "Instagram", "Twitch", "Spotify"];

const SocialProof = () => {
  return (
    <section className="border-y border-border/50 bg-secondary/30 py-10">
      <div className="mx-auto max-w-7xl px-6 text-center">
        <p className="mb-6 text-sm text-muted-foreground">Trusted by 10,000+ creators worldwide</p>
        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-14">
          {brands.map((brand) => (
            <span
              key={brand}
              className="text-lg font-semibold tracking-wide text-muted-foreground/50"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SocialProof;
