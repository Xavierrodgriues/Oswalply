import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileSpreadsheet,
  Hammer,
  Layers,
  MessageSquareText,
  Package,
  Palette,
  Ruler,
  ShieldCheck,
} from "lucide-react";
import { useMemo, useState } from "react";
import { BrandMarquee } from "@/components/BrandMarquee";
import { IsometricMaterialSvg } from "@/components/IsometricMaterialSvg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  aboutPageQueryOptions,
  categoriesQueryOptions,
  productsQueryOptions,
} from "@/lib/oswalply-api";
import {
  FALLBACK_ABOUT_CONTENT,
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  PRODUCT_IMAGE_URL,
} from "@/lib/oswalply-data";
import { cn } from "@/lib/utils";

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

const CATEGORY_SHOWCASE_IMAGES: Record<string, string> = {
  "plywood-boards": "/images/hero-plywood-boards.jpg",
  "hardware-accessories": "/images/hero-hardware.jpg",
  "modular-kitchens-appliances": "/images/hero-modular-kitchen.jpg",
  laminates: "/images/hero-laminates.jpg",
  veneers: "/images/about-interior-finish.jpg",
  "soffits-profiles": "/images/about-craft-studio.jpg",
  "adhesives-tapes-fasteners": "/images/about-showroom.jpg",
  mattresses: "/images/oswalply-materials.jpg",
};

interface StudioChapter {
  id: "curation" | "samples" | "execution";
  step: string;
  tabLabel: string;
  headline: string;
  body: string;
  bullets: string[];
  imageUrl: string;
  imageAlt: string;
  imageCaption: string;
  tag: string;
}

const STUDIO_CHAPTERS: readonly StudioChapter[] = [
  {
    id: "curation",
    step: "01",
    tabLabel: "Showroom & Swatches",
    headline: "Compare finishes under real lighting before you commit.",
    body: "Screen previews are only the first step when choosing laminates, natural veneers, or handle finishes. Our desk pairs multi-brand swatch books with structural sheet samples so you can evaluate grain variation, matte sheen, and metal hardware tones side by side.",
    bullets: [
      "Evaluate laminates from Green, Advance, Century, Euro Pratik & more",
      "Check sequence matching for natural wood veneers across adjacent panels",
      "Pair cabinet handles and edge profiles directly against door finishes",
    ],
    imageUrl: "/images/about-showroom.jpg",
    imageAlt:
      "Oswalply showroom consultation table with veneer books, laminate swatches, handles, hinges, and board samples",
    imageCaption:
      "Consultation desk combining decorative laminate books, veneer fans, hardware pulls, and core board samples.",
    tag: "Material Consultation",
  },
  {
    id: "samples",
    step: "02",
    tabLabel: "Core & Workshop Fit",
    headline: "Specify the right board, thickness, and fastening system together.",
    body: "Reliable furniture starts below the decorative surface. Whether a project calls for BWR or BWP plywood carcasses, routable Action TESA MDF shutters, SHERA cement boards, or aluminium join trims, grouping core materials alongside Fevicol adhesives and LP screws avoids mid-site gaps.",
    bullets: [
      "Separate sheet requirements clearly by carcass, shutter, and wet zones",
      "Match panel edge thicknesses cleanly with Koil architectural profiles",
      "Include site consumables — adhesives, 3M mounting tapes, and screws",
    ],
    imageUrl: "/images/about-craft-studio.jpg",
    imageAlt:
      "Joinery studio workbench stacked with multi-ply plywood sheets, fluted MDF samples, veneer rolls, and trim profiles",
    imageCaption:
      "Structural sheet assemblies paired with fluted boards, edge veneers, and architectural metal trims.",
    tag: "Workshop Specifications",
  },
  {
    id: "execution",
    step: "03",
    tabLabel: "Completed Spaces",
    headline: "Coordinate modular kitchens, hardware, and room finishes seamlessly.",
    body: "From Sleek modular kitchens by Asian Paints and built-in appliance cut-outs to living room veneer panelling, ceiling soffits, and King Koil bedroom mattresses, every material specification contributes to one cohesive residential or commercial interior.",
    bullets: [
      "Align kitchen cabinet depths with drawer runners and appliance ventilation",
      "Plan VOX ceiling soffits and corner terminations alongside room elevations",
      "Bring multi-room cutting lists and drawings into one consolidated quote",
    ],
    imageUrl: "/images/about-interior-finish.jpg",
    imageAlt:
      "Completed modern interior showcasing walnut veneer panelling, charcoal modular kitchen cabinetry, and timber ceiling soffits",
    imageCaption:
      "Coordinated interior fit-out integrating walnut veneer walls, matte cabinetry, bar handles, and soffit ceilings.",
    tag: "Interior Integration",
  },
];

