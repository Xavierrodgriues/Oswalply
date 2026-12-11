import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Layers,
  Package,
  PackageSearch,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { BrandMarquee } from "@/components/BrandMarquee";
import { IsometricMaterialSvg } from "@/components/IsometricMaterialSvg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { cn } from "@/lib/utils";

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

const CATEGORY_BACKDROP_IMAGES: Record<string, string> = {
  "plywood-boards": "/images/hero-plywood-boards.jpg",
  "hardware-accessories": "/images/hero-hardware.jpg",
  "modular-kitchens-appliances": "/images/hero-modular-kitchen.jpg",
  laminates: "/images/hero-laminates.jpg",
  veneers: "/images/about-interior-finish.jpg",
  "soffits-profiles": "/images/about-craft-studio.jpg",
  "adhesives-tapes-fasteners": "/images/about-showroom.jpg",
  mattresses: "/images/oswalply-materials.jpg",
};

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
  const [searchQuery, setSearchQuery] = useState<string>("");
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
        const fallbackBackdrop = CATEGORY_BACKDROP_IMAGES[cat.slug] ?? PRODUCT_IMAGE_URL;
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
            imageUrl: customImg ?? fallbackBackdrop,
          });
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [categories, products]);

  const visibleBrands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return brands.filter((b) => {
      if (selectedCategory !== "all" && !b.categories.some((c) => c.slug === selectedCategory)) {
        return false;
      }
      if (q.length > 0) {
        const haystack = [
          b.name,
          b.sampleCode ?? "",
          ...b.categories.map((c) => `${c.title} ${c.description}`),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [brands, selectedCategory, searchQuery]);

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
  }, [safePage, selectedCategory, searchQuery]);

  const handleCategorySelect = (slug: string) => {
    setSelectedCategory(slug);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setCurrentPage(1);
  };

  const handlePageChange = (pageNum: number) => {
    setCurrentPage(pageNum);
    const gridEl = document.getElementById("brands-grid");
    gridEl?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const hasFilters = selectedCategory !== "all" || searchQuery.trim().length > 0;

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
                  <Compass className="h-3.5 w-3.5" />
                  Brands Directory
                </span>
                <span className="font-mono text-xs text-white/55">
                  {brands.length} Partner Brands &middot; {categories.length} Categories &middot;{" "}
                  {products.length} Products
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
                <Link to="/products">
                  Explore All Products
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/20 bg-transparent text-white hover:border-orange hover:bg-white/10 hover:text-white"
              >
                <Link to="/project-enquiries">Submit Brand Enquiry</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <BrandMarquee label="Partner Brands" items={brands.map((b) => b.name)} variant="light" />

      {/* Specifying by Brand Code Split Callout */}
      <section className="border-b border-border bg-card py-14 lg:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div data-aos="fade-right" className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-border bg-obsidian shadow-xl">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src="/images/about-showroom.jpg"
                  alt="Oswalply showroom laminate books, veneer swatches, and hardware samples"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-orange px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                  Brand Code Matching
                </span>
              </div>
            </div>
          </div>

          <div data-aos="fade-left" className="lg:col-span-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-orange">
              01 / Request by Brand or Code
            </p>
            <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              Have a brand name, shade code, or sample label ready?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Whether you are specifying across multiple laminate catalogues, matching an existing
              cabinet hinge, or sourcing one brand&apos;s plywood alongside another&apos;s fittings,
              share your brand preferences and model numbers in one enquiry.
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-foreground">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-orange" />
                <span>Include exact laminate design codes or close-up label photos</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-orange" />
                <span>Mix brands freely inside a single material list</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-orange" />
                <span>Request physical swatch comparisons before final sign-off</span>
              </li>
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-orange text-white hover:bg-orange/90">
                <Link to="/project-enquiries">
                  Send Brand Enquiry
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/contact">Talk to Oswalply</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Brand Directory inside Architectural Grid */}
      <section id="brands-grid" className="bg-architectural-grid py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Crisp White Brand Filter & Search Console */}
          <div
            data-aos="fade-up"
            className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-orange/10 text-orange">
                  <SlidersHorizontal className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orange">
                    Filter &amp; Find Brands
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Showing <strong className="text-foreground">{visibleBrands.length}</strong> of{" "}
                    <strong className="text-foreground">{brands.length}</strong> curated
                    manufacturers
                  </p>
                </div>
              </div>

              <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
                <div className="relative min-w-[230px] flex-1 sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orange" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Search brand, category, or code..."
                    aria-label="Search brands"
                    className="h-9 border-border bg-background pl-9 text-foreground placeholder:text-muted-foreground focus-visible:border-orange"
                  />
                </div>
                {hasFilters && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={resetFilters}
                    className="h-9 gap-1.5 border-orange/40 bg-orange/10 px-3 text-xs font-semibold text-orange hover:bg-orange hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reset
                  </Button>
                )}
              </div>
            </div>

            {/* Category filter pills */}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleCategorySelect("all")}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors",
                  selectedCategory === "all"
                    ? "border-orange bg-orange text-white shadow-xs"
                    : "border-border bg-background text-foreground hover:border-orange hover:text-orange",
                )}
              >
                All Brands ({brands.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleCategorySelect(cat.slug)}
                  className={cn(
                    "rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors",
                    selectedCategory === cat.slug
                      ? "border-orange bg-orange text-white shadow-xs"
                      : "border-border bg-background text-foreground hover:border-orange hover:text-orange",
                  )}
                >
                  {cat.title}
                </button>
              ))}
            </div>
          </div>

          {/* Two-Tone Architectural Brand Cards (6 per page) or Empty State */}
          {paginatedBrands.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center shadow-xs">
              <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-orange/10 text-orange">
                <PackageSearch className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-serif text-2xl text-foreground">
                No matching brands found.
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                Try searching another manufacturer name or reset the category filter.
              </p>
              <Button
                type="button"
                size="sm"
                onClick={resetFilters}
                className="mt-6 bg-orange text-white hover:bg-orange/90"
              >
                Reset Brand Filters
              </Button>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {paginatedBrands.map((brand, idx) => {
                const primaryCat = brand.categories[0];
                const displayNumber = startIndex + idx + 1;

                return (
                  <div key={brand.name} data-aos="zoom-in-up" data-aos-delay={(idx % 3) * 75}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-orange hover:shadow-xl">
                      {/* Charcoal & Coral-Orange 3D Visual Header */}
                      <div className="relative overflow-hidden bg-obsidian px-6 py-5 text-white">
                        <img
                          src={brand.imageUrl}
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 h-full w-full object-cover opacity-25 transition-transform duration-500 group-hover:scale-105"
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
                            <h2 className="mt-3 truncate font-serif text-2xl font-normal tracking-tight text-white transition-colors group-hover:text-orange">
                              {brand.name}
                            </h2>
                          </div>

                          <IsometricMaterialSvg />
                        </div>
                      </div>

                      {/* Clean White Card Body */}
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

                          <div className="mt-5 flex items-center justify-between rounded-xl border border-border/70 bg-secondary/60 px-3.5 py-2.5 text-xs">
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
          )}

          {/* Crisp White Pagination Controls */}
          {visibleBrands.length > 0 && (
            <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-border bg-white px-5 py-4 shadow-xs sm:flex-row">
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
                    className="gap-1 border-border bg-background text-foreground hover:border-orange hover:text-orange disabled:opacity-40"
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
                      className={cn(
                        "inline-flex h-8 w-8 items-center justify-center rounded-md font-mono text-xs font-semibold transition-colors",
                        safePage === pageNum
                          ? "bg-orange text-white shadow-xs"
                          : "border border-border bg-background text-foreground hover:border-orange hover:text-orange",
                      )}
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
                    className="gap-1 border-border bg-background text-foreground hover:border-orange hover:text-orange disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </nav>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
