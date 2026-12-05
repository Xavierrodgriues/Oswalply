import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

interface BrandMarqueeProps {
  items: string[];
  label?: string | undefined;
  variant?: "dark" | "light" | undefined;
  reverse?: boolean | undefined;
  linkType?: "brand" | "text" | undefined;
}

export function BrandMarquee({
  items,
  label,
  variant = "dark",
  reverse = false,
  linkType = "brand",
}: BrandMarqueeProps) {
  const isDark = variant === "dark";
  const trackItems = [...items, ...items];

  return (
    <div
      className={cn(
        "marquee-container relative overflow-hidden border-y",
        isDark
          ? "border-white/10 bg-obsidian text-obsidian-foreground"
          : "border-border bg-secondary/60 text-foreground",
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {label && (
          <div className="hidden shrink-0 items-center gap-2 pr-2 sm:flex">
            <span className="h-2 w-2 rounded-full bg-orange" />
            <span
              className={cn(
                "font-mono text-[11px] font-semibold uppercase tracking-widest",
                isDark ? "text-white/80" : "text-muted-foreground",
              )}
            >
              {label}
            </span>
          </div>
        )}

        <div className="relative flex-1 overflow-hidden">
          <div
            className={cn(
              "pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r to-transparent",
              isDark ? "from-obsidian" : "from-secondary/80",
            )}
          />
          <div
            className={cn(
              "pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l to-transparent",
              isDark ? "from-obsidian" : "from-secondary/80",
            )}
          />

          <div className={cn(reverse ? "animate-marquee-reverse" : "animate-marquee", "gap-3")}>
            {trackItems.map((item, idx) =>
              linkType === "brand" ? (
                <Link
                  key={`${item}-${idx}`}
                  to="/products"
                  search={{ brand: item }}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                    isDark
                      ? "border-white/15 bg-obsidian-card text-white/90 hover:border-orange hover:bg-orange hover:text-white"
                      : "border-border bg-white text-foreground hover:border-orange hover:text-orange",
                  )}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-orange" />
                  <span>{item}</span>
                </Link>
              ) : (
                <span
                  key={`${item}-${idx}`}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium",
                    isDark
                      ? "border-white/15 bg-obsidian-card text-white/90"
                      : "border-border bg-white text-foreground",
                  )}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-orange" />
                  <span>{item}</span>
                </span>
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