interface GalleryHighlight {
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  ctaLabel: string;
  categorySlug: string;
}

const GALLERY_HIGHLIGHTS: readonly GalleryHighlight[] = [
  {
    title: "Showroom Finish Library",
    subtitle: "Laminates, Veneers & Hardware",
    description:
      "Compare colour codes, tactile textures, wood grains, and handle centre-to-centre dimensions before locking your room palette.",
    imageUrl: "/images/about-showroom.jpg",
    imageAlt: "Swatch library and architectural hardware samples on stone showroom counter",
    ctaLabel: "Explore Laminates",
    categorySlug: "laminates",
  },
  {
    title: "Structural Core & Trims",
    subtitle: "Plywood, MDF, Cement Sheets & Profiles",
    description:
      "Source graded plywood, routable MDF boards, fibre cement boards, and precision trims matched to every fabrication detail.",
    imageUrl: "/images/about-craft-studio.jpg",
    imageAlt: "Stacked plywood boards, fluted panels, veneer coils, and metal profiles",
    ctaLabel: "Explore Plywood & Boards",
    categorySlug: "plywood-boards",
  },
  {
    title: "Turnkey Interior Ensembles",
    subtitle: "Modular Kitchens, Soffits & Veneers",
    description:
      "Bring cabinetry layouts, concealed hinges, soffit panels, and appliance requirements together into a single project schedule.",
    imageUrl: "/images/about-interior-finish.jpg",
    imageAlt: "Contemporary walnut veneer and charcoal modular kitchen interior",
    ctaLabel: "Explore Modular Kitchens",
    categorySlug: "modular-kitchens-appliances",
  },
];

const PRACTICAL_PILLARS = [
  {
    icon: FileSpreadsheet,
    title: "Schedule-First Quotes",
    detail:
      "Submit your cutting lists, Excel sheets, or annotated drawings once — covering boards, surfaces, and fittings together.",
  },
  {
    icon: Palette,
    title: "Swatch-Level Clarity",
    detail:
      "Shortlist online, then request physical laminate or matched veneer checks before placing bulk project orders.",
  },
  {
    icon: Ruler,
    title: "Sizing & Replacement Help",
    detail:
      "Send open-door hinge photos, screw-hole spacings, or bed frame inside dimensions to identify exact replacements.",
  },
  {
    icon: ShieldCheck,
    title: "30+ Curated Brands",
    detail:
      "Direct access to SRG, Hettich, Sleek, Century, Green, VOX, Fevicol, 3M, King Koil, and more across 8 core categories.",
  },
] as const;

