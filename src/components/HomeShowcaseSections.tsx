import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Eye,
  FileSpreadsheet,
  HardHat,
  Home,
  Layers,
  MessageSquareText,
  Palette,
  Ruler,
  Search,
  Sparkles,
  Target,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MissionPillar {
  id: "mission" | "vision" | "standards";
  badge: string;
  label: string;
  headline: string;
  statement: string;
  points: string[];
  metricTitle: string;
  metricValue: string;
  metricCaption: string;
}

const MISSION_PILLARS: readonly MissionPillar[] = [
  {
    id: "mission",
    badge: "OUR MISSION",
    label: "Our Mission",
    headline: "Bring every interior layer into one dependable sourcing desk.",
    statement:
      "Simplify how homeowners, designers, carpenters, and contractors specify and enquire about plywood, boards, laminates, veneers, architectural hardware, modular kitchens, profiles, adhesives, and mattresses — with transparent product specifications and one consolidated enquiry workflow.",
    points: [
      "Eliminate fragmented follow-ups across separate board, laminate, and fitting dealers.",
      "Present technical specifications — grades, thicknesses, dimensions, and design codes — clearly up front.",
      "Support both complete site schedules and single replacement fittings from a photo or model code.",
    ],
    metricTitle: "Unified Catalogue",
    metricValue: "8 Categories",
    metricCaption: "Structural boards through surface finishes, hardware, and sleep systems.",
  },
  {
    id: "vision",
    badge: "OUR VISION",
    label: "Our Vision",
    headline: "Make architectural material planning effortless from drawing to site.",
    statement:
      "Be the most trusted material partner for residential renovations and commercial fit-outs — where furniture drawings, cutting lists, physical finish samples, and appliance dimensions translate seamlessly into accurate project quotes.",
    points: [
      "Bridge specification design intent with real site dimensions and manufacturer guidance.",
      "Pair trusted multi-brand choices across SRG, Hettich, Century, Green, Sleek, VOX, Fevicol, and King Koil.",
      "Help projects stay aligned on sheet matching, hardware sizing, and finish coordination.",
    ],
    metricTitle: "Partner Network",
    metricValue: "30+ Brands",
    metricCaption: "Curated Indian and international interior material manufacturers.",
  },
  {
    id: "standards",
    badge: "OUR PRINCIPLES",
    label: "How We Work",
    headline: "Clarity before ordering prevents rework on site.",
    statement:
      "Every material enquiry starts with verifying the right grade, thickness, opening clearance, or finish in the room's actual lighting — so you receive quotes built around your exact installation.",
    points: [
      "Encourage physical swatch checks alongside digital laminate and veneer shortlisting.",
      "Match appliance cut-outs, hinge angles, and drawer travel depths early in kitchen planning.",
      "Combine boards, adhesives, tapes, and fasteners in one site-ready quote.",
    ],
    metricTitle: "Single Enquiry",
    metricValue: "1 Material List",
    metricCaption: "Send drawings, SKUs, or photos together in a single quote request.",
  },
];

interface SourcingStep {
  step: string;
  title: string;
  shortTitle: string;
  summary: string;
  whatToPrepare: string[];
  outputLabel: string;
  outputDetail: string;
  ctaLabel: string;
  ctaTo: "/products" | "/brands" | "/project-enquiries";
}

const SOURCING_STEPS: readonly SourcingStep[] = [
  {
    step: "01",
    title: "Browse by category or brand",
    shortTitle: "Shortlist Specs",
    summary:
      "Explore boards, laminates, veneers, hardware, modular kitchens, soffits, installation adhesives, and mattresses with clear filter attributes.",
    whatToPrepare: [
      "Filter by Board Type, Grade, Thickness, Finish, or Brand",
      "Open product pages to copy exact product or design codes",
      "Shortlist comparable alternatives across multiple brands",
    ],
    outputLabel: "Catalogue Ready",
    outputDetail:
      "Compare SRG vs Reliance Relwood grades or Hettich vs Ozone dimensions side by side.",
    ctaLabel: "Browse Catalogue",
    ctaTo: "/products",
  },
  {
    step: "02",
    title: "Align dimensions & physical swatches",
    shortTitle: "Verify Fit & Finish",
    summary:
      "Check screw-hole centre distances for handles, door thickness for hinges, inside bed frame sizes for mattresses, and lighting for finishes.",
    whatToPrepare: [
      "Measure centre-to-centre handle spacing or open-door hinge photos",
      "Shortlist appliance models before finalising kitchen cabinet openings",
      "Request physical laminate or sequence-matched veneer samples",
    ],
    outputLabel: "Site-Verified",
    outputDetail: "Prevent mismatched cut-outs, finish shifts, or adjacent panel grain mismatches.",
    ctaLabel: "Explore Brands",
    ctaTo: "/brands",
  },
  {
    step: "03",
    title: "Combine boards, surfaces & consumables",
    shortTitle: "Bundle Material List",
    summary:
      "Pull structural plywood, routed MDF, decorative laminates, hardware, Fevicol adhesives, 3M tapes, and LP screws into one unified requirement.",
    whatToPrepare: [
      "Group sheets by application (carcass, shutters, panelling)",
      "List hardware quantities alongside corresponding panel thicknesses",
      "Include adhesive bucket sizes, tape rolls, and screw pack counts",
    ],
    outputLabel: "Zero Missing Items",
    outputDetail:
      "One coordinated requirement instead of separate calls for boards and consumables.",
    ctaLabel: "Start Material List",
    ctaTo: "/project-enquiries",
  },
  {
    step: "04",
    title: "Submit your drawing or list for a quote",
    shortTitle: "Receive Project Quote",
    summary:
      "Upload a cutting list, room plan, PDF schedule, or reference photo in Project Enquiries to get pricing and availability across your full list.",
    whatToPrepare: [
      "Attach CSV/Excel schedules, sketches, or site photos (optional)",
      "Note your project location and preferred brand codes",
      "Include delivery or room-by-room schedule notes if applicable",
    ],
    outputLabel: "Direct Response",
    outputDetail: "Oswalply reviews availability, alternatives, and bundled supply pricing.",
    ctaLabel: "Send Project Enquiry",
    ctaTo: "/project-enquiries",
  },
];

