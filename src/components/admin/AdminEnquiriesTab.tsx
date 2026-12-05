import { Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  deleteAdminEnquiry,
  getEnquiryAttachmentUrl,
  type AdminProjectEnquiryRecord,
} from "@/lib/oswalply-admin-api";

interface AdminEnquiriesTabProps {
  enquiries: AdminProjectEnquiryRecord[];
  onRefresh: () => Promise<void>;
}

export function AdminEnquiriesTab({ enquiries, onRefresh }: AdminEnquiriesTabProps) {
  const handleDownload = async (path: string) => {
    try {
      const url = await getEnquiryAttachmentUrl(path);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not open attachment.");
    }
  };

  const handleDelete = async (item: AdminProjectEnquiryRecord) => {
    if (!window.confirm(`Delete enquiry from ${item.name}?`)) return;
    try {
      await deleteAdminEnquiry(item.id);
      await onRefresh();
      toast.success("Enquiry deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete enquiry.");
    }
  };

  if (enquiries.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
        No project enquiries submitted yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {enquiries.map((item) => (
        <div key={item.id} className="rounded-xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-foreground">{item.name}</h3>
                {item.company && <Badge variant="secondary">{item.company}</Badge>}
                {item.product_code && (
                  <Badge variant="outline" className="font-mono text-xs">
                    {item.product_code}
                  </Badge>
                )}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {item.mobile_number}
                {item.email ? ` • ${item.email}` : ""} • {item.project_location}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {new Date(item.created_at).toLocaleString()}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => handleDelete(item)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <p className="mt-4 whitespace-pre-wrap rounded-md bg-secondary/40 p-3.5 text-sm text-foreground">
            {item.requirements}
          </p>

          {item.attachment_path && (
            <div className="mt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleDownload(item.attachment_path!)}
              >
                <Download className="mr-2 h-3.5 w-3.5" />
                Download Attached Material List / Drawing
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
