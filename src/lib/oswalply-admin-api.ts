import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import type {
  CatalogCategory,
  CatalogProduct,
  CatalogRange,
  FaqItem,
  ProductSpec,
} from "./oswalply-data";

export interface AdminSessionInfo {
  userId: string;
  email: string;
  mode: "supabase_auth" | "rpc_session";
}

export interface AdminProductRecord extends CatalogProduct {
  is_published: boolean;
}

export interface AdminCategoryRecord extends CatalogCategory {
  is_published: boolean;
}

export interface AdminRangeRecord extends CatalogRange {
  is_published: boolean;
}

export interface AdminSitePageRecord {
  slug: string;
  title: string;
  description: string;
  content: Record<string, unknown>;
  is_published: boolean;
  updated_at: string;
}

export interface AdminProjectEnquiryRecord {
  id: string;
  name: string;
  mobile_number: string;
  email: string | null;
  company: string | null;
  project_location: string;
  requirements: string;
  attachment_path: string | null;
  product_code?: string | null;
  privacy_accepted?: boolean;
  created_at: string;
}

const ADMIN_TOKEN_KEY = "oswalply_admin_session_token";

function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function resolveAdminEmail(idOrEmail: string): string {
  const trimmed = idOrEmail.trim().toLowerCase();
  if (!trimmed) return "";
  if (trimmed.includes("@")) return trimmed;
  return `${trimmed}@oswalply.example`;
}

interface RpcClient {
  rpc: (
    fn: string,
    args?: Record<string, unknown>,
  ) => Promise<{ data: unknown; error: { message: string } | null }>;
}

function getRpcClient(): RpcClient {
  return supabase as unknown as RpcClient;
}

async function verifyIsAdminUser(userId: string): Promise<boolean> {
  const client = supabase as unknown as {
    from: (table: string) => {
      select: (cols: string) => {
        eq: (
          col: string,
          val: string,
        ) => {
          maybeSingle: () => Promise<{
            data: { user_id: string } | null;
            error: { message: string } | null;
          }>;
        };
      };
    };
  };

  const { data, error } = await client
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) return false;
  return data.user_id === userId;
}

export async function getAdminSession(): Promise<AdminSessionInfo | null> {
  const { data, error } = await supabase.auth.getSession();
  if (!error && data.session?.user) {
    const isAdmin = await verifyIsAdminUser(data.session.user.id);
    if (isAdmin) {
      return {
        userId: data.session.user.id,
        email: data.session.user.email ?? "admin@oswalply.example",
        mode: "supabase_auth",
      };
    }
  }

  const token = getStoredToken();
  if (!token) return null;

  const { data: rpcData, error: rpcError } = await getRpcClient().rpc("oswalply_admin_verify", {
    p_token: token,
  });

  if (rpcError || !rpcData || typeof rpcData !== "object") {
    setStoredToken(null);
    return null;
  }

  const payload = rpcData as Record<string, unknown>;
  return {
    userId: String(payload["admin_id"] ?? "admin"),
    email: String(payload["email"] ?? "admin@oswalply.example"),
    mode: "rpc_session",
  };
}

export async function signInAdmin(idOrEmail: string, password: string): Promise<AdminSessionInfo> {
  const email = resolveAdminEmail(idOrEmail);
  if (!email || !password) {
    throw new Error("Please enter both Admin ID and Password.");
  }

  // First try native Supabase Auth (if Email provider is enabled in Supabase).
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (!error && data.user) {
    const isAdmin = await verifyIsAdminUser(data.user.id);
    if (!isAdmin) {
      await supabase.auth.signOut();
      throw new Error("This account is not registered in public.admin_users.");
    }
    setStoredToken(null);
    return {
      userId: data.user.id,
      email: data.user.email ?? email,
      mode: "supabase_auth",
    };
  }

  // Fallback to database-backed admin login RPC when Email logins are disabled.
  const { data: rpcData, error: rpcError } = await getRpcClient().rpc("oswalply_admin_login", {
    p_admin_id: idOrEmail.trim(),
    p_password: password,
  });

  if (rpcError || !rpcData || typeof rpcData !== "object") {
    const msg = rpcError?.message ?? error?.message ?? "Sign in failed.";
    throw new Error(msg);
  }

  const payload = rpcData as Record<string, unknown>;
  const token = String(payload["token"] ?? "");
  if (!token) {
    throw new Error("Admin session token was not returned.");
  }

  setStoredToken(token);
  return {
    userId: String(payload["admin_id"] ?? "admin"),
    email: String(payload["email"] ?? email),
    mode: "rpc_session",
  };
}

