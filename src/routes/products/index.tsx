import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { BrandMarquee } from "@/components/BrandMarquee";
import { ProductCatalogExplorer } from "@/components/ProductCatalogExplorer";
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

  return (
    <div>
      <section className="bg-obsidian py-12 text-obsidian-foreground sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-aos="fade-up" className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orange">
              Products Catalogue
            </p>
            <h1 className="mt-2 font-serif text-3xl tracking-tight text-white sm:text-4xl lg:text-5xl">
              {content.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-white/75">{content.description}</p>
          </div>
        </div>
      </section>

      <BrandMarquee label="Brands" items={allBrands} variant="light" reverse />

      <div data-aos="fade-up" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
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
    </div>
  );
}
