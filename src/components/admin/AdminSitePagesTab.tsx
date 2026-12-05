import { useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { updateAdminSitePage, type AdminSitePageRecord } from "@/lib/oswalply-admin-api";

interface AdminSitePagesTabProps {
  pages: AdminSitePageRecord[];
  onRefresh: () => Promise<void>;
}

export function AdminSitePagesTab({ pages, onRefresh }: AdminSitePagesTabProps) {
  const queryClient = useQueryClient();
  const [selectedSlug, setSelectedSlug] = useState(pages[0]?.slug ?? "home");
  const initialPage = pages.find((p) => p.slug === selectedSlug) ?? pages[0] ?? null;

  const [title, setTitle] = useState(initialPage?.title ?? "");
  const [description, setDescription] = useState(initialPage?.description ?? "");
  const [isPublished, setIsPublished] = useState(initialPage?.is_published ?? true);
  const [contentJson, setContentJson] = useState(
    initialPage ? JSON.stringify(initialPage.content, null, 2) : "{}",
  );
  const [saving, setSaving] = useState(false);

  const selectPage = (page: AdminSitePageRecord) => {
    setSelectedSlug(page.slug);
    setTitle(page.title);
    setDescription(page.description);
    setIsPublished(page.is_published);
    setContentJson(JSON.stringify(page.content, null, 2));
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!initialPage) return;

    let parsedContent: Record<string, unknown>;
    try {
      const parsed = JSON.parse(contentJson) as unknown;
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        throw new Error("Content must be a JSON object.");
      }
      parsedContent = parsed as Record<string, unknown>;
    } catch (err) {
      toast.error(err instanceof Error ? `Invalid JSON: ${err.message}` : "Invalid JSON content.");
      return;
    }

    setSaving(true);
    try {
      await updateAdminSitePage({
        slug: selectedSlug,
        title,
        description,
        content: parsedContent,
        is_published: isPublished,
      });
      await queryClient.invalidateQueries({
        queryKey: ["site-page", selectedSlug],
      });
      await onRefresh();
      toast.success(`Saved "${selectedSlug}" page content.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save page.");
    } finally {
      setSaving(false);
    }
  };

  if (!initialPage) {
    return <p className="text-sm text-muted-foreground">No site pages found.</p>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-1.5 lg:col-span-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Select Page
        </p>
        {pages.map((page) => (
          <button
            key={page.slug}
            type="button"
            onClick={() => selectPage(page)}
            className={`block w-full rounded-lg border px-4 py-2.5 text-left font-mono text-xs font-medium transition-colors ${
              selectedSlug === page.slug
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:bg-secondary"
            }`}
          >
            {page.slug}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-xl border border-border bg-card p-6 lg:col-span-9"
      >
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h2 className="font-mono text-base font-semibold text-foreground">
            site_pages / {selectedSlug}
          </h2>
          <div className="flex items-center gap-2">
            <Switch id="page-published" checked={isPublished} onCheckedChange={setIsPublished} />
            <Label htmlFor="page-published">Published</Label>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="page-title">SEO Page Title</Label>
          <Input id="page-title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="page-desc">SEO Meta Description</Label>
          <Textarea
            id="page-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="page-json">Page Copy &amp; Fields (JSON)</Label>
          <Textarea
            id="page-json"
            rows={14}
            value={contentJson}
            onChange={(e) => setContentJson(e.target.value)}
            className="font-mono text-xs leading-relaxed"
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Saving..." : "Save Page"}
          </Button>
        </div>
      </form>
    </div>
  );
}
