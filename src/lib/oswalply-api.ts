import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import {
  FALLBACK_ABOUT_CONTENT,
  FALLBACK_BRANDS_CONTENT,
  FALLBACK_CATEGORIES,
  FALLBACK_CONTACT_CONTENT,
  FALLBACK_ENQUIRY_CONTENT,
  FALLBACK_FOOTER_CONTENT,
  FALLBACK_HOME_CONTENT,
  FALLBACK_PRODUCTS,
  FALLBACK_PRODUCTS_CONTENT,
  PRODUCT_IMAGE_URL,
  type AboutPageContent,
  type BrandsPageContent,
  type CatalogCategory,
  type CatalogProduct,
  type CatalogRange,
  type ContactPageContent,
  type EnquiryPageContent,
  type FaqItem,
  type FooterContent,
  type HomePageContent,
  type ProductSpec,
  type ProductsPageContent,
} from "./oswalply-data";

export interface SitePageResult<T> {
  slug: string;
  title: string;
  description: string;
  content: T;
}

export interface ProjectEnquiryPayload {
  name: string;
  mobileNumber: string;
  email: string;
  company: string;
  projectLocation: string;
  requirements: string;
  productCode: string;
  privacyAccepted: boolean;
  attachmentFile: File | null;
}

function asObject(value: unknown): Record<string, unknown> | null {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

function parseFaqs(value: Json | unknown): FaqItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      const obj = asObject(item);
      if (!obj) return null;
      const question = typeof obj["question"] === "string" ? obj["question"] : "";
      const answer = typeof obj["answer"] === "string" ? obj["answer"] : "";
      if (!question || !answer) return null;
      return { question, answer };
    })
    .filter((item): item is FaqItem => item !== null);
}

function parseSpecifications(value: unknown): ProductSpec[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      const obj = asObject(item);
      if (!obj) return null;
      const label = typeof obj["label"] === "string" ? obj["label"] : "";
      const val = typeof obj["value"] === "string" ? obj["value"] : "";
      if (!label || !val) return null;
      return { label, value: val };
    })
    .filter((item): item is ProductSpec => item !== null);
}

function parseFilterAttributes(value: unknown): Record<string, string> {
  const obj = asObject(value);
  if (!obj) return {};
  const result: Record<string, string> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (typeof val === "string" && val.trim().length > 0) {
      result[key] = val;
    }
  }
  return result;
}

export async function fetchSitePage<T>(
  slug: string,
  fallbackTitle: string,
  fallbackDescription: string,
  fallbackContent: T,
): Promise<SitePageResult<T>> {
  try {
    const { data, error } = await supabase
      .from("site_pages")
      .select("slug, title, description, content")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !data) {
      return {
        slug,
        title: fallbackTitle,
        description: fallbackDescription,
        content: fallbackContent,
      };
    }

    const contentObj = asObject(data.content);
    return {
      slug: data.slug,
      title: data.title,
      description: data.description,
      content: contentObj ? ({ ...fallbackContent, ...contentObj } as T) : fallbackContent,
    };
  } catch {
    return {
      slug,
      title: fallbackTitle,
      description: fallbackDescription,
      content: fallbackContent,
    };
  }
}

export async function fetchCategories(): Promise<CatalogCategory[]> {
  try {
    const { data, error } = await supabase
      .from("catalog_categories")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return FALLBACK_CATEGORIES;
    }

    return data.map((row) => ({
      slug: row.slug,
      title: row.title,
      tagline: row.tagline,
      description: row.description,
      range_text: row.range_text,
      brand_names: row.brand_names,
      browse_items: row.browse_items,
      filters: row.filters,
      why_choose: row.why_choose,
      faqs: parseFaqs(row.faqs),
      cta_label: row.cta_label,
      sort_order: row.sort_order,
    }));
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

export async function fetchCategoryBySlug(slug: string): Promise<CatalogCategory | null> {
  try {
    const { data, error } = await supabase
      .from("catalog_categories")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !data) {
      return FALLBACK_CATEGORIES.find((cat) => cat.slug === slug) ?? null;
    }

    return {
      slug: data.slug,
      title: data.title,
      tagline: data.tagline,
      description: data.description,
      range_text: data.range_text,
      brand_names: data.brand_names,
      browse_items: data.browse_items,
      filters: data.filters,
      why_choose: data.why_choose,
      faqs: parseFaqs(data.faqs),
      cta_label: data.cta_label,
      sort_order: data.sort_order,
    };
  } catch {
    return FALLBACK_CATEGORIES.find((cat) => cat.slug === slug) ?? null;
  }
}

