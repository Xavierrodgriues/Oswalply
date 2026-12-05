import { useQuery } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { categoriesQueryOptions } from "@/lib/oswalply-api";
import { FALLBACK_CATEGORIES } from "@/lib/oswalply-data";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const { data: categories = FALLBACK_CATEGORIES } = useQuery(categoriesQueryOptions());

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-85"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary text-xs font-semibold tracking-wider text-primary-foreground">
            OS
          </span>
          <span className="text-lg font-semibold tracking-tight">Oswalply</span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          <Link
            to="/"
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary hover:text-foreground",
              isActive("/") ? "text-foreground" : "text-muted-foreground",
            )}
          >
            Home
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setProductsMenuOpen(true)}
            onMouseLeave={() => setProductsMenuOpen(false)}
          >
            <div className="flex items-center">
              <Link
                to="/products"
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary hover:text-foreground",
                  isActive("/products") || isActive("/product")
                    ? "text-foreground"
                    : "text-muted-foreground",
                )}
              >
                Products
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-150",
                    productsMenuOpen && "rotate-180",
                  )}
                />
              </Link>
            </div>

            {productsMenuOpen && (
              <div className="absolute left-0 top-full w-80 pt-1.5">
                <div className="rounded-lg border border-border bg-card p-2 shadow-lg">
                  <Link
                    to="/products"
                    onClick={() => setProductsMenuOpen(false)}
                    className="mb-1 block rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                  >
                    All Categories
                  </Link>
                  <div className="space-y-0.5">
                    {categories.map((cat) => (
                      <Link
                        key={cat.slug}
                        to="/products/$categorySlug"
                        params={{ categorySlug: cat.slug }}
                        onClick={() => setProductsMenuOpen(false)}
                        className={cn(
                          "block rounded-md px-3 py-2 text-sm transition-colors hover:bg-secondary",
                          pathname === `/products/${cat.slug}`
                            ? "bg-secondary font-medium text-foreground"
                            : "text-foreground/90",
                        )}
                      >
                        {cat.title}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            to="/brands"
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary hover:text-foreground",
              isActive("/brands") ? "text-foreground" : "text-muted-foreground",
            )}
          >
            Brands
          </Link>

          <Link
            to="/project-enquiries"
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary hover:text-foreground",
              isActive("/project-enquiries") ? "text-foreground" : "text-muted-foreground",
            )}
          >
            Project Enquiries
          </Link>

          <Link
            to="/about"
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary hover:text-foreground",
              isActive("/about") ? "text-foreground" : "text-muted-foreground",
            )}
          >
            About Us
          </Link>

          <Link
            to="/contact"
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary hover:text-foreground",
              isActive("/contact") ? "text-foreground" : "text-muted-foreground",
            )}
          >
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link to="/project-enquiries">Get a Quote</Link>
          </Button>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-foreground lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-card lg:hidden">
          <div className="mx-auto max-w-7xl space-y-4 px-4 py-4 sm:px-6">
            <div className="flex flex-col space-y-1">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary"
              >
                Home
              </Link>
              <Link
                to="/products"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary"
              >
                Products
              </Link>
              <div className="ml-3 space-y-0.5 border-l border-border pl-3">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    to="/products/$categorySlug"
                    params={{ categorySlug: cat.slug }}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-md px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    {cat.title}
                  </Link>
                ))}
              </div>
              <Link
                to="/brands"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary"
              >
                Brands
              </Link>
              <Link
                to="/project-enquiries"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary"
              >
                Project Enquiries
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary"
              >
                About Us
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary"
              >
                Contact
              </Link>
            </div>
            <Button asChild className="w-full">
              <Link to="/project-enquiries" onClick={() => setMobileOpen(false)}>
                Get a Quote
              </Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
