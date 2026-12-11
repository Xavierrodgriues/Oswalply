import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, FileText, Layers } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { categoriesQueryOptions, productBySlugQueryOptions } from "@/lib/oswalply-api";
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from "@/lib/oswalply-data";

export const Route = createFileRoute("/product/$productSlug")({
  head: ({ params }) => {
    const fallback = FALLBACK_PRODUCTS.find((p) => p.slug === params.productSlug);
    return {
      meta: [
        {
          title: fallback ? `${fallback.name} | Oswalply` : "Product Details | Oswalply",
        },
        {
          name: "description",
          content: fallback?.overview ?? "View product details and specifications at Oswalply.",
        },
      ],
    };
  },
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { productSlug } = Route.useParams();
  const { data: product, isLoading } = useQuery(productBySlugQueryOptions(productSlug));
  const { data: categories = FALLBACK_CATEGORIES } = useQuery(categoriesQueryOptions());

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl border border-border bg-muted" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-serif text-3xl text-foreground">Product not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This product may have moved or is no longer listed in the catalogue.
        </p>
        <Button asChild className="mt-6 bg-orange text-white hover:bg-orange/90">
          <Link to="/products">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Link>
        </Button>
      </div>
    );
  }

  const category = categories.find((c) => c.slug === product.category_slug);
  const combinedFaqs = product.faqs.length > 0 ? product.faqs : (category?.faqs ?? []);
  const attributeEntries = Object.entries(product.filter_attributes).filter(
    ([key, value]) => key !== "Brand" && Boolean(value),
  );

  return (
    <div className="bg-background">
      {/* Dark Charcoal Product Showcase Stage */}
      <section className="relative overflow-hidden bg-obsidian py-10 text-obsidian-foreground sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-orange/15 blur-3xl"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-white/65"
          >
            <Link to="/" className="hover:text-orange">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to="/products" className="hover:text-orange">
              Products
            </Link>
            {category && (
              <>
                <ChevronRight className="h-3.5 w-3.5" />
                <Link
                  to="/products/$categorySlug"
                  params={{ categorySlug: category.slug }}
                  className="hover:text-orange"
                >
                  {category.title}
                </Link>
              </>
            )}
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-orange">{product.name}</span>
          </nav>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-12">
            {/* Uniform Aspect-Ratio Product Image Frame */}
            <div data-aos="fade-right" className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-obsidian-card shadow-2xl">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={product.image_url}
                    alt={`${product.name} — ${product.brand}`}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent" />
                  <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2">
                    <Badge className="border-0 bg-orange px-3 py-1 text-xs font-semibold text-white">
                      {product.brand}
                    </Badge>
                    <span className="rounded-md border border-white/15 bg-obsidian/90 px-3 py-1 font-mono text-xs font-medium text-white backdrop-blur-xs">
                      Code: {product.product_code}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Product Headline, Overview & Primary Actions */}
            <div data-aos="fade-left" className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                {category && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-orange/40 bg-orange/15 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orange">
                    <Layers className="h-3 w-3" />
                    {category.title}
                  </span>
                )}
              </div>

              <h1 className="mt-4 font-serif text-3xl tracking-tight text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
                {product.name}
              </h1>

              <div className="mt-4 rounded-xl border-l-4 border-orange bg-obsidian-card px-4 py-3">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-orange">
                  Key Specification
                </p>
                <p className="mt-1 text-sm font-semibold text-white sm:text-base">
                  {product.key_spec}
                </p>
              </div>

              <p className="mt-5 text-base leading-relaxed text-white/75">{product.overview}</p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="bg-orange text-white hover:bg-orange/90">
                  <Link
                    to="/project-enquiries"
                    search={{
                      product: product.product_code,
                      name: product.name,
                      brand: product.brand,
                      category: product.category_slug,
                    }}
                  >
                    Enquire About This Product
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                {category && (
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-white/20 bg-transparent text-white hover:border-orange hover:bg-white/10 hover:text-white"
                  >
                    <Link to="/products/$categorySlug" params={{ categorySlug: category.slug }}>
                      More in {category.title}
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Spec Sheet & Enquiry Split */}
      <section className="bg-architectural-grid py-12 lg:py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Technical Specifications Matrix */}
          <div data-aos="fade-up" className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-obsidian text-white shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-obsidian-card px-6 py-4">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orange">
                    Specification Sheet
                  </p>
                  <h2 className="mt-0.5 font-serif text-xl text-white">Specifications</h2>
                </div>
                <span className="rounded-md border border-white/15 bg-obsidian px-3 py-1 font-mono text-xs text-white/85">
                  {product.product_code}
                </span>
              </div>

              <dl className="divide-y divide-white/10">
                <div className="grid grid-cols-1 gap-1 px-6 py-3.5 sm:grid-cols-3 sm:gap-4">
                  <dt className="text-xs font-medium text-white/55">Product / Model Code</dt>
                  <dd className="font-mono text-sm font-medium text-orange sm:col-span-2">
                    {product.product_code}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 px-6 py-3.5 sm:grid-cols-3 sm:gap-4">
                  <dt className="text-xs font-medium text-white/55">Brand</dt>
                  <dd className="text-sm font-medium text-white sm:col-span-2">{product.brand}</dd>
                </div>
                {product.specifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-1 gap-1 px-6 py-3.5 sm:grid-cols-3 sm:gap-4"
                  >
                    <dt className="text-xs font-medium text-white/55">{spec.label}</dt>
                    <dd className="text-sm text-white/90 sm:col-span-2">{spec.value}</dd>
                  </div>
                ))}
              </dl>

              {attributeEntries.length > 0 && (
                <div className="border-t border-white/10 bg-obsidian-card px-6 py-4">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">
                    Indexed Filter Attributes
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {attributeEntries.map(([key, value]) => (
                      <span
                        key={key}
                        className="rounded-md border border-white/10 bg-obsidian px-2.5 py-1 text-xs text-white/85"
                      >
                        <span className="text-white/50">{key}: </span>
                        <span className="font-semibold text-white">{value}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bold Coral-Orange Enquiry Callout Card */}
          <div data-aos="fade-up" data-aos-delay="100" className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-2xl bg-orange p-7 text-white shadow-xl sm:p-8">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-black/20 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
                  <FileText className="h-3.5 w-3.5" />
                  Product Enquiry
                </div>
                <h2 className="mt-5 font-serif text-2xl leading-snug text-white sm:text-3xl">
                  Interested in this product?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-white/95 sm:text-base">
                  Interested in this product? Tell us the size, finish or quantity you need.
                </p>

                <div className="mt-6 rounded-xl bg-black/15 p-4 backdrop-blur-xs">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80">
                    Auto-Attached Reference
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-white">
                    {product.product_code}
                  </p>
                  <ul className="mt-3 space-y-2 border-t border-white/15 pt-3 text-xs text-white/90">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Combine with other boards or fittings</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Attach reference photos or site drawings</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-7">
                <Button
                  asChild
                  size="lg"
                  className="w-full justify-between bg-obsidian text-white hover:bg-obsidian/90"
                >
                  <Link
                    to="/project-enquiries"
                    search={{
                      product: product.product_code,
                      name: product.name,
                      brand: product.brand,
                      category: product.category_slug,
                    }}
                  >
                    <span>Enquire About This Product</span>
                    <ArrowRight className="h-4 w-4 text-orange" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Model-specific or category FAQs */}
      {combinedFaqs.length > 0 && (
        <section data-aos="fade-up" className="border-t border-border bg-card py-14">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-orange">
              Product Guidance
            </p>
            <h2 className="mt-1.5 font-serif text-2xl tracking-tight text-foreground sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <Accordion type="single" collapsible className="mt-5 space-y-3">
              {combinedFaqs.map((faq, idx) => (
                <AccordionItem
                  key={faq.question}
                  value={`p-faq-${idx}`}
                  className="rounded-xl border border-border bg-background px-5 shadow-xs transition-colors data-[state=open]:border-orange"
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
        </section>
      )}
    </div>
  );
}
