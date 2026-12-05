import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Layers, Package } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { BrandMarquee } from "@/components/BrandMarquee";
import { IsometricMaterialSvg } from "@/components/IsometricMaterialSvg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  brandsPageQueryOptions,
  categoriesQueryOptions,
  productsQueryOptions,
} from "@/lib/oswalply-api";
import {
  FALLBACK_BRANDS_CONTENT,
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  PRODUCT_IMAGE_URL,
} from "@/lib/oswalply-data";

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
  categories: Array<{ slug: string; title: string; description: string }>;
  productCount: number;
  sampleCode?: string | undefined;
  imageUrl: string;
}

function getBrandInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length >= 2) {
    return `${words[0]?.[0] ?? ""}${words[1]?.[0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

const CARDS_PER_PAGE = 6;

function BrandsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const { data: page } = useQuery(brandsPageQueryOptions());
  const { data: categories = FALLBACK_CATEGORIES } = useQuery(categoriesQueryOptions());
  const { data: products = FALLBACK_PRODUCTS } = useQuery(productsQueryOptions());

  const content = page?.content ?? FALLBACK_BRANDS_CONTENT;

  const brands = useMemo<BrandSummary[]>(() => {
    const map = new Map<string, BrandSummary>();

    for (const cat of categories) {
      for (const brandName of cat.brand_names) {
        const brandProducts = products.filter((p) => p.brand === brandName);
        const customImg = brandProducts.find((p) => p.image_url !== PRODUCT_IMAGE_URL)?.image_url;
        const existing = map.get(brandName);
        if (existing) {
          if (!existing.categories.some((c) => c.slug === cat.slug)) {
            existing.categories.push({
              slug: cat.slug,
              title: cat.title,
              description: cat.description,
            });
          }
        } else {
          map.set(brandName, {
            name: brandName,
            categories: [
              {
                slug: cat.slug,
                title: cat.title,
                description: cat.description,
              },
            ],
            productCount: brandProducts.length,
            sampleCode: brandProducts[0]?.product_code,
            imageUrl: customImg ?? PRODUCT_IMAGE_URL,
          });
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [categories, products]);

  const visibleBrands = useMemo(() => {
    if (selectedCategory === "all") return brands;
    return brands.filter((b) => b.categories.some((c) => c.slug === selectedCategory));
  }, [brands, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(visibleBrands.length / CARDS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * CARDS_PER_PAGE;
  const paginatedBrands = useMemo(
    () => visibleBrands.slice(startIndex, startIndex + CARDS_PER_PAGE),
    [visibleBrands, startIndex],
  );

  useEffect(() => {
    void import("aos").then((mod) => {
      mod.default.refresh();
    });
  }, [safePage, selectedCategory]);

  const handleCategorySelect = (slug: string) => {
    setSelectedCategory(slug);
    setCurrentPage(1);
  };

  const handlePageChange = (pageNum: number) => {
    setCurrentPage(pageNum);
    const gridEl = document.getElementById("brands-grid");
    gridEl?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      <section className="bg-obsidian py-12 text-obsidian-foreground sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-aos="fade-up" className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orange">
              Brands
            </p>
            <h1 className="mt-2 font-serif text-3xl tracking-tight text-white sm:text-4xl lg:text-5xl">
              {content.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/75">{content.description}</p>
          </div>
        </div>
      </section>

      <BrandMarquee label="Partner Brands" items={brands.map((b) => b.name)} variant="light" />

      <div id="brands-grid" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Category filter pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleCategorySelect("all")}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              selectedCategory === "all"
                ? "border-orange bg-orange text-white shadow-xs"
                : "border-border bg-white text-foreground hover:border-orange hover:text-orange"
            }`}
          >
            All Brands ({brands.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => handleCategorySelect(cat.slug)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                selectedCategory === cat.slug
                  ? "border-orange bg-orange text-white shadow-xs"
                  : "border-border bg-white text-foreground hover:border-orange hover:text-orange"
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>

        {/* Unified Colorful Brand Cards (6 per page) */}
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {paginatedBrands.map((brand, idx) => {
            const primaryCat = brand.categories[0];
            const displayNumber = startIndex + idx + 1;

            return (
              <div key={brand.name} data-aos="zoom-in-up" data-aos-delay={(idx % 3) * 75}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-orange hover:shadow-xl">
                  {/* Unified Charcoal & Coral-Orange 3D Visual Header */}
                  <div className="relative overflow-hidden bg-obsidian px-6 py-5 text-white">
                    <img
                      src={brand.imageUrl}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 h-full w-full object-cover opacity-20 transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/90 to-obsidian/70" />

                    <div className="relative z-10 flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange font-mono text-xs font-bold text-white shadow-xs">
                            {getBrandInitials(brand.name)}
                          </span>
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-orange">
                            Brand {String(displayNumber).padStart(2, "0")}
                          </span>
                        </div>
                        <h2 className="mt-3 truncate text-xl font-bold tracking-tight text-white">
                          {brand.name}
                        </h2>
                      </div>

                      <IsometricMaterialSvg />
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex flex-wrap gap-1.5">
                        {brand.categories.map((cat) => (
                          <Badge
                            key={cat.slug}
                            className="border-0 bg-accent text-xs font-semibold text-accent-foreground"
                          >
                            <Layers className="mr-1 h-3 w-3" />
                            {cat.title}
                          </Badge>
                        ))}
                      </div>

                      {primaryCat && (
                        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                          {primaryCat.description}
                        </p>
                      )}

                      <div className="mt-5 flex items-center justify-between rounded-lg bg-secondary/70 px-3.5 py-2.5 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                          <Package className="h-3.5 w-3.5 text-orange" />
                          {brand.productCount}{" "}
                          {brand.productCount === 1 ? "Product listed" : "Products listed"}
                        </span>
                        {brand.sampleCode && (
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {brand.sampleCode}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 pt-1">
                      <Button
                        asChild
                        size="lg"
                        className="w-full justify-between bg-primary text-white transition-colors hover:bg-orange"
                      >
                        <Link to="/products" search={{ brand: brand.name }}>
                          <span>{content.button}</span>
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

        {/* Pagination Controls */}
        {visibleBrands.length > 0 && (
          <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-xl border border-border bg-white px-5 py-4 sm:flex-row">
            <p className="text-xs font-medium text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {startIndex + 1}–{Math.min(startIndex + CARDS_PER_PAGE, visibleBrands.length)}
              </span>{" "}
              of <span className="font-semibold text-foreground">{visibleBrands.length}</span>{" "}
              brands
            </p>

            {totalPages > 1 && (
              <nav aria-label="Brands pagination" className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => handlePageChange(safePage - 1)}
                  className="gap-1"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </Button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    aria-current={safePage === pageNum ? "page" : undefined}
                    onClick={() => handlePageChange(pageNum)}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md font-mono text-xs font-semibold transition-colors ${
                      safePage === pageNum
                        ? "bg-orange text-white shadow-xs"
                        : "border border-border bg-white text-foreground hover:border-orange hover:text-orange"
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => handlePageChange(safePage + 1)}
                  className="gap-1"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </nav>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
