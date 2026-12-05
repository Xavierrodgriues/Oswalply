import { fireEvent, render, screen } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { ProductCatalogExplorer } from "@/components/ProductCatalogExplorer";
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from "@/lib/oswalply-data";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    ...rest
  }: {
    children?: ReactNode;
    to?: string;
    params?: unknown;
  } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={typeof to === "string" ? to : "#"} {...rest}>
      {children}
    </a>
  ),
}));

describe("ProductCatalogExplorer", () => {
  it("filters by search query and shows empty state when no product matches", () => {
    render(
      <ProductCatalogExplorer products={FALLBACK_PRODUCTS} categories={FALLBACK_CATEGORIES} />,
    );

    const searchInput = screen.getByPlaceholderText("Search products, brands or model numbers");

    fireEvent.change(searchInput, { target: { value: "GRN-LAM-1042-MT" } });
    expect(screen.getByText("Green Matte Sage Solid Laminate")).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "NON_EXISTENT_XYZ" } });
    expect(screen.getByText("No products match these filters.")).toBeInTheDocument();
  });

  it("renders category-specific filters when locked to a category", () => {
    render(
      <ProductCatalogExplorer
        products={FALLBACK_PRODUCTS.filter((p) => p.category_slug === "plywood-boards")}
        categories={FALLBACK_CATEGORIES}
        lockedCategorySlug="plywood-boards"
      />,
    );

    expect(screen.getByLabelText("Filter by Board Type")).toBeInTheDocument();
    expect(screen.getByLabelText("Filter by Grade")).toBeInTheDocument();
    expect(screen.getByLabelText("Filter by Thickness")).toBeInTheDocument();
    expect(screen.getByLabelText("Filter by Sheet Size")).toBeInTheDocument();
  });
});
