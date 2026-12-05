import { useQueryClient } from "@tanstack/react-query";
import { Plus, Save, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { upsertAdminCategory, type AdminCategoryRecord } from "@/lib/oswalply-admin-api";

interface AdminCategoriesTabProps {
  categories: AdminCategoryRecord[];
  onRefresh: () => Promise<void>;
}

function parseCommaList(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export function AdminCategoriesTab({ categories, onRefresh }: AdminCategoriesTabProps) {
  const queryClient = useQueryClient();
  const [selectedSlug, setSelectedSlug] = useState(categories[0]?.slug ?? "");
  const selected = categories.find((c) => c.slug === selectedSlug) ?? categories[0];

  const [draft, setDraft] = useState<AdminCategoryRecord | null>(
    selected ? { ...selected, faqs: selected.faqs.map((f) => ({ ...f })) } : null,
  );
  const [brandsText, setBrandsText] = useState(selected?.brand_names.join(", ") ?? "");
  const [browseText, setBrowseText] = useState(selected?.browse_items.join(", ") ?? "");
  const [filtersText, setFiltersText] = useState(selected?.filters.join(", ") ?? "");
  const [saving, setSaving] = useState(false);

  const selectCategory = (cat: AdminCategoryRecord) => {
    setSelectedSlug(cat.slug);
    setDraft({ ...cat, faqs: cat.faqs.map((f) => ({ ...f })) });
    setBrandsText(cat.brand_names.join(", "));
    setBrowseText(cat.browse_items.join(", "));
    setFiltersText(cat.filters.join(", "));
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!draft) return;

    setSaving(true);
    try {
      await upsertAdminCategory({
        ...draft,
        brand_names: parseCommaList(brandsText),
        browse_items: parseCommaList(browseText),
        filters: parseCommaList(filtersText),
        faqs: draft.faqs.filter((f) => f.question.trim() && f.answer.trim()),
      });
      await queryClient.invalidateQueries({ queryKey: ["catalog-categories"] });
      await queryClient.invalidateQueries({
        queryKey: ["catalog-category", draft.slug],
      });
      await onRefresh();
      toast.success(`Updated category "${draft.title}".`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save category.");
    } finally {
      setSaving(false);
    }
  };

  if (!draft) {
    return <p className="text-sm text-muted-foreground">No categories found.</p>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-2 lg:col-span-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Select Category
        </p>
        <div className="space-y-1.5">
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => selectCategory(cat)}
              className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                draft.slug === cat.slug
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-secondary"
              }`}
            >
              <span className="font-medium">{cat.title}</span>
              {!cat.is_published && <Badge variant="destructive">Draft</Badge>}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-xl border border-border bg-card p-6 lg:col-span-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div>
            <p className="font-mono text-xs text-muted-foreground">slug: {draft.slug}</p>
            <h2 className="text-lg font-semibold text-foreground">{draft.title}</h2>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              id="cat-published"
              checked={draft.is_published}
              onCheckedChange={(checked) => setDraft({ ...draft, is_published: checked })}
            />
            <Label htmlFor="cat-published">Published</Label>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cat-title">Title</Label>
            <Input
              id="cat-title"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cat-cta">CTA Button Label</Label>
            <Input
              id="cat-cta"
              value={draft.cta_label}
              onChange={(e) => setDraft({ ...draft, cta_label: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cat-tagline">Tagline</Label>
          <Input
            id="cat-tagline"
            value={draft.tagline}
            onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cat-desc">Short Description (Home &amp; Cards)</Label>
          <Textarea
            id="cat-desc"
            rows={2}
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cat-range">Range Overview Copy</Label>
          <Textarea
            id="cat-range"
            rows={3}
            value={draft.range_text}
            onChange={(e) => setDraft({ ...draft, range_text: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cat-why">Why Choose Oswalply Copy</Label>
          <Textarea
            id="cat-why"
            rows={3}
            value={draft.why_choose}
            onChange={(e) => setDraft({ ...draft, why_choose: e.target.value })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cat-brands">Brands (comma-separated)</Label>
            <Input
              id="cat-brands"
              value={brandsText}
              onChange={(e) => setBrandsText(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cat-filters">Filters (comma-separated)</Label>
            <Input
              id="cat-filters"
              value={filtersText}
              onChange={(e) => setFiltersText(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cat-browse">Browse Sub-Items (comma-separated, optional)</Label>
          <Input
            id="cat-browse"
            value={browseText}
            onChange={(e) => setBrowseText(e.target.value)}
          />
        </div>

        <div className="space-y-3 rounded-lg border border-border p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Frequently Asked Questions
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setDraft({
                  ...draft,
                  faqs: [...draft.faqs, { question: "", answer: "" }],
                })
              }
            >
              <Plus className="mr-1 h-3.5 w-3.5" />
              Add FAQ
            </Button>
          </div>
          <div className="space-y-3">
            {draft.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-md border border-border/70 bg-secondary/20 p-3"
              >
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Question"
                    value={faq.question}
                    onChange={(e) => {
                      const next = [...draft.faqs];
                      next[idx] = { ...faq, question: e.target.value };
                      setDraft({ ...draft, faqs: next });
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        faqs: draft.faqs.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <Textarea
                  rows={2}
                  placeholder="Answer"
                  value={faq.answer}
                  onChange={(e) => {
                    const next = [...draft.faqs];
                    next[idx] = { ...faq, answer: e.target.value };
                    setDraft({ ...draft, faqs: next });
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Saving..." : "Save Category"}
          </Button>
        </div>
      </form>
    </div>
  );
}
