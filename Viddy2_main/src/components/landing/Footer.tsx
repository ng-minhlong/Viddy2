import { Sparkles } from "lucide-react";

const columns = [
  {
    title: "Product",
    links: ["Features", "Templates", "Pricing"],
  },
  {
    title: "Resources",
    links: ["Docs", "Tutorials", "Blog"],
  },
  {
    title: "Company",
    links: ["About", "Contact"],
  },
  {
    title: "Legal",
    links: ["Privacy", "Terms"],
  },
];

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card/50 py-14">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-1">
            <a href="#" className="flex items-center gap-2 text-lg font-bold text-foreground">
              <Sparkles className="h-5 w-5 text-primary" />
              ClipAI
            </a>
            <p className="mt-3 text-sm text-muted-foreground">
              AI-powered video editing for the next generation of creators.
            </p>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="mb-3 text-sm font-semibold text-foreground">{col.title}</h4>
              <ul className="flex flex-col gap-2">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} ClipAI. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
