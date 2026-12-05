import { Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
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
    <div className="space-y-6">
      <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className={lockedCategorySlug ? "md:col-span-7" : "md:col-span-5"}>
            <label htmlFor="catalogue-search" className="sr-only">
              {searchPlaceholder}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="catalogue-search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="pl-9"
              />
            </div>
          </div>

          {!lockedCategorySlug && (
            <div className="md:col-span-4">
              <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                <SelectTrigger aria-label="Filter by Category" className="w-full">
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
              <SelectTrigger aria-label="Filter by Brand" className="w-full">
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

        {categorySpecificFilterKeys.length > 0 && (
          <div className="mt-4 border-t border-border/70 pt-4">
            <div className="mb-2.5 flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Category Filters</span>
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
                    <SelectTrigger aria-label={`Filter by ${filterKey}`} className="w-full">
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

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            Showing {filteredProducts.length} of {productsInScope.length} products
          </span>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="h-7 gap-1 px-2 text-xs"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-card px-6 py-14 text-center">
          <h3 className="text-base font-semibold text-foreground">{emptyTitle}</h3>
          <p className="mt-1.5 text-sm text-muted-foreground">{emptyDescription}</p>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clearAllFilters}
              className="mt-4"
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
