import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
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
        <div className="h-96 animate-pulse rounded-xl border border-border bg-muted" />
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
        <Button asChild className="mt-6">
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link to="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/products" className="hover:text-foreground">
          Products
        </Link>
        {category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              to="/products/$categorySlug"
              params={{ categorySlug: category.slug }}
              className="hover:text-foreground"
            >
              {category.title}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-foreground">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Product Image */}
        <div data-aos="fade-right" className="lg:col-span-6">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-muted">
            <img
              src={product.image_url}
              alt={`${product.name} — ${product.brand}`}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Product Overview & Specs */}
        <div data-aos="fade-left" className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-0 bg-orange text-white">{product.brand}</Badge>
            {category && <Badge variant="outline">{category.title}</Badge>}
            <span className="rounded bg-obsidian px-2.5 py-0.5 font-mono text-xs font-medium text-white">
              Code: {product.product_code}
            </span>
          </div>

          <h1 className="mt-4 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-2 text-sm font-semibold text-orange">{product.key_spec}</p>

          <p className="mt-4 text-base leading-relaxed text-muted-foreground">{product.overview}</p>

          {/* Specifications Table */}
          <div className="mt-7 rounded-lg border border-border bg-card">
            <div className="border-b border-border px-5 py-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Specifications
              </h2>
            </div>
            <dl className="divide-y divide-border/70">
              <div className="grid grid-cols-1 gap-1 px-5 py-3 sm:grid-cols-3 sm:gap-4">
                <dt className="text-xs font-medium text-muted-foreground">Product / Model Code</dt>
                <dd className="font-mono text-sm text-foreground sm:col-span-2">
                  {product.product_code}
                </dd>
              </div>
              {product.specifications.map((spec) => (
                <div
                  key={spec.label}
                  className="grid grid-cols-1 gap-1 px-5 py-3 sm:grid-cols-3 sm:gap-4"
                >
                  <dt className="text-xs font-medium text-muted-foreground">{spec.label}</dt>
                  <dd className="text-sm text-foreground sm:col-span-2">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Enquiry prompt & CTA */}
          <div className="mt-7 rounded-lg border border-border bg-secondary/50 p-5">
            <p className="text-sm leading-relaxed text-foreground">
              Interested in this product? Tell us the size, finish or quantity you need.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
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
                <Button asChild variant="outline">
                  <Link to="/products/$categorySlug" params={{ categorySlug: category.slug }}>
                    More in {category.title}
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Model-specific or category FAQs */}
      {combinedFaqs.length > 0 && (
        <section data-aos="fade-up" className="mt-14 border-t border-border pt-10">
          <div className="max-w-3xl">
            <h2 className="font-serif text-2xl tracking-tight text-foreground sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <Accordion type="single" collapsible className="mt-4">
              {combinedFaqs.map((faq, idx) => (
                <AccordionItem key={faq.question} value={`p-faq-${idx}`}>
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
        </section>
      )}
    </div>
  );
}
