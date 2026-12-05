import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
  deleteAdminRange,
  upsertAdminRange,
  type AdminCategoryRecord,
  type AdminRangeRecord,
} from "@/lib/oswalply-admin-api";

interface AdminRangesTabProps {
  ranges: AdminRangeRecord[];
  categories: AdminCategoryRecord[];
  onRefresh: () => Promise<void>;
}

export function AdminRangesTab({ ranges, categories, onRefresh }: AdminRangesTabProps) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<AdminRangeRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditing({
      id: "",
      category_slug: categories[0]?.slug ?? "plywood-boards",
      name: "",
      brand: "",
      range_details: "",
      sort_order: ranges.length + 1,
      is_published: true,
    });
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editing || !editing.name.trim() || !editing.range_details.trim()) {
      toast.error("Range Name and Details are required.");
      return;
    }
    setSaving(true);
    try {
      await upsertAdminRange({
        id: editing.id || undefined,
        category_slug: editing.category_slug,
        name: editing.name,
        brand: editing.brand,
        range_details: editing.range_details,
        sort_order: editing.sort_order,
        is_published: editing.is_published,
      });
      await queryClient.invalidateQueries({ queryKey: ["catalog-ranges"] });
      await onRefresh();
      toast.success("Range saved.");
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save range.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (range: AdminRangeRecord) => {
    if (!window.confirm(`Delete range "${range.name}"?`)) return;
    try {
      await deleteAdminRange(range.id);
      await queryClient.invalidateQueries({ queryKey: ["catalog-ranges"] });
      await onRefresh();
      toast.success("Range deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete range.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Manage brand &amp; product ranges displayed on category pages.
        </p>
        <Button type="button" onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" />
          Add Range
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="divide-y divide-border">
          {ranges.map((range) => (
            <div
              key={range.id}
              className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-foreground">
                    {range.brand ? `${range.brand} — ${range.name}` : range.name}
                  </span>
                  <Badge variant="outline" className="font-mono text-[11px]">
                    {range.category_slug}
                  </Badge>
                  {!range.is_published && <Badge variant="destructive">Draft</Badge>}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{range.range_details}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditing({ ...range })}
                >
                  <Pencil className="mr-1.5 h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => handleDelete(range)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit Range" : "Add Range"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={editing.category_slug}
                  onValueChange={(val) => setEditing({ ...editing, category_slug: val })}
                >
                  <SelectTrigger>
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

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Range Name *</Label>
                  <Input
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Brand (optional)</Label>
                  <Input
                    value={editing.brand ?? ""}
                    onChange={(e) => setEditing({ ...editing, brand: e.target.value || null })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Details *</Label>
                <Textarea
                  required
                  rows={3}
                  value={editing.range_details}
                  onChange={(e) => setEditing({ ...editing, range_details: e.target.value })}
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <Switch
                    id="range-pub"
                    checked={editing.is_published}
                    onCheckedChange={(checked) => setEditing({ ...editing, is_published: checked })}
                  />
                  <Label htmlFor="range-pub">Published</Label>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save Range"}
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
