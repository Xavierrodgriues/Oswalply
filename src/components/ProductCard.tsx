import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CatalogProduct } from "@/lib/oswalply-data";

interface ProductCardProps {
  product: CatalogProduct;
  categoryTitle?: string | undefined;
}

export function ProductCard({ product, categoryTitle }: ProductCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-200 hover:border-foreground/25 hover:shadow-md">
      <Link
        to="/product/$productSlug"
        params={{ productSlug: product.slug }}
        className="relative block aspect-[16/10] w-full shrink-0 overflow-hidden bg-muted"
      >
        <img
          src={product.image_url}
          alt={`${product.name} — ${product.brand}`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <Badge variant="secondary" className="bg-background/90 text-foreground backdrop-blur-xs">
            {product.brand}
          </Badge>
          <span className="rounded bg-background/90 px-2 py-0.5 font-mono text-[11px] font-medium text-foreground backdrop-blur-xs">
            {product.product_code}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {categoryTitle && (
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {categoryTitle}
          </p>
        )}
        <h3 className="mt-1.5 text-base font-semibold leading-snug text-foreground">
          <Link
            to="/product/$productSlug"
            params={{ productSlug: product.slug }}
            className="hover:underline"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-sm text-muted-foreground">{product.key_spec}</p>

        <div className="mt-5 pt-3 border-t border-border/70">
          <Button asChild variant="outline" size="sm" className="w-full justify-between">
            <Link to="/product/$productSlug" params={{ productSlug: product.slug }}>
              <span>View Details</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