export async function signOutAdmin(): Promise<void> {
  const token = getStoredToken();
  if (token) {
    try {
      await getRpcClient().rpc("oswalply_admin_logout", { p_token: token });
    } catch {
      // ignore logout error
    }
    setStoredToken(null);
  }
  await supabase.auth.signOut();
}

function fileToCompressedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxWidth = 1000;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/webp", 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadProductImage(file: File): Promise<string> {
  const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
  if (!allowedTypes.has(file.type)) {
    throw new Error("Please upload a JPG, PNG, WEBP, or AVIF image.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image size must be 5 MB or less.");
  }

  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const objectPath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${cleanName}`;

  // Upload to Supabase Storage when authenticated via Supabase Auth.
  const { data, error } = await supabase.storage.from("product-images").upload(objectPath, file, {
    cacheControl: "3600",
    upsert: false,
  });

  if (!error && data?.path) {
    const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(data.path);
    return urlData.publicUrl;
  }

  // If Storage upload is blocked (e.g. Email Auth disabled -> RPC session),
  // compress and store the image cleanly as a WebP data URI in catalog_products.
  const token = getStoredToken();
  if (token) {
    return fileToCompressedDataUrl(file);
  }

  throw new Error(error?.message ?? "Image upload failed.");
}

interface UntypedTableClient {
  from: (table: string) => {
    select: (cols: string) => {
      order: (
        col: string,
        opts: { ascending: boolean },
      ) => Promise<{
        data: unknown[] | null;
        error: { message: string } | null;
      }>;
    };
    upsert: (
      row: Record<string, unknown>,
      opts?: { onConflict?: string },
    ) => Promise<{ error: { message: string } | null }>;
    update: (row: Record<string, unknown>) => {
      eq: (col: string, val: unknown) => Promise<{ error: { message: string } | null }>;
    };
    delete: () => {
      eq: (col: string, val: unknown) => Promise<{ error: { message: string } | null }>;
    };
  };
}

function getUntypedClient(): UntypedTableClient {
  return supabase as unknown as UntypedTableClient;
}

function mapProductRecord(raw: unknown): AdminProductRecord {
  const r = raw as Record<string, unknown>;
  return {
    id: String(r["id"] ?? ""),
    slug: String(r["slug"] ?? ""),
    product_code: String(r["product_code"] ?? ""),
    name: String(r["name"] ?? ""),
    brand: String(r["brand"] ?? ""),
    category_slug: String(r["category_slug"] ?? ""),
    image_url: String(r["image_url"] ?? "/images/oswalply-materials.jpg"),
    key_spec: String(r["key_spec"] ?? ""),
    overview: String(r["overview"] ?? ""),
    specifications: Array.isArray(r["specifications"])
      ? (r["specifications"] as ProductSpec[])
      : [],
    filter_attributes:
      typeof r["filter_attributes"] === "object" && r["filter_attributes"] !== null
        ? (r["filter_attributes"] as Record<string, string>)
        : {},
    faqs: Array.isArray(r["faqs"]) ? (r["faqs"] as FaqItem[]) : [],
    sort_order: Number(r["sort_order"] ?? 1),
    is_published: r["is_published"] !== false,
  };
}

async function fetchRpcDashboard(): Promise<{
  products: AdminProductRecord[];
  categories: AdminCategoryRecord[];
  ranges: AdminRangeRecord[];
  pages: AdminSitePageRecord[];
  enquiries: AdminProjectEnquiryRecord[];
}> {
  const token = getStoredToken();
  if (!token) {
    throw new Error("Admin session not found.");
  }

  const { data, error } = await getRpcClient().rpc("oswalply_admin_dashboard_data", {
    p_token: token,
  });

  if (error || !data || typeof data !== "object") {
    throw new Error(error?.message ?? "Failed to load dashboard data.");
  }

  const payload = data as Record<string, unknown>;
  const rawProducts = Array.isArray(payload["products"]) ? payload["products"] : [];
  const rawCategories = Array.isArray(payload["categories"]) ? payload["categories"] : [];
  const rawRanges = Array.isArray(payload["ranges"]) ? payload["ranges"] : [];
  const rawPages = Array.isArray(payload["pages"]) ? payload["pages"] : [];
  const rawEnquiries = Array.isArray(payload["enquiries"]) ? payload["enquiries"] : [];

  return {
    products: rawProducts.map(mapProductRecord),
    categories: rawCategories.map((c) => {
      const row = c as Record<string, unknown>;
      return {
        slug: String(row["slug"] ?? ""),
        title: String(row["title"] ?? ""),
        tagline: String(row["tagline"] ?? ""),
        description: String(row["description"] ?? ""),
        range_text: String(row["range_text"] ?? ""),
        brand_names: Array.isArray(row["brand_names"]) ? (row["brand_names"] as string[]) : [],
        browse_items: Array.isArray(row["browse_items"]) ? (row["browse_items"] as string[]) : [],
        filters: Array.isArray(row["filters"]) ? (row["filters"] as string[]) : [],
        why_choose: String(row["why_choose"] ?? ""),
        faqs: Array.isArray(row["faqs"]) ? (row["faqs"] as FaqItem[]) : [],
        cta_label: String(row["cta_label"] ?? ""),
        sort_order: Number(row["sort_order"] ?? 1),
        is_published: row["is_published"] !== false,
      };
    }),
    ranges: rawRanges as AdminRangeRecord[],
    pages: rawPages.map((p) => {
      const row = p as Record<string, unknown>;
      return {
        slug: String(row["slug"] ?? ""),
        title: String(row["title"] ?? ""),
        description: String(row["description"] ?? ""),
        content:
          typeof row["content"] === "object" &&
          row["content"] !== null &&
          !Array.isArray(row["content"])
            ? (row["content"] as Record<string, unknown>)
            : {},
        is_published: row["is_published"] !== false,
        updated_at: String(row["updated_at"] ?? ""),
      };
    }),
    enquiries: rawEnquiries as AdminProjectEnquiryRecord[],
  };
}

export async function fetchAdminDashboardBundle(): Promise<{
  products: AdminProductRecord[];
  categories: AdminCategoryRecord[];
  ranges: AdminRangeRecord[];
  pages: AdminSitePageRecord[];
  enquiries: AdminProjectEnquiryRecord[];
}> {
  if (getStoredToken()) {
    return fetchRpcDashboard();
  }

  const [products, categories, ranges, pages, enquiries] = await Promise.all([
    fetchAdminProducts(),
    fetchAdminCategories(),
    fetchAdminRanges(),
    fetchAdminSitePages(),
    fetchAdminEnquiries(),
  ]);

  return { products, categories, ranges, pages, enquiries };
}

export async function fetchAdminProducts(): Promise<AdminProductRecord[]> {
  if (getStoredToken()) {
    return (await fetchRpcDashboard()).products;
  }

  const { data, error } = await getUntypedClient()
    .from("catalog_products")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map(mapProductRecord);
}

export async function upsertAdminProduct(
  product: Omit<AdminProductRecord, "id"> & { id?: string | undefined },
): Promise<void> {
  const payload: Record<string, unknown> = {
    slug: product.slug.trim(),
    product_code: product.product_code.trim(),
    name: product.name.trim(),
    brand: product.brand.trim(),
    category_slug: product.category_slug,
    image_url: product.image_url.trim() || "/images/oswalply-materials.jpg",
    key_spec: product.key_spec.trim(),
    overview: product.overview.trim(),
    specifications: product.specifications,
    filter_attributes: product.filter_attributes,
    faqs: product.faqs,
    sort_order: product.sort_order,
    is_published: product.is_published,
  };

  if (product.id) {
    payload["id"] = product.id;
  }

  const token = getStoredToken();
  if (token) {
    const { error } = await getRpcClient().rpc("oswalply_admin_upsert_product", {
      p_token: token,
      p_product: payload,
    });
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await getUntypedClient()
    .from("catalog_products")
    .upsert(payload, { onConflict: "slug" });

  if (error) {
    throw new Error(error.message);
  }
}

export async function deleteAdminProduct(id: string): Promise<void> {
  const token = getStoredToken();
  if (token) {
    const { error } = await getRpcClient().rpc("oswalply_admin_delete_product", {
      p_token: token,
      p_id: id,
    });
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await getUntypedClient().from("catalog_products").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function fetchAdminCategories(): Promise<AdminCategoryRecord[]> {
  if (getStoredToken()) {
    return (await fetchRpcDashboard()).categories;
  }

  const { data, error } = await supabase
    .from("catalog_categories")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => ({
    slug: row.slug,
    title: row.title,
    tagline: row.tagline,
    description: row.description,
    range_text: row.range_text,
    brand_names: row.brand_names,
    browse_items: row.browse_items,
    filters: row.filters,
    why_choose: row.why_choose,
    faqs: Array.isArray(row.faqs) ? (row.faqs as unknown as FaqItem[]) : [],
    cta_label: row.cta_label,
    sort_order: row.sort_order,
    is_published: row.is_published,
  }));
}

export async function upsertAdminCategory(cat: AdminCategoryRecord): Promise<void> {
  const token = getStoredToken();
  if (token) {
    const { error } = await getRpcClient().rpc("oswalply_admin_upsert_category", {
      p_token: token,
      p_category: cat,
    });
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await supabase.from("catalog_categories").upsert(
    {
      slug: cat.slug.trim(),
      title: cat.title.trim(),
      tagline: cat.tagline.trim(),
      description: cat.description.trim(),
      range_text: cat.range_text.trim(),
      brand_names: cat.brand_names,
      browse_items: cat.browse_items,
      filters: cat.filters,
      why_choose: cat.why_choose.trim(),
      faqs: cat.faqs as unknown as NonNullable<Json>,
      cta_label: cat.cta_label.trim(),
      sort_order: cat.sort_order,
      is_published: cat.is_published,
    },
    { onConflict: "slug" },
  );

  if (error) {
    throw new Error(error.message);
  }
}

export async function fetchAdminRanges(): Promise<AdminRangeRecord[]> {
  if (getStoredToken()) {
    return (await fetchRpcDashboard()).ranges;
  }

  const { data, error } = await supabase
    .from("catalog_ranges")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function upsertAdminRange(
  range: Omit<AdminRangeRecord, "id"> & { id?: string | undefined },
): Promise<void> {
  const payload = {
    ...(range.id ? { id: range.id } : {}),
    category_slug: range.category_slug,
    name: range.name.trim(),
    brand: range.brand?.trim() || null,
    range_details: range.range_details.trim(),
    sort_order: range.sort_order,
    is_published: range.is_published,
  };

  const token = getStoredToken();
  if (token) {
    const { error } = await getRpcClient().rpc("oswalply_admin_upsert_range", {
      p_token: token,
      p_range: payload,
    });
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await supabase.from("catalog_ranges").upsert(payload);
  if (error) {
    throw new Error(error.message);
  }
}

export async function deleteAdminRange(id: string): Promise<void> {
  const token = getStoredToken();
  if (token) {
    const { error } = await getRpcClient().rpc("oswalply_admin_delete_range", {
      p_token: token,
      p_id: id,
    });
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await supabase.from("catalog_ranges").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }
}

export async function fetchAdminSitePages(): Promise<AdminSitePageRecord[]> {
  if (getStoredToken()) {
    return (await fetchRpcDashboard()).pages;
  }

  const { data, error } = await supabase
    .from("site_pages")
    .select("*")
    .order("slug", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => ({
    slug: row.slug,
    title: row.title,
    description: row.description,
    content:
      typeof row.content === "object" && row.content !== null && !Array.isArray(row.content)
        ? (row.content as Record<string, unknown>)
        : {},
    is_published: row.is_published,
    updated_at: row.updated_at,
  }));
}

export async function updateAdminSitePage(
  page: Pick<AdminSitePageRecord, "slug" | "title" | "description" | "content" | "is_published">,
): Promise<void> {
  const token = getStoredToken();
  if (token) {
    const { error } = await getRpcClient().rpc("oswalply_admin_update_site_page", {
      p_token: token,
      p_slug: page.slug,
      p_title: page.title.trim(),
      p_description: page.description.trim(),
      p_content: page.content,
      p_is_published: page.is_published,
    });
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await supabase
    .from("site_pages")
    .update({
      title: page.title.trim(),
      description: page.description.trim(),
      content: page.content as NonNullable<Json>,
      is_published: page.is_published,
      updated_at: new Date().toISOString(),
    })
    .eq("slug", page.slug);

  if (error) {
    throw new Error(error.message);
  }
}

export async function fetchAdminEnquiries(): Promise<AdminProjectEnquiryRecord[]> {
  if (getStoredToken()) {
    return (await fetchRpcDashboard()).enquiries;
  }

  const { data, error } = await supabase
    .from("project_enquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as AdminProjectEnquiryRecord[];
}

export async function deleteAdminEnquiry(id: string): Promise<void> {
  const token = getStoredToken();
  if (token) {
    const { error } = await getRpcClient().rpc("oswalply_admin_delete_enquiry", {
      p_token: token,
      p_id: id,
    });
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await supabase.from("project_enquiries").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function getEnquiryAttachmentUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from("enquiry-attachments")
    .createSignedUrl(path, 300);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message ?? "Could not generate download link.");
  }

  return data.signedUrl;
}
