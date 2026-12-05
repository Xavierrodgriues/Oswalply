import { useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Pencil, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  deleteAdminProduct,
  upsertAdminProduct,
  uploadProductImage,
  type AdminCategoryRecord,
  type AdminProductRecord,
} from "@/lib/oswalply-admin-api";
import { PRODUCT_IMAGE_URL, type FaqItem, type ProductSpec } from "@/lib/oswalply-data";

interface AdminProductsTabProps {
  products: AdminProductRecord[];
  categories: AdminCategoryRecord[];
  onRefresh: () => Promise<void>;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createEmptyProduct(defaultCategorySlug: string): AdminProductRecord {
  return {
    id: "",
    slug: "",
    product_code: "",
    name: "",
    brand: "",
    category_slug: defaultCategorySlug,
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "",
    overview: "",
    specifications: [],
    filter_attributes: {},
    faqs: [],
    sort_order: 1,
    is_published: true,
  };
}

export function AdminProductsTab({ products, categories, onRefresh }: AdminProductsTabProps) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editing, setEditing] = useState<AdminProductRecord | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const categoryMap = useMemo(() => {
    const map: Record<string, AdminCategoryRecord> = {};
    for (const c of categories) map[c.slug] = c;
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.category_slug !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return [p.name, p.brand, p.product_code, p.key_spec].join(" ").toLowerCase().includes(q);
    });
  }, [products, categoryFilter, search]);

  const openCreate = () => {
    const fallbackSlug = categories[0]?.slug ?? "plywood-boards";
    setEditing({
      ...createEmptyProduct(fallbackSlug),
      sort_order: products.length + 1,
    });
    setIsNew(true);
  };

  const openEdit = (product: AdminProductRecord) => {
    setEditing({
      ...product,
      specifications: product.specifications.map((s) => ({ ...s })),
      filter_attributes: { ...product.filter_attributes },
      faqs: product.faqs.map((f) => ({ ...f })),
    });
    setIsNew(false);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploadingImage(true);
    try {
      const publicUrl = await uploadProductImage(file);
      setEditing({ ...editing, image_url: publicUrl });
      toast.success("Product image uploaded to Supabase Storage.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editing) return;

    const finalSlug = editing.slug.trim() || slugify(editing.name);
    if (
      !editing.name.trim() ||
      !editing.product_code.trim() ||
      !editing.brand.trim() ||
      !finalSlug
    ) {
      toast.error("Name, Product Code, Brand, and Slug are required.");
      return;
    }

    setSaving(true);
    try {
      const nextFilterAttributes = {
        ...editing.filter_attributes,
        Brand: editing.brand.trim(),
      };

      await upsertAdminProduct({
        id: editing.id || undefined,
        slug: finalSlug,
        product_code: editing.product_code,
        name: editing.name,
        brand: editing.brand,
        category_slug: editing.category_slug,
        image_url: editing.image_url,
        key_spec: editing.key_spec,
        overview: editing.overview,
        specifications: editing.specifications.filter((s) => s.label.trim() && s.value.trim()),
        filter_attributes: nextFilterAttributes,
        faqs: editing.faqs.filter((f) => f.question.trim() && f.answer.trim()),
        sort_order: editing.sort_order,
        is_published: editing.is_published,
      });
      await queryClient.invalidateQueries({ queryKey: ["catalog-products"] });
      await queryClient.invalidateQueries({ queryKey: ["catalog-product"] });
      await onRefresh();
      toast.success(isNew ? "Product created." : "Product updated.");
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product: AdminProductRecord) => {
    if (!window.confirm(`Delete "${product.name}" (${product.product_code})?`)) {
      return;
    }
    try {
      await deleteAdminProduct(product.id);
      await queryClient.invalidateQueries({ queryKey: ["catalog-products"] });
      await onRefresh();
      toast.success("Product deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete product.");
    }
  };

  const activeEditingCategory = editing ? categoryMap[editing.category_slug] : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products, brands, or codes..."
              className="pl-9"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-56">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.slug} value={c.slug}>
                  {c.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button type="button" onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="flex flex-col overflow-hidden rounded-lg border border-border bg-card"
          >
            <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-muted">
              <img
                src={product.image_url}
                alt={product.name}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
                <Badge variant="secondary">{product.brand}</Badge>
                {!product.is_published && <Badge variant="destructive">Draft</Badge>}
              </div>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <p className="font-mono text-xs text-muted-foreground">{product.product_code}</p>
              <h3 className="mt-1 text-sm font-semibold text-foreground">{product.name}</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {categoryMap[product.category_slug]?.title ?? product.category_slug}
              </p>
              <p className="mt-2 flex-1 text-xs text-muted-foreground">{product.key_spec}</p>
              <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => openEdit(product)}
                >
                  <Pencil className="mr-1.5 h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => handleDelete(product)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isNew ? "Add New Product" : `Edit Product: ${editing?.name}`}
            </DialogTitle>
            <DialogDescription>
              Changes save directly to Supabase <code className="font-mono">catalog_products</code>{" "}
              and <code className="font-mono">product-images</code> storage.
            </DialogDescription>
          </DialogHeader>

          {editing && (
            <form onSubmit={handleSave} className="space-y-6 pt-2">
              {/* Image Upload & Preview */}
              <div className="rounded-lg border border-border bg-secondary/30 p-4">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Product Image
                </Label>
                <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative aspect-[16/10] w-44 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                    <img
                      src={editing.image_url || PRODUCT_IMAGE_URL}
                      alt="Product preview"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Label
                        htmlFor="product-image-upload"
                        className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        {uploadingImage ? "Uploading..." : "Upload New Image"}
                      </Label>
                      <input
                        id="product-image-upload"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        disabled={uploadingImage}
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            image_url: PRODUCT_IMAGE_URL,
                          })
                        }
                      >
                        <ImagePlus className="mr-1.5 h-3.5 w-3.5" />
                        Use Default Image
                      </Button>
                    </div>
                    <Input
                      value={editing.image_url}
                      onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                      placeholder="https://... or /images/oswalply-materials.jpg"
                      className="font-mono text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="prod-name">Product Name *</Label>
                  <Input
                    id="prod-name"
                    required
                    value={editing.name}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setEditing({
                        ...editing,
                        name: nextName,
                        slug: isNew ? slugify(nextName) : editing.slug,
                      });
                    }}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prod-code">Product / Model Code *</Label>
                  <Input
                    id="prod-code"
                    required
                    value={editing.product_code}
                    onChange={(e) => setEditing({ ...editing, product_code: e.target.value })}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prod-brand">Brand *</Label>
                  <Input
                    id="prod-brand"
                    required
                    value={editing.brand}
                    onChange={(e) => setEditing({ ...editing, brand: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prod-category">Category *</Label>
                  <Select
                    value={editing.category_slug}
                    onValueChange={(val) => setEditing({ ...editing, category_slug: val })}
                  >
                    <SelectTrigger id="prod-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.slug} value={c.slug}>
                          {c.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prod-slug">URL Slug *</Label>
                  <Input
                    id="prod-slug"
                    required
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                    className="font-mono text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prod-sort">Sort Order</Label>
                  <Input
                    id="prod-sort"
                    type="number"
                    value={editing.sort_order}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        sort_order: Number(e.target.value) || 1,
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-key-spec">Key Specification *</Label>
                <Input
                  id="prod-key-spec"
                  required
                  value={editing.key_spec}
                  onChange={(e) => setEditing({ ...editing, key_spec: e.target.value })}
                  placeholder="e.g. BWR Grade • 19 mm • 8 x 4 ft"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-overview">Overview *</Label>
                <Textarea
                  id="prod-overview"
                  required
                  rows={3}
                  value={editing.overview}
                  onChange={(e) => setEditing({ ...editing, overview: e.target.value })}
                />
              </div>

              {/* Category Filter Attributes */}
              {activeEditingCategory &&
                activeEditingCategory.filters.filter((f) => f !== "Brand").length > 0 && (
                  <div className="space-y-3 rounded-lg border border-border p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Category Filter Attributes ({activeEditingCategory.title})
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {activeEditingCategory.filters
                        .filter((f) => f !== "Brand")
                        .map((filterKey) => (
                          <div key={filterKey} className="space-y-1">
                            <Label className="text-xs">{filterKey}</Label>
                            <Input
                              value={editing.filter_attributes[filterKey] ?? ""}
                              onChange={(e) =>
                                setEditing({
                                  ...editing,
                                  filter_attributes: {
                                    ...editing.filter_attributes,
                                    [filterKey]: e.target.value,
                                  },
                                })
                              }
                            />
                          </div>
                        ))}
                    </div>
                  </div>
                )}

              {/* Specifications Editor */}
              <div className="space-y-3 rounded-lg border border-border p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Specifications
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        specifications: [...editing.specifications, { label: "", value: "" }],
                      })
                    }
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    Add Spec
                  </Button>
                </div>
                <div className="space-y-2">
                  {editing.specifications.map((spec: ProductSpec, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        placeholder="Label"
                        value={spec.label}
                        onChange={(e) => {
                          const next = [...editing.specifications];
                          next[idx] = { ...spec, label: e.target.value };
                          setEditing({ ...editing, specifications: next });
                        }}
                      />
                      <Input
                        placeholder="Value"
                        value={spec.value}
                        onChange={(e) => {
                          const next = [...editing.specifications];
                          next[idx] = { ...spec, value: e.target.value };
                          setEditing({ ...editing, specifications: next });
                        }}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          const next = editing.specifications.filter((_, i) => i !== idx);
                          setEditing({ ...editing, specifications: next });
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Product FAQs Editor */}
              <div className="space-y-3 rounded-lg border border-border p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Model-Specific FAQs (Optional)
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        faqs: [...editing.faqs, { question: "", answer: "" }],
                      })
                    }
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    Add FAQ
                  </Button>
                </div>
                <div className="space-y-3">
                  {editing.faqs.map((faq: FaqItem, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-md border border-border/70 bg-secondary/20 p-3"
                    >
                      <div className="flex items-center gap-2">
                        <Input
                          placeholder="Question"
                          value={faq.question}
                          onChange={(e) => {
                            const next = [...editing.faqs];
                            next[idx] = { ...faq, question: e.target.value };
                            setEditing({ ...editing, faqs: next });
                          }}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            const next = editing.faqs.filter((_, i) => i !== idx);
                            setEditing({ ...editing, faqs: next });
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      <Textarea
                        placeholder="Answer"
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => {
                          const next = [...editing.faqs];
                          next[idx] = { ...faq, answer: e.target.value };
                          setEditing({ ...editing, faqs: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4">
                <div className="flex items-center gap-2.5">
                  <Switch
                    id="prod-published"
                    checked={editing.is_published}
                    onCheckedChange={(checked) => setEditing({ ...editing, is_published: checked })}
                  />
                  <Label htmlFor="prod-published">Published in catalogue</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={saving || uploadingImage}>
                    {saving ? "Saving..." : "Save Product"}
                  </Button>
                </div>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
