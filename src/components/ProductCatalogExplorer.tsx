import { ArrowRight, Layers, PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CatalogCategory, CatalogProduct } from "@/lib/oswalply-data";
import { cn } from "@/lib/utils";

interface ProductCatalogExplorerProps {
  products: CatalogProduct[];
  categories: CatalogCategory[];
  lockedCategorySlug?: string | undefined;
  initialCategorySlug?: string | undefined;
  initialBrand?: string | undefined;
  initialSearch?: string | undefined;
  searchPlaceholder?: string | undefined;
  emptyTitle?: string | undefined;
  emptyDescription?: string | undefined;
}

const ALL_VALUE = "__all__";

export function ProductCatalogExplorer({
  products,
  categories,
  lockedCategorySlug,
  initialCategorySlug,
  initialBrand,
  initialSearch,
  searchPlaceholder = "Search products, brands or model numbers",
  emptyTitle = "No products match these filters.",
  emptyDescription = "Try a different search or clear your filters.",
}: ProductCatalogExplorerProps) {
  const [searchQuery, setSearchQuery] = useState(initialSearch ?? "");
  const [selectedCategory, setSelectedCategory] = useState(
    lockedCategorySlug ?? initialCategorySlug ?? ALL_VALUE,
  );
  const [selectedBrand, setSelectedBrand] = useState(initialBrand ?? ALL_VALUE);
  const [attributeFilters, setAttributeFilters] = useState<Record<string, string>>({});

  const effectiveCategorySlug = lockedCategorySlug ?? selectedCategory;

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === effectiveCategorySlug) ?? null,
    [categories, effectiveCategorySlug],
  );

  const categoryTitleMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) {
      map[c.slug] = c.title;
    }
    return map;
  }, [categories]);

  const productsInScope = useMemo(() => {
    if (effectiveCategorySlug === ALL_VALUE) return products;
    return products.filter((p) => p.category_slug === effectiveCategorySlug);
  }, [products, effectiveCategorySlug]);

  const availableBrands = useMemo(() => {
    const set = new Set<string>();
    for (const p of productsInScope) {
      set.add(p.brand);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [productsInScope]);

  const categorySpecificFilterKeys = useMemo(() => {
    if (!activeCategoryObj) return [];
    return activeCategoryObj.filters.filter((f) => f !== "Brand");
  }, [activeCategoryObj]);

  const filterOptionsByKey = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const key of categorySpecificFilterKeys) {
      const vals = new Set<string>();
      for (const p of productsInScope) {
        const val = p.filter_attributes[key];
        if (val) vals.add(val);
      }
      map[key] = Array.from(vals).sort((a, b) => a.localeCompare(b));
    }
    return map;
  }, [categorySpecificFilterKeys, productsInScope]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return productsInScope.filter((p) => {
      if (selectedBrand !== ALL_VALUE && p.brand !== selectedBrand) {
        return false;
      }

      for (const [key, val] of Object.entries(attributeFilters)) {
        if (val && val !== ALL_VALUE) {
          if (p.filter_attributes[key] !== val) {
            return false;
          }
        }
      }

      if (q.length > 0) {
        const haystack = [
          p.name,
          p.brand,
          p.product_code,
          p.key_spec,
          p.overview,
          categoryTitleMap[p.category_slug] ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [productsInScope, selectedBrand, attributeFilters, searchQuery, categoryTitleMap]);

  useEffect(() => {
    void import("aos").then((mod) => {
      mod.default.refresh();
    });
  }, [filteredProducts.length, effectiveCategorySlug, selectedBrand]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    (!lockedCategorySlug && selectedCategory !== ALL_VALUE) ||
    selectedBrand !== ALL_VALUE ||
    Object.values(attributeFilters).some((v) => v && v !== ALL_VALUE);

  const clearAllFilters = () => {
    setSearchQuery("");
    if (!lockedCategorySlug) {
      setSelectedCategory(ALL_VALUE);
    }
    setSelectedBrand(ALL_VALUE);
    setAttributeFilters({});
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    setSelectedBrand(ALL_VALUE);
    setAttributeFilters({});
  };

  return (
    <div className="space-y-8">
      {/* Crisp White Architectural Filter Console */}
      <div className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-orange/10 text-orange">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orange">
                Catalogue Filter Console
              </p>
              <p className="text-xs text-muted-foreground">
                Showing <strong className="text-foreground">{filteredProducts.length}</strong> of{" "}
                <strong className="text-foreground">{productsInScope.length}</strong> products
              </p>
            </div>
          </div>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clearAllFilters}
              className="h-8 gap-1.5 border-orange/40 bg-orange/10 px-3 text-xs font-semibold text-orange hover:bg-orange hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </Button>
          )}
        </div>

        {/* Interactive Category Quick-Switch Pills (when viewing all categories) */}
        {!lockedCategorySlug && categories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 border-b border-border pb-4">
            <button
              type="button"
              onClick={() => handleCategoryChange(ALL_VALUE)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                selectedCategory === ALL_VALUE
                  ? "border-orange bg-orange text-white shadow-xs"
                  : "border-border bg-background text-foreground hover:border-orange hover:text-orange",
              )}
            >
              <Layers className="h-3 w-3" />
              All ({products.length})
            </button>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleCategoryChange(cat.slug)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    isSelected
                      ? "border-orange bg-orange text-white shadow-xs"
                      : "border-border bg-background text-foreground hover:border-orange hover:text-orange",
                  )}
                >
                  {cat.title}
                </button>
              );
            })}
          </div>
        )}

        {/* Search + Category + Brand Select Controls */}
        <div className="mt-4 grid gap-3 md:grid-cols-12">
          <div className={lockedCategorySlug ? "md:col-span-7" : "md:col-span-5"}>
            <label htmlFor="catalogue-search" className="sr-only">
              {searchPlaceholder}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orange" />
              <Input
                id="catalogue-search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="h-10 border-border bg-background pl-9 text-foreground placeholder:text-muted-foreground focus-visible:border-orange focus-visible:ring-orange/30"
              />
            </div>
          </div>

          {!lockedCategorySlug && (
            <div className="md:col-span-4">
              <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                <SelectTrigger
                  aria-label="Filter by Category"
                  className="h-10 w-full border-border bg-background text-foreground focus:border-orange"
                >
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_VALUE}>All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.slug} value={cat.slug}>
                      {cat.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className={lockedCategorySlug ? "md:col-span-5" : "md:col-span-3"}>
            <Select value={selectedBrand} onValueChange={setSelectedBrand}>
              <SelectTrigger
                aria-label="Filter by Brand"
                className="h-10 w-full border-border bg-background text-foreground focus:border-orange"
              >
                <SelectValue placeholder="All Brands" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>All Brands</SelectItem>
                {availableBrands.map((brand) => (
                  <SelectItem key={brand} value={brand}>
                    {brand}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Category-Specific Technical Attribute Filters */}
        {categorySpecificFilterKeys.length > 0 && (
          <div className="mt-4 border-t border-border pt-4">
            <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-orange">
              <ArrowRight className="h-3 w-3" />
              <span>Category Specification Filters</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {categorySpecificFilterKeys.map((filterKey) => {
                const options = filterOptionsByKey[filterKey] ?? [];
                return (
                  <Select
                    key={filterKey}
                    value={attributeFilters[filterKey] ?? ALL_VALUE}
                    onValueChange={(value) =>
                      setAttributeFilters((prev) => ({
                        ...prev,
                        [filterKey]: value,
                      }))
                    }
                  >
                    <SelectTrigger
                      aria-label={`Filter by ${filterKey}`}
                      className="h-10 w-full border-border bg-background text-foreground focus:border-orange"
                    >
                      <SelectValue placeholder={filterKey} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL_VALUE}>{filterKey}: All</SelectItem>
                      {options.map((opt) => (
                        <SelectItem key={opt} value={opt}>
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Product Grid or Styled Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center shadow-xs">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-orange/10 text-orange">
            <PackageSearch className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-serif text-2xl font-normal text-foreground">{emptyTitle}</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{emptyDescription}</p>
          {hasActiveFilters && (
            <Button
              type="button"
              size="sm"
              onClick={clearAllFilters}
              className="mt-6 bg-orange text-white hover:bg-orange/90"
            >
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryTitle={
                lockedCategorySlug ? undefined : categoryTitleMap[product.category_slug]
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