interface AudienceRole {
  id: "homeowners" | "designers" | "contractors";
  role: string;
  tag: string;
  headline: string;
  description: string;
  highlights: string[];
  recommendedAction: string;
  actionTo: "/products" | "/project-enquiries";
  actionLabel: string;
}

const AUDIENCE_ROLES: readonly AudienceRole[] = [
  {
    id: "homeowners",
    role: "Homeowners",
    tag: "Renovations & New Homes",
    headline: "Choose finishes and fittings without technical guesswork.",
    description:
      "Compare laminate colours, kitchen layouts, quiet soft-close hardware, and King Koil mattresses in one organised space — even if you are starting from reference photos.",
    highlights: [
      "Send reference images or rough room measurements when still deciding",
      "Find replacement hinges and handles with simple measurement guides",
      "Coordinate Sleek modular kitchens with matching finishes and appliances",
    ],
    recommendedAction: "Best starting point: Explore categories or send a room photo.",
    actionTo: "/products",
    actionLabel: "Browse Home Materials",
  },
  {
    id: "designers",
    role: "Architects & Designers",
    tag: "Material Schedules & Moodboards",
    headline: "Specify across 30+ curated brands from a single material index.",
    description:
      "Source consistent grades, tactile laminates, crown or quarter-cut veneers, VOX soffits, and architectural metal profiles with reliable code-level enquiry tracking.",
    highlights: [
      "Shortlist design codes across Green, Advance, Century, Euro Pratik & more",
      "Ask for sequence-matched veneer sheets for adjoining wall panels",
      "Attach complete BOQs or finish schedules in Project Enquiries",
    ],
    recommendedAction: "Best starting point: Upload your material schedule for availability.",
    actionTo: "/project-enquiries",
    actionLabel: "Upload Material Schedule",
  },
  {
    id: "contractors",
    role: "Carpenters & Contractors",
    tag: "Site Execution & Bulk Supply",
    headline: "Keep carcass boards, fasteners, and fittings moving on schedule.",
    description:
      "Consolidate BWR/BWP plywood, Action TESA MDF, SHERA cement sheets, drawer runners, Fevicol adhesives, and LP screws into one combined quote per site.",
    highlights: [
      "Specify exact thicknesses (8 mm–19 mm), sheet sizes, and pack counts",
      "Bundle hardware hinges, channels, locks, and adhesives on one order",
      "Verify manufacturer exposure guidance for outdoor soffits and cement boards",
    ],
    recommendedAction:
      "Best starting point: Send cutting lists with brand codes & pack quantities.",
    actionTo: "/project-enquiries",
    actionLabel: "Quote Site Requirement",
  },
];

