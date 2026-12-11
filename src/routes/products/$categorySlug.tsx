import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, ChevronRight, Layers, Sparkles } from "lucide-react";
import { BrandMarquee } from "@/components/BrandMarquee";
import { ProductCatalogExplorer } from "@/components/ProductCatalogExplorer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  categoriesQueryOptions,
  categoryBySlugQueryOptions,
  productsQueryOptions,
  rangesQueryOptions,
} from "@/lib/oswalply-api";
import { FALLBACK_CATEGORIES } from "@/lib/oswalply-data";

export const Route = createFileRoute("/products/$categorySlug")({
  head: ({ params }) => {
    const match = FALLBACK_CATEGORIES.find((c) => c.slug === params.categorySlug);
    return {
      meta: [
        {
          title: match ? `${match.title} | Oswalply` : "Products | Oswalply",
        },
        {
          name: "description",
          content: match?.description ?? "Browse Oswalply product ranges.",
        },
      ],
    };
  },
  component: CategoryDetailPage,
});

function CategoryDetailPage() {
  const { categorySlug } = Route.useParams();
  const { data: category, isLoading: isCategoryLoading } = useQuery(
    categoryBySlugQueryOptions(categorySlug),
  );
  const { data: categories = FALLBACK_CATEGORIES } = useQuery(categoriesQueryOptions());
  const { data: products = [] } = useQuery(productsQueryOptions(categorySlug));
  const { data: ranges = [] } = useQuery(rangesQueryOptions(categorySlug));

  if (!isCategoryLoading && !category) {
    throw notFound();
  }

  const activeCategory = category ?? FALLBACK_CATEGORIES.find((c) => c.slug === categorySlug);

  if (!activeCategory) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm text-muted-foreground">Category not found.</p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/products">Back to Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-background">
      {/* Open Architectural Category Hero — Clean Editorial Layout */}
      <section className="relative overflow-hidden border-b border-white/10 bg-obsidian text-obsidian-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full bg-orange/15 blur-3xl"
        />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-white/65">
            <Link to="/" className="hover:text-orange">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to="/products" className="hover:text-orange">
              Products
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-orange">{activeCategory.title}</span>
          </nav>

          <div
            data-aos="fade-up"
            className="mt-6 flex flex-col justify-between gap-8 lg:flex-row lg:items-end"
          >
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-orange/40 bg-orange/15 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orange">
                  <Layers className="h-3.5 w-3.5" />
                  {activeCategory.title}
                </span>
                <span className="font-mono text-xs text-white/55">
                  {products.length} {products.length === 1 ? "Product" : "Products"} &middot;{" "}
                  {activeCategory.brand_names.length}{" "}
                  {activeCategory.brand_names.length === 1 ? "Brand" : "Brands"}
                </span>
              </div>

              <h1 className="mt-4 font-serif text-4xl tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
                {activeCategory.tagline}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
                {activeCategory.range_text}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Button asChild size="lg" className="bg-orange text-white hover:bg-orange/90">
                <Link to="/project-enquiries" search={{ category: activeCategory.slug }}>
                  {activeCategory.cta_label}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/20 bg-transparent text-white hover:border-orange hover:bg-white/10 hover:text-white"
              >
                <Link to="/products">All Categories</Link>
              </Button>
            </div>
          </div>

          {(activeCategory.browse_items.length > 0 || activeCategory.brand_names.length > 0) && (
            <div
              data-aos="fade-up"
              data-aos-delay="80"
              className="mt-9 flex flex-col gap-5 border-t border-white/10 pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
            >
              {activeCategory.browse_items.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-white/50">
                    Browse:
                  </span>
                  {activeCategory.browse_items.map((item) => (
                    <Badge key={item} className="border-0 bg-orange text-white">
                      {item}
                    </Badge>
                  ))}
                </div>
              )}

              {activeCategory.brand_names.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-white/50">
                    Range Brands:
                  </span>
                  {activeCategory.brand_names.map((brand) => (
                    <Link
                      key={brand}
                      to="/products"
                      search={{ category: activeCategory.slug, brand }}
                      className="inline-flex items-center rounded-full border border-white/15 bg-obsidian-card px-3 py-1 text-xs font-medium text-white transition-colors hover:border-orange hover:bg-orange"
                    >
                      {brand}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Category Brand Marquee */}
      {activeCategory.brand_names.length > 0 && (
        <BrandMarquee label="Category Brands" items={activeCategory.brand_names} variant="light" />
      )}

      {/* Filterable Products in Category */}
      <section className="bg-architectural-grid py-12 lg:py-16">
        <div data-aos="fade-up" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProductCatalogExplorer
            key={activeCategory.slug}
            products={products}
            categories={categories}
            lockedCategorySlug={activeCategory.slug}
          />
        </div>
      </section>

      {/* Ranges from Supabase (when present) */}
      {ranges.length > 0 && (
        <section
          data-aos="fade-up"
          className="border-t border-white/10 bg-obsidian py-14 text-white"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-6">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-orange">
                  Range Directory
                </p>
                <h2 className="mt-1.5 font-serif text-2xl tracking-tight text-white sm:text-3xl">
                  Available Ranges in {activeCategory.title}
                </h2>
              </div>
              <span className="font-mono text-xs text-white/55">{ranges.length} Ranges Listed</span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ranges.map((range, idx) => (
                <div
                  key={range.id}
                  className="rounded-xl border border-white/10 bg-obsidian-card p-5 transition-all hover:border-orange/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-orange">
                      <Sparkles className="h-3 w-3" />
                      Range {String(idx + 1).padStart(2, "0")}
                    </span>
                    {range.brand && (
                      <Badge className="border-0 bg-white/10 text-[11px] font-medium text-white">
                        {range.brand}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-3 text-base font-semibold text-white">
                    {range.brand ? `${range.brand} — ${range.name}` : range.name}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                    {range.range_details}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Oswalply + FAQs */}
      <section className="border-t border-border bg-card bg-architectural-grid py-14 lg:py-16">
        <div
          data-aos="fade-up"
          className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8"
        >
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-obsidian p-7 text-white shadow-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-orange/15 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orange">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Why Choose Oswalply</span>
              </div>
              <p className="mt-5 font-serif text-2xl leading-snug text-white">
                {activeCategory.why_choose}
              </p>
              <div className="mt-7 border-t border-white/10 pt-5">
                <Button
                  asChild
                  className="w-full bg-orange text-white hover:bg-orange/90 sm:w-auto"
                >
                  <Link to="/project-enquiries" search={{ category: activeCategory.slug }}>
                    {activeCategory.cta_label}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-orange">
              Specification Guide
            </p>
            <h2 className="mt-1.5 font-serif text-2xl tracking-tight text-foreground sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <Accordion type="single" collapsible className="mt-5 space-y-3">
              {activeCategory.faqs.map((faq, idx) => (
                <AccordionItem
                  key={faq.question}
                  value={`faq-${idx}`}
                  className="rounded-xl border border-border bg-white px-5 shadow-xs transition-colors data-[state=open]:border-orange"
                >
                  <AccordionTrigger className="py-4 text-left text-sm font-semibold text-foreground hover:no-underline sm:text-base">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>
    </div>
  );
}