export async function fetchRanges(categorySlug?: string): Promise<CatalogRange[]> {
  try {
    let query = supabase
      .from("catalog_ranges")
      .select("id, category_slug, name, brand, range_details, sort_order")
      .eq("is_published", true)
      .order("sort_order", { ascending: true });

    if (categorySlug) {
      query = query.eq("category_slug", categorySlug);
    }

    const { data, error } = await query;
    if (error || !data) {
      return [];
    }
    return data;
  } catch {
    return [];
  }
}

interface RawCatalogProductRow {
  id: string;
  slug: string;
  product_code: string;
  name: string;
  brand: string;
  category_slug: string;
  image_url: string;
  key_spec: string;
  overview: string;
  specifications: unknown;
  filter_attributes: unknown;
  faqs: unknown;
  sort_order: number;
}

function mapProductRow(row: RawCatalogProductRow): CatalogProduct {
  return {
    id: row.id,
    slug: row.slug,
    product_code: row.product_code,
    name: row.name,
    brand: row.brand,
    category_slug: row.category_slug,
    image_url: row.image_url || PRODUCT_IMAGE_URL,
    key_spec: row.key_spec,
    overview: row.overview,
    specifications: parseSpecifications(row.specifications),
    filter_attributes: parseFilterAttributes(row.filter_attributes),
    faqs: parseFaqs(row.faqs),
    sort_order: row.sort_order,
  };
}

export async function fetchProducts(categorySlug?: string): Promise<CatalogProduct[]> {
  try {
    // Query catalog_products if migrated onto the user's Supabase project;
    // gracefully fall back to the structured catalogue dataset otherwise.
    const client = supabase as unknown as {
      from: (table: string) => {
        select: (cols: string) => {
          eq: (
            col: string,
            val: unknown,
          ) => {
            order: (
              col: string,
              opts: { ascending: boolean },
            ) => Promise<{ data: RawCatalogProductRow[] | null; error: unknown }>;
          };
        };
      };
    };

    const { data, error } = await client
      .from("catalog_products")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return categorySlug
        ? FALLBACK_PRODUCTS.filter((p) => p.category_slug === categorySlug)
        : FALLBACK_PRODUCTS;
    }

    const mapped = data.map(mapProductRow);
    return categorySlug ? mapped.filter((p) => p.category_slug === categorySlug) : mapped;
  } catch {
    return categorySlug
      ? FALLBACK_PRODUCTS.filter((p) => p.category_slug === categorySlug)
      : FALLBACK_PRODUCTS;
  }
}

export async function fetchProductBySlug(slug: string): Promise<CatalogProduct | null> {
  const allProducts = await fetchProducts();
  return allProducts.find((p) => p.slug === slug) ?? null;
}

