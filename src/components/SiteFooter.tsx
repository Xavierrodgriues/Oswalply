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
    <footer className="border-t-2 border-orange bg-obsidian text-obsidian-foreground">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div data-aos="fade-up" className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange text-xs font-bold tracking-wider text-white">
                OS
              </span>
              <span className="text-lg font-bold tracking-tight">Oswalply</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              {footer.description}
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-orange">
              Navigation
            </h2>
            <ul className="mt-4 space-y-2.5">
              {footer.links.map((label) => {
                const target = FOOTER_ROUTE_MAP[label] ?? "/";
                return (
                  <li key={label}>
                    <Link
                      to={target}
                      className="text-sm text-white/75 transition-colors hover:text-orange"
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="md:col-span-5">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-orange">
              Categories
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to="/products/$categorySlug"
                    params={{ categorySlug: cat.slug }}
                    className="text-sm text-white/75 transition-colors hover:text-orange"
                  >
                    {cat.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>Oswalply — Residential &amp; Commercial Interior Materials</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/privacy-policy" className="underline underline-offset-4 hover:text-orange">
              Privacy Policy
            </Link>
            <Link to="/admin" className="underline underline-offset-4 hover:text-orange">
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
