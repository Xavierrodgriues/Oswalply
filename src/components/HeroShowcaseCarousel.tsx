import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { PRODUCT_IMAGE_URL, type CatalogCategory, type CatalogProduct } from "@/lib/oswalply-data";

interface HeroShowcaseCarouselProps {
  categories: CatalogCategory[];
  products: CatalogProduct[];
}

interface SimpleSlide {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  primaryCtaLabel: string;
  primaryCategorySlug?: string | undefined;
  secondaryCtaLabel: string;
  imageUrl: string;
  isPrimaryHero: boolean;
}

export function HeroShowcaseCarousel({ categories, products }: HeroShowcaseCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const slides = useMemo<SimpleSlide[]>(() => {
    const slideImages: Record<string, string> = {
      laminates: "/images/hero-laminates.jpg",
      "hardware-accessories": "/images/hero-hardware.jpg",
      "modular-kitchens-appliances": "/images/hero-modular-kitchen.jpg",
    };

    const featuredSlugs = ["laminates", "hardware-accessories", "modular-kitchens-appliances"];

    return featuredSlugs
      .map((slug, idx) => {
        const cat = categories.find((c) => c.slug === slug);
        if (!cat) return null;
        const catCustomImg = products.find(
          (p) => p.category_slug === slug && p.image_url !== PRODUCT_IMAGE_URL,
        )?.image_url;

        return {
          id: cat.slug,
          eyebrow: cat.title,
          title: cat.tagline,
          description: cat.description,
          primaryCtaLabel: `Explore ${cat.title}`,
          primaryCategorySlug: cat.slug,
          secondaryCtaLabel: cat.cta_label,
          imageUrl: catCustomImg ?? slideImages[slug] ?? PRODUCT_IMAGE_URL,
          isPrimaryHero: idx === 0,
        };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null);
  }, [categories, products]);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => {
      setSelectedIndex(api.selectedScrollSnap());
    };
    const onPointerDown = () => setIsDragging(true);
    const onPointerUp = () => setIsDragging(false);

    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    api.on("pointerDown", onPointerDown);
    api.on("pointerUp", onPointerUp);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
      api.off("pointerDown", onPointerDown);
      api.off("pointerUp", onPointerUp);
    };
  }, [api]);

  useEffect(() => {
    if (!api || isDragging || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      api.scrollNext();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [api, isDragging, slides.length, selectedIndex]);

  return (
    <section className="relative w-full overflow-hidden bg-obsidian text-white">
      <Carousel setApi={setApi} opts={{ loop: true, align: "start" }} className="w-full">
        <CarouselContent className="ml-0">
          {slides.map((slide, idx) => {
            const isActive = selectedIndex === idx;
            const HeadingTag = slide.isPrimaryHero ? "h1" : "h2";

            return (
              <CarouselItem key={slide.id} className="pl-0">
                <div className="relative flex min-h-[calc(100svh-4rem)] w-full items-center py-20">
                  <img
                    src={slide.imageUrl}
                    alt={slide.eyebrow}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/25" />

                  <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div key={`${slide.id}-${isActive ? "active" : "idle"}`} className="max-w-2xl">
                      <p
                        style={{ animationDelay: "40ms" }}
                        className={`font-mono text-xs font-semibold uppercase tracking-widest text-orange ${
                          isActive ? "animate-hero-reveal" : "opacity-0"
                        }`}
                      >
                        {slide.eyebrow}
                      </p>

                      <HeadingTag
                        style={{ animationDelay: "110ms" }}
                        className={`mt-4 font-serif text-4xl leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl ${
                          isActive ? "animate-hero-reveal" : "opacity-0"
                        }`}
                      >
                        {slide.title}
                      </HeadingTag>

                      <p
                        style={{ animationDelay: "180ms" }}
                        className={`mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg ${
                          isActive ? "animate-hero-reveal" : "opacity-0"
                        }`}
                      >
                        {slide.description}
                      </p>

                      <div
                        style={{ animationDelay: "250ms" }}
                        className={`mt-8 flex flex-wrap items-center gap-3.5 ${
                          isActive ? "animate-hero-reveal" : "opacity-0"
                        }`}
                      >
                        {slide.primaryCategorySlug ? (
                          <Button
                            asChild
                            size="lg"
                            className="bg-orange px-6 text-white hover:bg-orange/90"
                          >
                            <Link
                              to="/products/$categorySlug"
                              params={{ categorySlug: slide.primaryCategorySlug }}
                            >
                              {slide.primaryCtaLabel}
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                          </Button>
                        ) : (
                          <Button
                            asChild
                            size="lg"
                            className="bg-orange px-6 text-white hover:bg-orange/90"
                          >
                            <Link to="/products">
                              {slide.primaryCtaLabel}
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                          </Button>
                        )}

                        <Button
                          asChild
                          variant="outline"
                          size="lg"
                          className="border-white/35 bg-transparent px-6 text-white hover:border-white hover:bg-white hover:text-obsidian"
                        >
                          <Link
                            to="/project-enquiries"
                            search={
                              slide.primaryCategorySlug
                                ? { category: slide.primaryCategorySlug }
                                : {}
                            }
                          >
                            {slide.secondaryCtaLabel}
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>

      {/* Clean Minimal Dots & Prev/Next Controls */}
      {slides.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 z-20 mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="pointer-events-auto flex items-center gap-2">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Go to slide ${idx + 1}: ${slide.eyebrow}`}
                onClick={() => api?.scrollTo(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  selectedIndex === idx ? "w-8 bg-orange" : "w-2.5 bg-white/40 hover:bg-white/75"
                }`}
              />
            ))}
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => api?.scrollPrev()}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-sm transition-colors hover:border-orange hover:bg-orange"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => api?.scrollNext()}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-sm transition-colors hover:border-orange hover:bg-orange"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
