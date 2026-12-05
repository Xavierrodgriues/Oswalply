import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileText, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { categoriesQueryOptions, homePageQueryOptions } from "@/lib/oswalply-api";
import { FALLBACK_CATEGORIES, FALLBACK_HOME_CONTENT, PRODUCT_IMAGE_URL } from "@/lib/oswalply-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Oswalply | Plywood, Laminates, Hardware & Kitchens" },
      {
        name: "description",
        content:
          "Explore plywood, boards, laminates, veneers, hardware and kitchen products at Oswalply. Browse the catalogue and request a project quote.",
      },
      {
        property: "og:title",
        content: "Oswalply | Plywood, Laminates, Hardware & Kitchens",
      },
      {
        property: "og:description",
        content:
          "Explore plywood, boards, laminates, veneers, hardware and kitchen products at Oswalply. Browse the catalogue and request a project quote.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data: homePage } = useQuery(homePageQueryOptions());
  const { data: categories = FALLBACK_CATEGORIES } = useQuery(categoriesQueryOptions());

  const content = homePage?.content ?? FALLBACK_HOME_CONTENT;

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-sage">
              Oswalply Catalogue &amp; Project Sourcing
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {content.hero_title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {content.hero_body}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link to="/products">
                  {content.explore_button}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/project-enquiries">{content.quote_button}</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-border bg-muted shadow-sm">
              <img
                src={PRODUCT_IMAGE_URL}
                alt="Architectural boards, wood veneer, decorative laminates, and cabinet handle from Oswalply"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Browse by category */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              {content.browse_title}
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            <span>View all products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              to="/products/$categorySlug"
              params={{ categorySlug: category.slug }}
              className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-200 hover:border-foreground/25 hover:shadow-md"
            >
              <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-muted">
                <img
                  src={PRODUCT_IMAGE_URL}
                  alt={category.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold text-foreground">{category.title}</h3>
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </div>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {category.description}
                </p>
                {category.brand_names.length > 0 && (
                  <p className="mt-4 border-t border-border/70 pt-3 text-xs text-muted-foreground">
                    {category.brand_names.slice(0, 4).join(" • ")}
                    {category.brand_names.length > 4 ? " +" : ""}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* What are you working on? */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
            {content.projects_title}
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {content.project_types.map((proj) => (
              <div
                key={proj.title}
                className="flex flex-col rounded-lg border border-border bg-card p-6"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-accent-foreground">
                  <Layers className="h-4 w-4" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{proj.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {proj.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Have a drawing or material list? */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 rounded-xl border border-border bg-primary px-6 py-10 text-primary-foreground sm:px-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-primary-foreground/75">
              <FileText className="h-4 w-4" />
              <span>Project Enquiries</span>
            </div>
            <h2 className="mt-3 font-serif text-3xl tracking-tight sm:text-4xl">
              {content.requirements_title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-primary-foreground/85 sm:text-base">
              {content.requirements_body}
            </p>
          </div>
          <div className="shrink-0">
            <Button asChild size="lg" variant="secondary">
              <Link to="/project-enquiries">
                {content.requirements_button}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
