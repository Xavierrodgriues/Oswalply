import { Link } from "@tanstack/react-router";
import { ArrowRight, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CatalogProduct } from "@/lib/oswalply-data";

interface ProductCardProps {
  product: CatalogProduct;
  categoryTitle?: string | undefined;
}

export function ProductCard({ product, categoryTitle }: ProductCardProps) {
  const highlightSpecs = Object.entries(product.filter_attributes)
    .filter(([key, value]) => key !== "Brand" && Boolean(value))
    .slice(0, 3);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-obsidian text-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-orange hover:shadow-xl">
      <Link
        to="/product/$productSlug"
        params={{ productSlug: product.slug }}
        className="relative block aspect-[16/10] w-full shrink-0 overflow-hidden bg-obsidian-card"
      >
        <img
          src={product.image_url}
          alt={`${product.name} — ${product.brand}`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-black/25" />

        <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
          <Badge className="border-0 bg-orange px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
            {product.brand}
          </Badge>
          <span className="rounded-md border border-white/15 bg-obsidian/90 px-2.5 py-0.5 font-mono text-[11px] font-medium text-white/95 backdrop-blur-xs">
            {product.product_code}
          </span>
        </div>

        {categoryTitle && (
          <div className="absolute inset-x-3.5 bottom-3 flex items-center">
            <span className="rounded-full border border-orange/40 bg-obsidian/85 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-orange backdrop-blur-xs">
              {categoryTitle}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-serif text-xl font-normal leading-snug tracking-tight text-white transition-colors group-hover:text-orange">
          <Link
            to="/product/$productSlug"
            params={{ productSlug: product.slug }}
            className="hover:underline"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-2 text-xs font-medium leading-relaxed text-white/70 sm:text-sm">
          {product.key_spec}
        </p>

        {highlightSpecs.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {highlightSpecs.map(([label, val]) => (
              <span
                key={label}
                className="inline-flex items-center rounded-md border border-white/10 bg-obsidian-card px-2 py-1 text-[11px] text-white/80"
              >
                <span className="mr-1 text-white/45">{label}:</span>
                <span className="font-medium text-white">{val}</span>
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-center gap-2 border-t border-white/10 pt-4">
            <Button
              asChild
              size="sm"
              className="flex-1 justify-between bg-orange text-white hover:bg-orange/90"
            >
              <Link to="/product/$productSlug" params={{ productSlug: product.slug }}>
                <span>View Details</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>

            <Button
              asChild
              size="sm"
              variant="outline"
              aria-label={`Enquire about ${product.name}`}
              title="Enquire About This Product"
              className="border-white/15 bg-obsidian-card px-3 text-white hover:border-orange hover:bg-orange/15 hover:text-orange"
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
                <FileText className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
