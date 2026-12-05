import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { resolveAdminEmail } from "@/lib/oswalply-admin-api";
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from "@/lib/oswalply-data";
import { routeTree } from "@/routeTree.gen";

describe("App routing", () => {
  it.each([
    "/",
    "/products",
    "/products/plywood-boards",
    "/products/hardware-accessories",
    "/products/modular-kitchens-appliances",
    "/products/laminates",
    "/products/veneers",
    "/products/soffits-profiles",
    "/products/adhesives-tapes-fasteners",
    "/products/mattresses",
    "/product/srg-architectural-bwr-plywood-19mm",
    "/brands",
    "/project-enquiries",
    "/about",
    "/contact",
    "/privacy-policy",
    "/admin",
  ])("matches %s without falling back to root", (path) => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
    });

    const matches = router.matchRoutes(path);
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

describe("Oswalply admin auth helper", () => {
  it("maps short admin ID to admin email and preserves full emails", () => {
    expect(resolveAdminEmail("admin")).toBe("admin@oswalply.example");
    expect(resolveAdminEmail("  owner@oswalply.in ")).toBe("owner@oswalply.in");
  });
});

describe("Oswalply catalogue integrity", () => {
  it("contains all 8 categories and covers every listed brand with at least one product", () => {
    expect(FALLBACK_CATEGORIES).toHaveLength(8);
    for (const category of FALLBACK_CATEGORIES) {
      for (const brand of category.brand_names) {
        const match = FALLBACK_PRODUCTS.find(
          (p) => p.category_slug === category.slug && p.brand === brand,
        );
        expect(match).toBeDefined();
      }
    }
  });
});