function AboutPage() {
  const { data: page } = useQuery(aboutPageQueryOptions());
  const { data: categories = FALLBACK_CATEGORIES } = useQuery(categoriesQueryOptions());
  const { data: products = FALLBACK_PRODUCTS } = useQuery(productsQueryOptions());
  const [activeChapterId, setActiveChapterId] = useState<StudioChapter["id"]>("curation");

  const content = page?.content ?? FALLBACK_ABOUT_CONTENT;

  const activeChapter =
    STUDIO_CHAPTERS.find((c) => c.id === activeChapterId) ?? STUDIO_CHAPTERS[0]!;

  const totalBrandCount = useMemo(() => {
    const set = new Set<string>();
    for (const cat of categories) {
      for (const b of cat.brand_names) set.add(b);
    }
    return set.size;
  }, [categories]);

  const categoryStats = useMemo(() => {
    const map: Record<string, { count: number; imageUrl: string }> = {};
    for (const cat of categories) {
      const matching = products.filter((p) => p.category_slug === cat.slug);
      const customImg = matching.find((p) => p.image_url !== PRODUCT_IMAGE_URL)?.image_url;
      map[cat.slug] = {
        count: matching.length,
        imageUrl: customImg ?? CATEGORY_SHOWCASE_IMAGES[cat.slug] ?? PRODUCT_IMAGE_URL,
      };
    }
    return map;
  }, [categories, products]);

  return (
    <div className="bg-background">
      {/* Open Architectural Obsidian Hero + Panoramic Visual Stage */}
      <section className="relative overflow-hidden bg-obsidian text-obsidian-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-orange/15 blur-3xl"
        />
        <div className="mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6 lg:px-8 lg:pb-16 lg:pt-16">
          <div
            data-aos="fade-up"
            className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end"
          >
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-orange/40 bg-orange/15 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orange">
                <Compass className="h-3.5 w-3.5" />
                About Us
              </span>
              <h1 className="mt-4 font-serif text-4xl tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
                {content.title}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
                {content.description}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Button asChild size="lg" className="bg-orange text-white hover:bg-orange/90">
                <Link to="/products">
                  {content.button}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/25 bg-transparent text-white hover:border-orange hover:bg-white/10 hover:text-white"
              >
                <Link to="/project-enquiries">Get a Quote</Link>
              </Button>
            </div>
          </div>

          {/* Wide Architectural Showcase Banner + Metrics Strip */}
          <div
            data-aos="fade-up"
            data-aos-delay="100"
            className="mt-10 overflow-hidden rounded-2xl border border-white/15 bg-obsidian-card shadow-2xl"
          >
            <div className="relative aspect-[16/8] min-h-[240px] w-full overflow-hidden sm:aspect-[21/9]">
              <img
                src="/images/about-interior-finish.jpg"
                alt="Completed modern interior featuring walnut veneer wall panelling, matte cabinetry, and timber soffits"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-end sm:p-8">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orange">
                    From Structural Core to Final Hardware
                  </p>
                  <p className="mt-1 font-serif text-xl text-white sm:text-2xl">
                    Built for homeowners, designers, carpenters &amp; contractors.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <div className="rounded-lg border border-white/15 bg-obsidian/85 px-3.5 py-2 backdrop-blur-xs">
                    <p className="font-mono text-lg font-bold text-orange">{categories.length}</p>
                    <p className="text-[11px] text-white/70">Categories</p>
                  </div>
                  <div className="rounded-lg border border-white/15 bg-obsidian/85 px-3.5 py-2 backdrop-blur-xs">
                    <p className="font-mono text-lg font-bold text-white">{totalBrandCount}+</p>
                    <p className="text-[11px] text-white/70">Partner Brands</p>
                  </div>
                  <div className="rounded-lg border border-white/15 bg-obsidian/85 px-3.5 py-2 backdrop-blur-xs">
                    <p className="font-mono text-lg font-bold text-white">{products.length}</p>
                    <p className="text-[11px] text-white/70">Specified Items</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <BrandMarquee
        label="Material Range"
        items={categories.map((c) => c.title)}
        variant="light"
        linkType="text"
      />

      {/* Interactive Story & Material Consultation Explorer */}
      <section className="border-b border-border bg-card bg-architectural-grid py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            data-aos="fade-up"
            className="flex flex-col justify-between gap-6 border-b border-border pb-8 lg:flex-row lg:items-end"
          >
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-orange">
                01 / Material Philosophy
              </p>
              <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
                Every layer of an interior under one specification desk
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Oswalply Material Approach"
              className="inline-flex flex-wrap gap-2 rounded-xl border border-border bg-background p-1.5"
            >
              {STUDIO_CHAPTERS.map((chapter) => {
                const selected = chapter.id === activeChapter.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveChapterId(chapter.id)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all",
                      selected
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "text-muted-foreground hover:bg-card hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "font-mono text-[10px]",
                        selected ? "text-orange" : "text-muted-foreground",
                      )}
                    >
                      {chapter.step}
                    </span>
                    {chapter.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid items-center gap-8 lg:grid-cols-12">
            {/* Left Content Story Card */}
            <div
              data-aos="fade-right"
              className="rounded-2xl border border-white/10 bg-obsidian p-7 text-white shadow-xl sm:p-9 lg:col-span-5"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-orange/40 bg-orange/15 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-orange">
                <Hammer className="h-3 w-3" />
                {activeChapter.tag}
              </span>

              <h3 className="mt-5 font-serif text-2xl font-normal leading-snug text-white sm:text-3xl">
                {activeChapter.headline}
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-white/75 sm:text-base">
                {activeChapter.body}
              </p>

              <ul className="mt-6 space-y-3 border-t border-white/10 pt-5">
                {activeChapter.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-white/85 sm:text-sm"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild className="bg-orange text-white hover:bg-orange/90">
                  <Link to="/project-enquiries">
                    Send Material Schedule
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-white/20 bg-transparent text-white hover:border-orange hover:bg-white/10 hover:text-white"
                >
                  <Link to="/contact">Contact Desk</Link>
                </Button>
              </div>
            </div>

            {/* Right Interactive Photography Showcase */}
            <div data-aos="fade-left" data-aos-delay="80" className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-xl">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-obsidian">
                  <img
                    src={activeChapter.imageUrl}
                    alt={activeChapter.imageAlt}
                    className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent" />
                  <div className="absolute left-4 top-4">
                    <Badge className="border-0 bg-orange px-3 py-1 font-mono text-[11px] font-semibold text-white">
                      {activeChapter.step} / {activeChapter.tabLabel}
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-white px-6 py-4">
                  <p className="max-w-xl text-xs font-medium text-muted-foreground sm:text-sm">
                    {activeChapter.imageCaption}
                  </p>
                  <div className="flex items-center gap-1.5">
                    {STUDIO_CHAPTERS.map((chap) => (
                      <button
                        key={chap.id}
                        type="button"
                        aria-label={`View ${chap.tabLabel}`}
                        onClick={() => setActiveChapterId(chap.id)}
                        className={cn(
                          "h-2 rounded-full transition-all",
                          chap.id === activeChapter.id
                            ? "w-7 bg-orange"
                            : "w-2 bg-border hover:bg-orange/50",
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Surface, Core & Hardware Visual Gallery */}
      <section className="bg-obsidian py-16 text-obsidian-foreground lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            data-aos="fade-up"
            className="flex flex-col justify-between gap-4 border-b border-white/15 pb-8 lg:flex-row lg:items-end"
          >
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-orange">
                02 / Visual Material Gallery
              </p>
              <h2 className="mt-2 font-serif text-3xl tracking-tight text-white sm:text-4xl">
                Inside the Oswalply specification experience
              </h2>
            </div>
            <p className="max-w-md text-sm text-white/70">
              See how core sheets, decorative laminates, veneers, precision profiles, and fitted
              cabinetry come together across residential and commercial projects.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {GALLERY_HIGHLIGHTS.map((item, idx) => (
              <article
                key={item.title}
                data-aos="fade-up"
                data-aos-delay={String(idx * 80)}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-obsidian-card transition-all duration-200 hover:-translate-y-1 hover:border-orange"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-obsidian">
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-orange px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                    {item.subtitle}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-serif text-2xl font-normal text-white">{item.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-white/70">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-4">
                    <Link
                      to="/products/$categorySlug"
                      params={{ categorySlug: item.categorySlug }}
                      className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange hover:underline"
                    >
                      <span>{item.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Catalogue Categories Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div data-aos="fade-up" className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orange">
              03 / Explore Our Range
            </p>
            <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              Catalogue Categories
            </h2>
          </div>
          <Button asChild size="sm" className="bg-primary text-white hover:bg-orange">
            <Link to="/products">
              <span>Browse All Products</span>
              <ArrowRight className="ml-1.5 h-4 w-4 text-orange" />
            </Link>
          </Button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, idx) => {
            const stats = categoryStats[cat.slug];
            const imageUrl = stats?.imageUrl ?? PRODUCT_IMAGE_URL;
            const count = stats?.count ?? 0;

            return (
              <div key={cat.slug} data-aos="zoom-in-up" data-aos-delay={(idx % 3) * 75}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-orange hover:shadow-xl">
                  {/* Unified Charcoal & Coral-Orange 3D Visual Header */}
                  <div className="relative overflow-hidden bg-obsidian px-6 py-5 text-white">
                    <img
                      src={imageUrl}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 h-full w-full object-cover opacity-25 transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/90 to-obsidian/70" />

                    <div className="relative z-10 flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange font-mono text-xs font-bold text-white shadow-xs">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-orange">
                            Category
                          </span>
                        </div>
                        <h3 className="mt-3 text-lg font-bold leading-snug tracking-tight text-white">
                          {cat.title}
                        </h3>
                      </div>

                      <IsometricMaterialSvg />
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-orange">
                        {cat.tagline}
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                        {cat.description}
                      </p>

                      {cat.brand_names.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {cat.brand_names.slice(0, 3).map((b) => (
                            <Badge
                              key={b}
                              className="border-0 bg-accent text-xs font-semibold text-accent-foreground"
                            >
                              <Layers className="mr-1 h-3 w-3" />
                              {b}
                            </Badge>
                          ))}
                          {cat.brand_names.length > 3 && (
                            <Badge className="border-0 bg-secondary text-xs font-semibold text-foreground">
                              +{cat.brand_names.length - 3} more
                            </Badge>
                          )}
                        </div>
                      )}

                      <div className="mt-5 flex items-center justify-between rounded-lg bg-secondary/70 px-3.5 py-2.5 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                          <Package className="h-3.5 w-3.5 text-orange" />
                          {count} {count === 1 ? "Product listed" : "Products listed"}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {cat.brand_names.length}{" "}
                          {cat.brand_names.length === 1 ? "Brand" : "Brands"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 pt-1">
                      <Button
                        asChild
                        size="lg"
                        className="w-full justify-between bg-primary text-white transition-colors hover:bg-orange"
                      >
                        <Link to="/products/$categorySlug" params={{ categorySlug: cat.slug }}>
                          <span>Explore {cat.title}</span>
                          <ArrowRight className="h-4 w-4 text-orange transition-colors group-hover:text-white" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why Teams Work With Oswalply + Bottom Quote Callout */}
      <section className="border-t border-border bg-card bg-architectural-grid py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-aos="fade-up" className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-orange">
              04 / Practical Sourcing Standards
            </p>
            <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              How Oswalply supports projects from drawing to site
            </h2>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PRACTICAL_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  data-aos="fade-up"
                  data-aos-delay={String(idx * 70)}
                  className="rounded-2xl border border-border bg-background p-6 transition-colors hover:border-orange"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-orange">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-foreground">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {pillar.detail}
                  </p>
                </div>
              );
            })}
          </div>

          <div
            data-aos="fade-up"
            data-aos-delay="120"
            className="mt-10 flex flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-obsidian p-7 text-white shadow-xl sm:p-9 lg:flex-row lg:items-center"
          >
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-orange">
                Start Your Material Enquiry
              </p>
              <h3 className="mt-2 font-serif text-2xl tracking-tight text-white sm:text-3xl">
                Ready to quote a cutting list, room renovation, or commercial schedule?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Share preferred brands, design codes, or reference photos so we can respond across
                your complete interior material list.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button asChild size="lg" className="bg-orange text-white hover:bg-orange/90">
                <Link to="/project-enquiries">
                  Request a Quote
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/20 bg-transparent text-white hover:border-orange hover:bg-white/10 hover:text-white"
              >
                <Link to="/contact">
                  <MessageSquareText className="mr-2 h-4 w-4 text-orange" />
                  Contact Us
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
