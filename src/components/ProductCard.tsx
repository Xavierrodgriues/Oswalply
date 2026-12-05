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
    <article className="group flex flex-col overflow-hidden rounded-xl border border-border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-orange/70 hover:shadow-lg">
      <Link
        to="/product/$productSlug"
        params={{ productSlug: product.slug }}
        className="relative block aspect-[16/10] w-full shrink-0 overflow-hidden bg-muted"
      >
        <img
          src={product.image_url}
          alt={`${product.name} — ${product.brand}`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <Badge className="border-0 bg-orange text-orange-foreground shadow-xs">
            {product.brand}
          </Badge>
          <span className="rounded-md bg-obsidian/90 px-2 py-0.5 font-mono text-[11px] font-medium text-white">
            {product.product_code}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {categoryTitle && (
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-orange">
            {categoryTitle}
          </p>
        )}
        <h3 className="mt-1.5 text-base font-bold leading-snug text-foreground transition-colors group-hover:text-orange">
          <Link
            to="/product/$productSlug"
            params={{ productSlug: product.slug }}
            className="hover:underline"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-sm text-muted-foreground">{product.key_spec}</p>

        <div className="mt-5 border-t border-border/70 pt-3.5">
          <Button
            asChild
            size="sm"
            className="w-full justify-between bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Link to="/product/$productSlug" params={{ productSlug: product.slug }}>
              <span>View Details</span>
              <ArrowRight className="h-4 w-4 text-orange" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
