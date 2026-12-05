import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Layers, Package } from "lucide-react";
import { useMemo } from "react";
import { BrandMarquee } from "@/components/BrandMarquee";
import { IsometricMaterialSvg } from "@/components/IsometricMaterialSvg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  aboutPageQueryOptions,
  categoriesQueryOptions,
  productsQueryOptions,
} from "@/lib/oswalply-api";
import {
  FALLBACK_ABOUT_CONTENT,
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  PRODUCT_IMAGE_URL,
} from "@/lib/oswalply-data";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us | Oswalply" },
      {
        name: "description",
        content: "Materials for homes, furniture and commercial interiors from Oswalply.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { data: page } = useQuery(aboutPageQueryOptions());
  const { data: categories = FALLBACK_CATEGORIES } = useQuery(categoriesQueryOptions());
  const { data: products = FALLBACK_PRODUCTS } = useQuery(productsQueryOptions());

  const content = page?.content ?? FALLBACK_ABOUT_CONTENT;

  const categoryStats = useMemo(() => {
    const map: Record<string, { count: number; imageUrl: string }> = {};
    for (const cat of categories) {
      const matching = products.filter((p) => p.category_slug === cat.slug);
      const customImg = matching.find((p) => p.image_url !== PRODUCT_IMAGE_URL)?.image_url;
      map[cat.slug] = {
        count: matching.length,
        imageUrl: customImg ?? PRODUCT_IMAGE_URL,
      };
    }
    return map;
  }, [categories, products]);

  return (
    <div>
      <section className="bg-obsidian text-obsidian-foreground">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div data-aos="fade-right" className="lg:col-span-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orange">
              About Us
            </p>
            <h1 className="mt-2 font-serif text-3xl tracking-tight text-white sm:text-4xl lg:text-5xl">
              {content.title}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-white/75">{content.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-orange text-white hover:bg-orange/90">
                <Link to="/products">
                  {content.button}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/25 bg-transparent text-white hover:border-orange hover:bg-white/10 hover:text-white"
              >
                <Link to="/project-enquiries">Get a Quote</Link>
              </Button>
            </div>
          </div>

          <div data-aos="fade-left" className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/15 bg-obsidian-card shadow-lg">
              <img
                src={PRODUCT_IMAGE_URL}
                alt="Oswalply interior materials selection"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <BrandMarquee
        label="Material Range"
        items={categories.map((c) => c.title)}
        variant="light"
        linkType="text"
      />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div data-aos="fade-up" className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orange">
              Explore Our Range
            </p>
            <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              Catalogue Categories
            </h2>
          </div>
          <Button asChild size="sm" className="bg-primary text-white hover:bg-orange">
            <Link to="/products">
              <span>Browse All Products</span>
              <ArrowRight className="ml-1.5 h-4 w-4 text-orange" />
            </Link>
          </Button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, idx) => {
            const stats = categoryStats[cat.slug];
            const imageUrl = stats?.imageUrl ?? PRODUCT_IMAGE_URL;
            const count = stats?.count ?? 0;

            return (
              <div key={cat.slug} data-aos="zoom-in-up" data-aos-delay={(idx % 3) * 75}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-orange hover:shadow-xl">
                  {/* Unified Charcoal & Coral-Orange 3D Visual Header */}
                  <div className="relative overflow-hidden bg-obsidian px-6 py-5 text-white">
                    <img
                      src={imageUrl}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 h-full w-full object-cover opacity-20 transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/90 to-obsidian/70" />

                    <div className="relative z-10 flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange font-mono text-xs font-bold text-white shadow-xs">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-orange">
                            Category
                          </span>
                        </div>
                        <h3 className="mt-3 text-lg font-bold leading-snug tracking-tight text-white">
                          {cat.title}
                        </h3>
                      </div>

                      <IsometricMaterialSvg />
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-orange">
                        {cat.tagline}
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                        {cat.description}
                      </p>

                      {cat.brand_names.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {cat.brand_names.slice(0, 3).map((b) => (
                            <Badge
                              key={b}
                              className="border-0 bg-accent text-xs font-semibold text-accent-foreground"
                            >
                              <Layers className="mr-1 h-3 w-3" />
                              {b}
                            </Badge>
                          ))}
                          {cat.brand_names.length > 3 && (
                            <Badge className="border-0 bg-secondary text-xs font-semibold text-foreground">
                              +{cat.brand_names.length - 3} more
                            </Badge>
                          )}
                        </div>
                      )}

                      <div className="mt-5 flex items-center justify-between rounded-lg bg-secondary/70 px-3.5 py-2.5 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                          <Package className="h-3.5 w-3.5 text-orange" />
                          {count} {count === 1 ? "Product listed" : "Products listed"}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {cat.brand_names.length}{" "}
                          {cat.brand_names.length === 1 ? "Brand" : "Brands"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 pt-1">
                      <Button
                        asChild
                        size="lg"
                        className="w-full justify-between bg-primary text-white transition-colors hover:bg-orange"
                      >
                        <Link to="/products/$categorySlug" params={{ categorySlug: cat.slug }}>
                          <span>Explore {cat.title}</span>
                          <ArrowRight className="h-4 w-4 text-orange transition-colors group-hover:text-white" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
