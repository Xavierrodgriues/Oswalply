import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { aboutPageQueryOptions, categoriesQueryOptions } from "@/lib/oswalply-api";
import {
  FALLBACK_ABOUT_CONTENT,
  FALLBACK_CATEGORIES,
  PRODUCT_IMAGE_URL,
} from "@/lib/oswalply-data";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us | Oswalply" },
      {
        name: "description",
        content: "Materials for homes, furniture and commercial interiors from Oswalply.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { data: page } = useQuery(aboutPageQueryOptions());
  const { data: categories = FALLBACK_CATEGORIES } = useQuery(categoriesQueryOptions());

  const content = page?.content ?? FALLBACK_ABOUT_CONTENT;

  return (
    <div>
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-sage">
              About Us
            </p>
            <h1 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {content.title}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              {content.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/products">
                  {content.button}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/project-enquiries">Get a Quote</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-border bg-muted">
              <img
                src={PRODUCT_IMAGE_URL}
                alt="Oswalply interior materials selection"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="font-serif text-2xl tracking-tight text-foreground sm:text-3xl">
          Catalogue Categories
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to="/products/$categorySlug"
              params={{ categorySlug: cat.slug }}
              className="rounded-lg border border-border bg-card p-5 transition-colors hover:border-foreground/25 hover:bg-secondary/30"
            >
              <h3 className="text-sm font-semibold text-foreground">{cat.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {cat.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
