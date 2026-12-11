import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Layers } from "lucide-react";
import { useMemo } from "react";
import { BrandMarquee } from "@/components/BrandMarquee";
import { ProductCatalogExplorer } from "@/components/ProductCatalogExplorer";
import { Button } from "@/components/ui/button";
import {
  categoriesQueryOptions,
  productsPageQueryOptions,
  productsQueryOptions,
} from "@/lib/oswalply-api";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  FALLBACK_PRODUCTS_CONTENT,
} from "@/lib/oswalply-data";

export interface ProductsSearch {
  category?: string | undefined;
  brand?: string | undefined;
  q?: string | undefined;
}

export const Route = createFileRoute("/products/")({
  validateSearch: (search: Record<string, unknown>): ProductsSearch => ({
    category: typeof search["category"] === "string" ? search["category"] : undefined,
    brand: typeof search["brand"] === "string" ? search["brand"] : undefined,
    q: typeof search["q"] === "string" ? search["q"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Products | Oswalply" },
      {
        name: "description",
        content:
          "Browse Oswalply products by category or brand, search ranges, and enquire about price and availability.",
      },
    ],
  }),
  component: ProductsCataloguePage,
});

function ProductsCataloguePage() {
  const search = Route.useSearch();
  const { data: page } = useQuery(productsPageQueryOptions());
  const { data: categories = FALLBACK_CATEGORIES } = useQuery(categoriesQueryOptions());
  const { data: products = FALLBACK_PRODUCTS } = useQuery(productsQueryOptions());

  const content = page?.content ?? FALLBACK_PRODUCTS_CONTENT;

  const allBrands = useMemo(() => {
    const set = new Set<string>();
    for (const c of categories) {
      for (const b of c.brand_names) set.add(b);
    }
    return Array.from(set);
  }, [categories]);

  const productCountByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) {
      map[p.category_slug] = (map[p.category_slug] ?? 0) + 1;
    }
    return map;
  }, [products]);

  return (
    <div className="bg-background">
      {/* Open Architectural Hero without Side Image Boxes */}
      <section className="relative overflow-hidden border-b border-white/10 bg-obsidian py-14 text-obsidian-foreground sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full bg-orange/15 blur-3xl"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            data-aos="fade-up"
            className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end"
          >
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-orange/40 bg-orange/15 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orange">
                  <Layers className="h-3.5 w-3.5" />
                  Products Catalogue
                </span>
                <span className="font-mono text-xs text-white/55">
                  {products.length} Products &middot; {categories.length} Categories &middot;{" "}
                  {allBrands.length} Brands
                </span>
              </div>

              <h1 className="mt-4 font-serif text-4xl tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
                {content.title}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
                {content.description}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Button asChild size="lg" className="bg-orange text-white hover:bg-orange/90">
                <Link to="/project-enquiries">
                  Request a Project Quote
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/20 bg-transparent text-white hover:border-orange hover:bg-white/10 hover:text-white"
              >
                <Link to="/brands">Browse by Brand</Link>
              </Button>
            </div>
          </div>

          {/* Clean Full-Width Category Jump Strip */}
          {categories.length > 0 && (
            <div
              data-aos="fade-up"
              data-aos-delay="80"
              className="mt-10 border-t border-white/10 pt-7"
            >
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orange">
                Explore by Category
              </p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {categories.map((cat) => {
                  const count = productCountByCategory[cat.slug] ?? 0;
                  return (
                    <Link
                      key={cat.slug}
                      to="/products/$categorySlug"
                      params={{ categorySlug: cat.slug }}
                      className="group flex items-center justify-between rounded-xl border border-white/10 bg-obsidian-card px-4 py-3 transition-all hover:border-orange hover:bg-white/[0.06]"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-sm font-semibold text-white transition-colors group-hover:text-orange">
                          {cat.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-white/50">
                          {count} {count === 1 ? "item" : "items"}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-white/40 transition-all group-hover:translate-x-0.5 group-hover:text-orange" />
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      <BrandMarquee label="Brands" items={allBrands} variant="light" reverse />

      {/* Explorer Canvas with Subtle Architectural Grid */}
      <section className="bg-architectural-grid py-12 lg:py-16">
        <div data-aos="fade-up" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProductCatalogExplorer
            key={`${search.category ?? "all"}-${search.brand ?? "all"}-${search.q ?? ""}`}
            products={products}
            categories={categories}
            initialCategorySlug={search.category}
            initialBrand={search.brand}
            initialSearch={search.q}
            searchPlaceholder={content.search_placeholder}
            emptyTitle={content.empty_title}
            emptyDescription={content.empty_description}
          />
        </div>
      </section>

      {/* Bottom Consolidated Enquiry Callout */}
      <section className="border-t border-white/10 bg-obsidian py-14 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-orange">
              Combined Material Quote
            </p>
            <h2 className="mt-2 font-serif text-2xl tracking-tight text-white sm:text-3xl">
              Shortlisted multiple items or matching an existing material code?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/75">
              Send your brand preferences, thicknesses, finishes, or a photo of the sample label in
              a single Project Enquiry.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-orange" />
                Attach cutting lists or sketches
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-orange" />
                Combine boards, hardware &amp; adhesives
              </span>
            </div>
          </div>

          <Button asChild size="lg" className="shrink-0 bg-orange text-white hover:bg-orange/90">
            <Link to="/project-enquiries">
              Send Your Requirements
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
