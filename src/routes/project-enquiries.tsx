import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, FileUp, Info, Send, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  categoriesQueryOptions,
  enquiryPageQueryOptions,
  submitProjectEnquiry,
} from "@/lib/oswalply-api";
import { FALLBACK_CATEGORIES, FALLBACK_ENQUIRY_CONTENT } from "@/lib/oswalply-data";

export interface ProjectEnquirySearch {
  product?: string | undefined;
  name?: string | undefined;
  brand?: string | undefined;
  category?: string | undefined;
}

export const Route = createFileRoute("/project-enquiries")({
  validateSearch: (search: Record<string, unknown>): ProjectEnquirySearch => ({
    product: typeof search["product"] === "string" ? search["product"] : undefined,
    name: typeof search["name"] === "string" ? search["name"] : undefined,
    brand: typeof search["brand"] === "string" ? search["brand"] : undefined,
    category: typeof search["category"] === "string" ? search["category"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Project Enquiries | Oswalply" },
      {
        name: "description",
        content:
          "Share your project requirements, preferred brands, product codes, sizes and quantities with Oswalply.",
      },
    ],
  }),
  component: ProjectEnquiriesPage,
});

function ProjectEnquiriesPage() {
  const search = Route.useSearch();
  const { data: page } = useQuery(enquiryPageQueryOptions());
  const { data: categories = FALLBACK_CATEGORIES } = useQuery(categoriesQueryOptions());

  const content = page?.content ?? FALLBACK_ENQUIRY_CONTENT;

  const matchedCategory = categories.find((c) => c.slug === search.category);

  const initialRequirements = (() => {
    const parts: string[] = [];
    if (search.name) parts.push(`Product: ${search.name}`);
    if (search.brand) parts.push(`Brand: ${search.brand}`);
    if (matchedCategory && !search.name) {
      parts.push(`Category: ${matchedCategory.title}`);
    }
    if (search.product) {
      parts.push(`Product Code: ${search.product}`);
    }
    if (parts.length > 0) {
      return `${parts.join("\n")}\nSize / Finish / Quantity: `;
    }
    return "";
  })();

  const [name, setName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [projectLocation, setProjectLocation] = useState("");
  const [requirements, setRequirements] = useState(initialRequirements);
  const [productCode, setProductCode] = useState(search.product ?? "");
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError(null);

    if (!name.trim() || !mobileNumber.trim() || !projectLocation.trim() || !requirements.trim()) {
      setValidationError(
        "Please complete Name, Mobile Number, Project Location, and Requirements.",
      );
      return;
    }

    if (!privacyAccepted) {
      setValidationError(
        "Please acknowledge the Privacy Policy notice before submitting your enquiry.",
      );
      return;
    }

    setStatus("submitting");
    try {
      await submitProjectEnquiry({
        name,
        mobileNumber,
        email,
        company,
        projectLocation,
        requirements,
        productCode,
        privacyAccepted,
        attachmentFile,
      });
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  const resetForm = () => {
    setName("");
    setMobileNumber("");
    setEmail("");
    setCompany("");
    setProjectLocation("");
    setRequirements("");
    setProductCode("");
    setAttachmentFile(null);
    setPrivacyAccepted(false);
    setValidationError(null);
    setStatus("idle");
  };

  return (
    <div>
      <section className="bg-obsidian py-12 text-obsidian-foreground sm:py-14">
        <div data-aos="fade-up" className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orange">
            Project Enquiries
          </p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight text-white sm:text-4xl lg:text-5xl">
            {content.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75">
            {content.description}
          </p>
        </div>
      </section>

      <div data-aos="fade-up" className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        {status === "success" ? (
          <div className="rounded-xl border border-orange/40 bg-accent p-8">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-orange" />
              <div>
                <h2 className="text-lg font-semibold text-foreground">{content.success_message}</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  We have logged your material list and project details.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button type="button" onClick={resetForm}>
                    Submit Another Enquiry
                  </Button>
                  <Button asChild variant="outline">
                    <Link to="/products">Browse Products</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 space-y-6 rounded-xl border border-border bg-card p-6 sm:p-8"
          >
            {productCode && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-secondary/50 px-4 py-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Included Product Code:</span>
                  <Badge variant="secondary" className="font-mono">
                    {productCode}
                  </Badge>
                </div>
                <button
                  type="button"
                  onClick={() => setProductCode("")}
                  className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            )}

            {status === "error" && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-medium">{content.error_message}</p>
                  <Link
                    to="/contact"
                    className="mt-1 inline-block text-xs font-medium underline underline-offset-4"
                  >
                    Go to Contact page
                  </Link>
                </div>
              </div>
            )}

            {validationError && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <p>{validationError}</p>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="enquiry-name">
                  {content.fields.name} <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="enquiry-name"
                  name="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="enquiry-mobile">
                  {content.fields.mobile} <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="enquiry-mobile"
                  name="mobile"
                  type="tel"
                  required
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="+91 00000 00000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="enquiry-email">{content.fields.email}</Label>
                <Input
                  id="enquiry-email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="enquiry-company">{content.fields.company}</Label>
                <Input
                  id="enquiry-company"
                  name="company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Studio, contractor, or firm name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="enquiry-location">
                {content.fields.location} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="enquiry-location"
                name="location"
                required
                value={projectLocation}
                onChange={(e) => setProjectLocation(e.target.value)}
                placeholder="City, area, or site location"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="enquiry-requirements">
                {content.fields.requirements} <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="enquiry-requirements"
                name="requirements"
                required
                rows={5}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="List preferred brands, product codes, sheet sizes, thicknesses, finishes, or quantities."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="enquiry-attachment">{content.fields.attachment}</Label>
              <div className="flex flex-col gap-2 rounded-lg border border-dashed border-border bg-secondary/30 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <FileUp className="h-5 w-5 shrink-0 text-foreground" />
                  <span>
                    {attachmentFile
                      ? attachmentFile.name
                      : "PDF, JPG, PNG, WEBP, CSV, or XLSX (up to 10 MB)"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    id="enquiry-attachment"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp,.csv,.xls,.xlsx"
                    onChange={(e) => setAttachmentFile(e.target.files?.[0] ?? null)}
                    className="max-w-xs cursor-pointer text-xs"
                  />
                  {attachmentFile && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setAttachmentFile(null)}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Privacy Policy Notice Gate */}
            <div className="rounded-lg border border-border bg-secondary/40 p-4">
              <div className="flex items-start gap-2.5 text-xs text-muted-foreground">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                <p>
                  {content.privacy_notice}{" "}
                  <Link
                    to="/privacy-policy"
                    className="font-medium text-foreground underline underline-offset-4"
                  >
                    View Privacy Policy notice
                  </Link>
                </p>
              </div>
              <div className="mt-3 flex items-center gap-2.5">
                <Checkbox
                  id="privacy-consent"
                  checked={privacyAccepted}
                  onCheckedChange={(checked) => setPrivacyAccepted(checked === true)}
                />
                <Label
                  htmlFor="privacy-consent"
                  className="cursor-pointer text-xs font-normal text-foreground"
                >
                  I agree to share these enquiry details with Oswalply for quoting purposes.
                </Label>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                size="lg"
                disabled={status === "submitting"}
                className="w-full sm:w-auto"
              >
                <Send className="mr-2 h-4 w-4" />
                {status === "submitting" ? "Sending..." : content.submit_button}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