export function MissionVisionSection() {
  const [activeId, setActiveId] = useState<MissionPillar["id"]>("mission");
  const activePillar = MISSION_PILLARS.find((item) => item.id === activeId) ?? MISSION_PILLARS[0]!;

  return (
    <section className="relative overflow-hidden border-y border-border bg-card bg-architectural-grid py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Interactive Tab Switcher */}
        <div
          data-aos="fade-up"
          className="flex flex-col justify-between gap-6 border-b border-border pb-8 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange">
              02 / Mission &amp; Vision
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
              Built around how interior projects are actually specified
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Mission, Vision and Principles"
            className="inline-flex flex-wrap gap-2 rounded-xl border border-border bg-background p-1.5"
          >
            {MISSION_PILLARS.map((pillar) => {
              const selected = pillar.id === activePillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(pillar.id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all",
                    selected
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-card hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full transition-colors",
                      selected ? "bg-orange" : "bg-border",
                    )}
                  />
                  {pillar.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Feature Spotlight + Always-Visible Mission & Vision Cards */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left 7 Cols: Active Spotlight Panel */}
          <div
            data-aos="fade-right"
            className="flex flex-col justify-between rounded-2xl border border-border bg-obsidian p-7 text-obsidian-foreground shadow-lg sm:p-9 lg:col-span-7"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orange">
                  {activePillar.id === "mission" && <Target className="h-3.5 w-3.5" />}
                  {activePillar.id === "vision" && <Eye className="h-3.5 w-3.5" />}
                  {activePillar.id === "standards" && <Compass className="h-3.5 w-3.5" />}
                  {activePillar.badge}
                </span>

                <span className="font-mono text-xs text-white/50">
                  {activePillar.metricTitle}:{" "}
                  <strong className="text-white">{activePillar.metricValue}</strong>
                </span>
              </div>

              <h3 className="mt-6 font-serif text-2xl font-normal leading-snug text-white sm:text-3xl">
                {activePillar.headline}
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-white/75 sm:text-base">
                {activePillar.statement}
              </p>

              <ul className="mt-6 space-y-3 border-t border-white/10 pt-6">
                {activePillar.points.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-white/85">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
              <p className="max-w-sm text-xs text-white/60">{activePillar.metricCaption}</p>
              <Button asChild className="bg-orange text-orange-foreground hover:bg-orange/90">
                <Link to="/about">
                  About Oswalply
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Right 5 Cols: Paired Mission & Vision Architectural Cards + Geometric Blueprint */}
          <div
            data-aos="fade-left"
            data-aos-delay="80"
            className="flex flex-col justify-between gap-5 lg:col-span-5"
          >
            {/* Mission Summary Card */}
            <div
              onClick={() => setActiveId("mission")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveId("mission");
                }
              }}
              className={cn(
                "cursor-pointer rounded-2xl border p-6 transition-all",
                activeId === "mission"
                  ? "border-orange bg-background shadow-md"
                  : "border-border bg-background/70 hover:border-orange/50 hover:bg-background",
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-orange">
                    <Target className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-orange">
                      Mission
                    </p>
                    <h4 className="text-base font-semibold text-foreground">
                      One Catalogue. Full Material Visibility.
                    </h4>
                  </div>
                </div>
                <ArrowRight
                  className={cn(
                    "h-4 w-4 transition-transform",
                    activeId === "mission"
                      ? "translate-x-0.5 text-orange"
                      : "text-muted-foreground",
                  )}
                />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Unite structural plywood, boards, surfaces, fittings, and kitchen systems so every
                schedule can be compared and quoted in one place.
              </p>
            </div>

            {/* Vision Summary Card */}
            <div
              onClick={() => setActiveId("vision")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveId("vision");
                }
              }}
              className={cn(
                "cursor-pointer rounded-2xl border p-6 transition-all",
                activeId === "vision"
                  ? "border-orange bg-background shadow-md"
                  : "border-border bg-background/70 hover:border-orange/50 hover:bg-background",
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-orange">
                    <Eye className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-orange">
                      Vision
                    </p>
                    <h4 className="text-base font-semibold text-foreground">
                      Zero Friction Between Design &amp; Site Execution.
                    </h4>
                  </div>
                </div>
                <ArrowRight
                  className={cn(
                    "h-4 w-4 transition-transform",
                    activeId === "vision" ? "translate-x-0.5 text-orange" : "text-muted-foreground",
                  )}
                />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Become the default specification desk for designers, carpenters, and homeowners
                seeking reliable brands and accurate sizing guidance.
              </p>
            </div>

            {/* Architectural Layer Visual Card */}
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-background p-5">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  LAYERED SPECIFICATION
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  Core Boards + Decorative Skins + Hardware
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Built to match thicknesses, edge trims, and adhesives together.
                </p>
              </div>
              <svg viewBox="0 0 96 76" className="h-16 w-20 shrink-0" aria-hidden="true">
                <polygon
                  points="48,6 88,22 48,38 8,22"
                  fill="#FF6C37"
                  stroke="#212121"
                  strokeWidth="1.5"
                />
                <polygon
                  points="48,22 88,38 48,54 8,38"
                  fill="#FFFFFF"
                  stroke="#212121"
                  strokeWidth="1.5"
                />
                <polygon
                  points="48,38 88,54 48,70 8,54"
                  fill="#212121"
                  stroke="#212121"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SourcingProcessSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStep = SOURCING_STEPS[activeIndex] ?? SOURCING_STEPS[0]!;

  const stepIcons = [Search, Ruler, Layers, FileSpreadsheet];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div
        data-aos="fade-up"
        className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end"
      >
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange">
            04 / Sourcing Workflow
          </p>
          <h2 className="mt-2 font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
            From shortlist to a unified quote
          </h2>
        </div>
        <p className="max-w-md text-sm text-muted-foreground">
          Follow four practical steps to turn rough sketches, swatches, or site cutting lists into
          one complete enquiry.
        </p>
      </div>

      {/* 4 Step Cards — Uniform Light Surface with Orange Active Border */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SOURCING_STEPS.map((item, idx) => {
          const isActive = idx === activeIndex;
          const Icon = stepIcons[idx] ?? Sparkles;
          return (
            <button
              key={item.step}
              type="button"
              onClick={() => setActiveIndex(idx)}
              data-aos="fade-up"
              data-aos-delay={String(idx * 70)}
              className={cn(
                "group flex flex-col justify-between rounded-2xl border p-6 text-left transition-all",
                isActive
                  ? "border-orange bg-card shadow-md ring-1 ring-orange/30"
                  : "border-border bg-card hover:border-orange/50 hover:shadow-sm",
              )}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "font-mono text-xs font-bold tracking-[0.18em]",
                      isActive ? "text-orange" : "text-muted-foreground",
                    )}
                  >
                    STEP {item.step}
                  </span>
                  <span
                    className={cn(
                      "inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors",
                      isActive
                        ? "bg-orange text-orange-foreground"
                        : "bg-secondary text-foreground group-hover:bg-primary group-hover:text-orange",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold text-foreground">{item.shortTitle}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{item.summary}</p>
              </div>
              <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <span className={cn(isActive && "text-orange")}>
                  {isActive ? "Selected step" : "Inspect step"}
                </span>
                <ArrowRight
                  className={cn(
                    "h-3.5 w-3.5 transition-transform",
                    isActive ? "translate-x-0.5 text-orange" : "group-hover:translate-x-0.5",
                  )}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Step Detail Inspector Strip */}
      <div
        data-aos="fade-up"
        data-aos-delay="100"
        className="mt-6 grid gap-6 rounded-2xl border border-border bg-obsidian p-6 text-obsidian-foreground sm:p-8 lg:grid-cols-12 lg:items-center"
      >
        <div className="lg:col-span-7">
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-orange px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-orange-foreground">
              Step {activeStep.step}
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-white/60">
              {activeStep.outputLabel}
            </span>
          </div>
          <h3 className="mt-4 font-serif text-2xl font-normal text-white sm:text-3xl">
            {activeStep.title}
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/75">
            {activeStep.outputDetail}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-obsidian-card p-5 lg:col-span-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orange">
            Checklist for this step
          </p>
          <ul className="mt-3 space-y-2.5">
            {activeStep.whatToPrepare.map((check) => (
              <li
                key={check}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-white/85 sm:text-sm"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                <span>{check}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5">
            <Button
              asChild
              className="w-full bg-orange text-orange-foreground hover:bg-orange/90 sm:w-auto"
            >
              <Link to={activeStep.ctaTo}>
                {activeStep.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AudienceBentoSection() {
  const roleIcons = {
    homeowners: Home,
    designers: Palette,
    contractors: HardHat,
  } as const;

  return (
    <section className="bg-obsidian py-16 text-obsidian-foreground lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          data-aos="fade-up"
          className="flex flex-col justify-between gap-4 border-b border-white/15 pb-8 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange">
              05 / Who We Serve
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal tracking-tight text-white sm:text-4xl">
              Tailored for homeowners, designers, carpenters &amp; contractors
            </h2>
          </div>
          <Button
            asChild
            variant="outline"
            className="border-white/25 bg-transparent text-white hover:border-orange hover:bg-white/10 hover:text-white"
          >
            <Link to="/contact">
              <MessageSquareText className="h-4 w-4 text-orange" />
              Talk to Our Desk
            </Link>
          </Button>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {AUDIENCE_ROLES.map((item, idx) => {
            const Icon = roleIcons[item.id];
            return (
              <div
                key={item.id}
                data-aos="fade-up"
                data-aos-delay={String(idx * 90)}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-obsidian-card p-7 transition-all hover:-translate-y-1 hover:border-orange/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-orange">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/70">
                      {item.tag}
                    </span>
                  </div>

                  <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-orange">
                    {item.role}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-normal leading-snug text-white">
                    {item.headline}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/70">{item.description}</p>

                  <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                    {item.highlights.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-white/85 sm:text-sm"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 border-t border-white/10 pt-5">
                  <p className="text-xs text-white/55">{item.recommendedAction}</p>
                  <Button
                    asChild
                    className="mt-4 w-full bg-orange text-orange-foreground hover:bg-orange/90"
                  >
                    <Link to={item.actionTo}>
                      {item.actionLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