export async function submitProjectEnquiry(
  payload: ProjectEnquiryPayload,
): Promise<{ ok: boolean; attachmentPath: string | null }> {
  let attachmentPath: string | null = null;

  if (payload.attachmentFile) {
    const cleanFileName = payload.attachmentFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const objectKey = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${cleanFileName}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("enquiry-attachments")
      .upload(objectKey, payload.attachmentFile, {
        upsert: false,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }
    attachmentPath = uploadData?.path ?? objectKey;
  }

  const trimmedRequirements = payload.productCode.trim()
    ? `[Product Code: ${payload.productCode.trim()}]\n${payload.requirements.trim()}`
    : payload.requirements.trim();

  const insertPayload = {
    name: payload.name.trim(),
    mobile_number: payload.mobileNumber.trim(),
    email: payload.email.trim() || null,
    company: payload.company.trim() || null,
    project_location: payload.projectLocation.trim(),
    requirements: trimmedRequirements,
    attachment_path: attachmentPath,
    product_code: payload.productCode.trim() || null,
    privacy_accepted: payload.privacyAccepted,
  };

  // Try inserting with extended columns (product_code, privacy_accepted) first.
  const client = supabase as unknown as {
    from: (table: string) => {
      insert: (
        row: Record<string, unknown>,
      ) => Promise<{ error: { message: string; code?: string } | null }>;
    };
  };

  const { error } = await client.from("project_enquiries").insert(insertPayload);

  if (error) {
    // If the connected DB only has the base columns from 0000 migration, retry with base columns.
    if (
      error.message.includes("product_code") ||
      error.message.includes("privacy_accepted") ||
      error.code === "PGRST204"
    ) {
      const { error: baseError } = await supabase.from("project_enquiries").insert({
        name: payload.name.trim(),
        mobile_number: payload.mobileNumber.trim(),
        email: payload.email.trim() || null,
        company: payload.company.trim() || null,
        project_location: payload.projectLocation.trim(),
        requirements: trimmedRequirements,
        attachment_path: attachmentPath,
      });
      if (baseError) {
        throw new Error(baseError.message);
      }
      return { ok: true, attachmentPath };
    }

    throw new Error(error.message);
  }

  return { ok: true, attachmentPath };
}

export const homePageQueryOptions = () =>
  queryOptions({
    queryKey: ["site-page", "home"],
    queryFn: () =>
      fetchSitePage<HomePageContent>(
        "home",
        "Oswalply | Plywood, Laminates, Hardware & Kitchens",
        "Explore plywood, boards, laminates, veneers, hardware and kitchen products at Oswalply. Browse the catalogue and request a project quote.",
        FALLBACK_HOME_CONTENT,
      ),
  });

export const productsPageQueryOptions = () =>
  queryOptions({
    queryKey: ["site-page", "products"],
    queryFn: () =>
      fetchSitePage<ProductsPageContent>(
        "products",
        "Products | Oswalply",
        "Browse Oswalply products by category or brand, search ranges, and enquire about price and availability.",
        FALLBACK_PRODUCTS_CONTENT,
      ),
  });

export const brandsPageQueryOptions = () =>
  queryOptions({
    queryKey: ["site-page", "brands"],
    queryFn: () =>
      fetchSitePage<BrandsPageContent>(
        "brands",
        "Brands | Oswalply",
        "Browse the brands behind Oswalply plywood, fittings, laminates, kitchen products and interior materials.",
        FALLBACK_BRANDS_CONTENT,
      ),
  });

export const aboutPageQueryOptions = () =>
  queryOptions({
    queryKey: ["site-page", "about"],
    queryFn: () =>
      fetchSitePage<AboutPageContent>(
        "about",
        "About Us | Oswalply",
        "Materials for homes, furniture and commercial interiors from Oswalply.",
        FALLBACK_ABOUT_CONTENT,
      ),
  });

export const enquiryPageQueryOptions = () =>
  queryOptions({
    queryKey: ["site-page", "project-enquiries"],
    queryFn: () =>
      fetchSitePage<EnquiryPageContent>(
        "project-enquiries",
        "Project Enquiries | Oswalply",
        "Share your project requirements, preferred brands, product codes, sizes and quantities with Oswalply.",
        FALLBACK_ENQUIRY_CONTENT,
      ),
  });

export const contactPageQueryOptions = () =>
  queryOptions({
    queryKey: ["site-page", "contact"],
    queryFn: () =>
      fetchSitePage<ContactPageContent>(
        "contact",
        "Contact | Oswalply",
        "Let’s talk about what you need. Contact Oswalply about a board, finish, fitting or project requirement.",
        FALLBACK_CONTACT_CONTENT,
      ),
  });

export const footerPageQueryOptions = () =>
  queryOptions({
    queryKey: ["site-page", "footer"],
    queryFn: () =>
      fetchSitePage<FooterContent>(
        "footer",
        "Oswalply",
        FALLBACK_FOOTER_CONTENT.description,
        FALLBACK_FOOTER_CONTENT,
      ),
  });

export const categoriesQueryOptions = () =>
  queryOptions({
    queryKey: ["catalog-categories"],
    queryFn: fetchCategories,
  });

export const categoryBySlugQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["catalog-category", slug],
    queryFn: () => fetchCategoryBySlug(slug),
  });

export const rangesQueryOptions = (categorySlug?: string) =>
  queryOptions({
    queryKey: ["catalog-ranges", categorySlug ?? "all"],
    queryFn: () => fetchRanges(categorySlug),
  });

export const productsQueryOptions = (categorySlug?: string) =>
  queryOptions({
    queryKey: ["catalog-products", categorySlug ?? "all"],
    queryFn: () => fetchProducts(categorySlug),
  });

export const productBySlugQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["catalog-product", slug],
    queryFn: () => fetchProductBySlug(slug),
  });
