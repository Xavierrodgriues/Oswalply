import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { categoriesQueryOptions, footerPageQueryOptions } from "@/lib/oswalply-api";
import { FALLBACK_CATEGORIES, FALLBACK_FOOTER_CONTENT } from "@/lib/oswalply-data";

const FOOTER_ROUTE_MAP: Record<string, string> = {
  Products: "/products",
  Brands: "/brands",
  "Project Enquiries": "/project-enquiries",
  "About Us": "/about",
  Contact: "/contact",
};

export function SiteFooter() {
  const { data: footerPage } = useQuery(footerPageQueryOptions());
  const { data: categories = FALLBACK_CATEGORIES } = useQuery(categoriesQueryOptions());

  const footer = footerPage?.content ?? FALLBACK_FOOTER_CONTENT;

  return (
    <footer className="border-t border-border bg-secondary/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-foreground">
              <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary text-xs font-semibold tracking-wider text-primary-foreground">
                OS
              </span>
              <span className="text-lg font-semibold tracking-tight">Oswalply</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {footer.description}
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Navigation
            </h2>
            <ul className="mt-4 space-y-2.5">
              {footer.links.map((label) => {
                const target = FOOTER_ROUTE_MAP[label] ?? "/";
                return (
                  <li key={label}>
                    <Link
                      to={target}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="md:col-span-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Categories
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to="/products/$categorySlug"
                    params={{ categorySlug: cat.slug }}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {cat.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>Oswalply — Residential &amp; Commercial Interior Materials</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/privacy-policy"
              className="underline underline-offset-4 hover:text-foreground"
            >
              Privacy Policy
            </Link>
            <Link to="/admin" className="underline underline-offset-4 hover:text-foreground">
              Admin
            </Link>
            <span>
              {footer.privacy_notice ??
                "Add the client-approved Privacy Policy before collecting enquiry details."}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
