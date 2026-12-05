import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, ChevronRight } from "lucide-react";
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
import { FALLBACK_CATEGORIES, PRODUCT_IMAGE_URL } from "@/lib/oswalply-data";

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
    <div>
      {/* Category Header */}
      <section className="bg-obsidian text-obsidian-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-white/65">
            <Link to="/" className="hover:text-orange">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to="/products" className="hover:text-orange">
              Products
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-white">{activeCategory.title}</span>
          </nav>

          <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
            <div data-aos="fade-right" className="lg:col-span-7">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orange">
                {activeCategory.title}
              </p>
              <h1 className="mt-2 font-serif text-3xl tracking-tight text-white sm:text-4xl lg:text-5xl">
                {activeCategory.tagline}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75">
                {activeCategory.range_text}
              </p>

              {activeCategory.browse_items.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Browse
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activeCategory.browse_items.map((item) => (
                      <Badge key={item} className="border-0 bg-orange text-white">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {activeCategory.brand_names.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Range Brands
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activeCategory.brand_names.map((brand) => (
                      <Link
                        key={brand}
                        to="/products"
                        search={{ category: activeCategory.slug, brand }}
                        className="inline-flex items-center rounded-md border border-white/15 bg-obsidian-card px-2.5 py-1 text-xs font-medium text-white transition-colors hover:border-orange hover:bg-orange"
                      >
                        {brand}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-7">
                <Button asChild size="lg" className="bg-orange text-white hover:bg-orange/90">
                  <Link to="/project-enquiries" search={{ category: activeCategory.slug }}>
                    {activeCategory.cta_label}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <div data-aos="fade-left" className="lg:col-span-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/15 bg-obsidian-card shadow-lg">
                <img
                  src={PRODUCT_IMAGE_URL}
                  alt={activeCategory.title}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Brand Marquee */}
      {activeCategory.brand_names.length > 0 && (
        <BrandMarquee label="Category Brands" items={activeCategory.brand_names} variant="light" />
      )}

      {/* Filterable Products in Category */}
      <section data-aos="fade-up" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ProductCatalogExplorer
          key={activeCategory.slug}
          products={products}
          categories={categories}
          lockedCategorySlug={activeCategory.slug}
        />
      </section>

      {/* Ranges from Supabase (when present) */}
      {ranges.length > 0 && (
        <section data-aos="fade-up" className="border-t border-border bg-secondary/25">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <h2 className="text-lg font-semibold text-foreground">
              Available Ranges in {activeCategory.title}
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ranges.map((range) => (
                <div key={range.id} className="rounded-lg border border-border bg-card p-4">
                  <p className="text-sm font-semibold text-foreground">
                    {range.brand ? `${range.brand} — ${range.name}` : range.name}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {range.range_details}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Oswalply + FAQs */}
      <section className="border-t border-border bg-secondary/40">
        <div
          data-aos="fade-up"
          className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8"
        >
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-obsidian bg-obsidian p-6 text-white shadow-sm sm:p-7">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange">
                <CheckCircle2 className="h-4 w-4" />
                <span>Why Choose Oswalply</span>
              </div>
              <p className="mt-4 text-base leading-relaxed text-white/90">
                {activeCategory.why_choose}
              </p>
              <div className="mt-6">
                <Button asChild className="bg-orange text-white hover:bg-orange/90">
                  <Link to="/project-enquiries" search={{ category: activeCategory.slug }}>
                    {activeCategory.cta_label}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-serif text-2xl tracking-tight text-foreground sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <Accordion type="single" collapsible className="mt-4">
              {activeCategory.faqs.map((faq, idx) => (
                <AccordionItem key={faq.question} value={`faq-${idx}`}>
                  <AccordionTrigger className="text-left text-sm font-medium sm:text-base">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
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
