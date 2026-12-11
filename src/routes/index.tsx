import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChefHat,
  FileText,
  Hammer,
  Layers,
} from "lucide-react";
import { useMemo } from "react";
import { BrandMarquee } from "@/components/BrandMarquee";
import { HeroShowcaseCarousel } from "@/components/HeroShowcaseCarousel";
import {
  AudienceBentoSection,
  MissionVisionSection,
  SourcingProcessSection,
} from "@/components/HomeShowcaseSections";
import { Button } from "@/components/ui/button";
import {
  categoriesQueryOptions,
  homePageQueryOptions,
  productsQueryOptions,
} from "@/lib/oswalply-api";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_HOME_CONTENT,
  FALLBACK_PRODUCTS,
  PRODUCT_IMAGE_URL,
} from "@/lib/oswalply-data";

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

const PROJECT_ICONS = [ChefHat, Hammer, Building2];

const CATEGORY_HERO_IMAGES: Record<string, string> = {
  "plywood-boards": "/images/hero-plywood-boards.jpg",
  laminates: "/images/hero-laminates.jpg",
  "hardware-accessories": "/images/hero-hardware.jpg",
  "modular-kitchens-appliances": "/images/hero-modular-kitchen.jpg",
};

function HomePage() {
  const { data: homePage } = useQuery(homePageQueryOptions());
  const { data: categories = FALLBACK_CATEGORIES } = useQuery(categoriesQueryOptions());
  const { data: products = FALLBACK_PRODUCTS } = useQuery(productsQueryOptions());

  const content = homePage?.content ?? FALLBACK_HOME_CONTENT;

  const allBrandNames = useMemo(() => {
    const set = new Set<string>();
    for (const cat of categories) {
      for (const brand of cat.brand_names) {
        set.add(brand);
      }
    }
    return Array.from(set);
  }, [categories]);

  const firstProductImgByCat = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of products) {
      if (!map[p.category_slug] && p.image_url !== PRODUCT_IMAGE_URL) {
        map[p.category_slug] = p.image_url;
      }
    }
    return map;
  }, [products]);

  return (
    <div className="bg-background">
      {/* Full-Screen Hero Carousel */}
      <HeroShowcaseCarousel categories={categories} products={products} />

      {/* Infinite Continuous Brand Marquee */}
      <BrandMarquee label="Brands" items={allBrandNames} variant="dark" />

      {/* Browse by category — AOS Zoom-In-Up Bento Grid */}
      <section
        id="catalogue-categories"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <div data-aos="fade-up" className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orange">
              01 / Catalogue
            </p>
            <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              {content.browse_title}
            </h2>
          </div>
          <Button
            asChild
            size="sm"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Link to="/products">
              <span>View all products</span>
              <ArrowRight className="ml-1.5 h-4 w-4 text-orange" />
            </Link>
          </Button>
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => (
            <div key={category.slug} data-aos="zoom-in-up" data-aos-delay={(index % 4) * 80}>
              <Link
                to="/products/$categorySlug"
                params={{ categorySlug: category.slug }}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-orange/70 hover:shadow-lg"
              >
                <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-muted">
                  <img
                    src={
                      firstProductImgByCat[category.slug] ??
                      CATEGORY_HERO_IMAGES[category.slug] ??
                      PRODUCT_IMAGE_URL
                    }
                    alt={category.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 rounded-md bg-obsidian/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-foreground transition-colors group-hover:text-orange">
                      {category.title}
                    </h3>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground transition-colors group-hover:bg-orange group-hover:text-white">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {category.description}
                  </p>
                  {category.brand_names.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5 border-t border-border/70 pt-3">
                      {category.brand_names.slice(0, 3).map((b) => (
                        <span
                          key={b}
                          className="rounded bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground/80"
                        >
                          {b}
                        </span>
                      ))}
                      {category.brand_names.length > 3 && (
                        <span className="rounded bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
                          +{category.brand_names.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Secondary Reversed Light Marquee */}
      <BrandMarquee
        label="Applications"
        items={[
          "Kitchen renovation",
          "Custom furniture",
          "Commercial interiors",
          "Plywood & Boards",
          "Hardware & Accessories",
          "Modular Kitchens",
          "Laminates & Veneers",
          "Soffits & Profiles",
          "King Koil Mattresses",
        ]}
        variant="light"
        reverse
        linkType="text"
      />

      {/* Mission, Vision & Sourcing Principles */}
      <MissionVisionSection />

      {/* What are you working on? — Black Section with AOS */}
      <section className="bg-obsidian py-16 text-obsidian-foreground lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-aos="fade-up" className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orange">
                03 / Project Workflows
              </p>
              <h2 className="mt-2 font-serif text-3xl tracking-tight text-white sm:text-4xl">
                {content.projects_title}
              </h2>
            </div>
            <Link
              to="/project-enquiries"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-orange hover:underline"
            >
              <span>Start a project enquiry</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-9 grid gap-6 md:grid-cols-3">
            {content.project_types.map((proj, idx) => {
              const Icon = PROJECT_ICONS[idx % PROJECT_ICONS.length] ?? Layers;
              return (
                <div
                  key={proj.title}
                  data-aos="fade-up"
                  data-aos-delay={idx * 100}
                  className="group flex h-full flex-col rounded-xl border border-white/10 bg-obsidian-card p-6 transition-all duration-200 hover:border-orange/60"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs text-white/40">0{idx + 1}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-white">{proj.title}</h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-white/70">
                    {proj.description}
                  </p>
                  <div className="mt-6 border-t border-white/10 pt-4">
                    <Link
                      to="/project-enquiries"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-orange transition-transform group-hover:translate-x-0.5"
                    >
                      <span>Get a Quote</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive 4-Step Sourcing Pipeline */}
      <SourcingProcessSection />

      {/* Role-Specific Interior Sourcing Bento */}
      <AudienceBentoSection />

      {/* Have a drawing or material list? — AOS Directional Split */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-lg lg:grid lg:grid-cols-12">
          <div
            data-aos="fade-right"
            className="flex flex-col justify-between bg-orange p-8 text-white sm:p-10 lg:col-span-5"
          >
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-black/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                <FileText className="h-3.5 w-3.5" />
                <span>Material List &amp; Drawings</span>
              </div>
              <h2 className="mt-5 font-serif text-3xl leading-tight tracking-tight sm:text-4xl">
                {content.requirements_title}
              </h2>
            </div>

            <div className="mt-8 space-y-2.5 text-sm text-white/95">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-white" />
                <span>Preferred brands &amp; design codes</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-white" />
                <span>Sheet sizes, thicknesses &amp; quantities</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-white" />
                <span>Sketches, reference photos or drawings</span>
              </div>
            </div>
          </div>

          <div
            data-aos="fade-left"
            data-aos-delay="100"
            className="flex flex-col justify-center bg-white p-8 text-foreground sm:p-10 lg:col-span-7"
          >
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orange">
              06 / Request a Quote
            </p>
            <p className="mt-4 text-base leading-relaxed text-foreground sm:text-lg">
              {content.requirements_body}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="bg-primary px-6 text-white hover:bg-primary/90">
                <Link to="/project-enquiries">
                  {content.requirements_button}
                  <ArrowRight className="ml-2 h-4 w-4 text-orange" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-border bg-white hover:border-orange hover:bg-accent hover:text-accent-foreground"
              >
                <Link to="/contact">Talk to Oswalply</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
