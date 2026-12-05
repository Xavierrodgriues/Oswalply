import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { brandsPageQueryOptions, categoriesQueryOptions } from "@/lib/oswalply-api";
import { FALLBACK_BRANDS_CONTENT, FALLBACK_CATEGORIES } from "@/lib/oswalply-data";

export const Route = createFileRoute("/brands")({
  head: () => ({
    meta: [
      { title: "Brands | Oswalply" },
      {
        name: "description",
        content:
          "Browse the brands behind Oswalply plywood, fittings, laminates, kitchen products and interior materials.",
      },
    ],
  }),
  component: BrandsPage,
});

interface BrandSummary {
  name: string;
  categories: Array<{ slug: string; title: string }>;
}

function BrandsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const { data: page } = useQuery(brandsPageQueryOptions());
  const { data: categories = FALLBACK_CATEGORIES } = useQuery(categoriesQueryOptions());

  const content = page?.content ?? FALLBACK_BRANDS_CONTENT;

  const brands = useMemo<BrandSummary[]>(() => {
    const map = new Map<string, BrandSummary>();

    for (const cat of categories) {
      for (const brandName of cat.brand_names) {
        const existing = map.get(brandName);
        if (existing) {
          if (!existing.categories.some((c) => c.slug === cat.slug)) {
            existing.categories.push({ slug: cat.slug, title: cat.title });
          }
        } else {
          map.set(brandName, {
            name: brandName,
            categories: [{ slug: cat.slug, title: cat.title }],
          });
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [categories]);

  const visibleBrands = useMemo(() => {
    if (selectedCategory === "all") return brands;
    return brands.filter((b) => b.categories.some((c) => c.slug === selectedCategory));
  }, [brands, selectedCategory]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="font-mono text-xs font-medium uppercase tracking-widest text-sage">Brands</p>
        <h1 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {content.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          {content.description}
        </p>
      </div>

      {/* Category filter pills */}
      <div className="mt-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory("all")}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            selectedCategory === "all"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-foreground hover:bg-secondary"
          }`}
        >
          All Brands ({brands.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => setSelectedCategory(cat.slug)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              selectedCategory === cat.slug
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:bg-secondary"
            }`}
          >
            {cat.title}
          </button>
        ))}
      </div>

      {/* Brands Grid */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleBrands.map((brand) => (
          <div
            key={brand.name}
            className="flex flex-col justify-between rounded-lg border border-border bg-card p-6 transition-colors hover:border-foreground/25"
          >
            <div>
              <h2 className="text-lg font-semibold text-foreground">{brand.name}</h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {brand.categories.map((cat) => (
                  <Badge key={cat.slug} variant="secondary" className="text-xs">
                    {cat.title}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-border/70">
              <Button asChild variant="outline" size="sm" className="w-full justify-between">
                <Link to="/products" search={{ brand: brand.name }}>
                  <span>{content.button}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
