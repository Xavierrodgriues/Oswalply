import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | Oswalply" },
      {
        name: "description",
        content: "Privacy Policy notice for Oswalply enquiry submissions.",
      },
    ],
  }),
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orange">
        Privacy Policy
      </p>
      <h1 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
        Privacy Policy
      </h1>

      <div data-aos="fade-up" className="mt-6 rounded-xl border border-border bg-card p-6 sm:p-8">
        <p className="text-base leading-relaxed text-foreground">
          Add the client-approved Privacy Policy before collecting enquiry details.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Project enquiry submissions collect your name, mobile number, optional email and company,
          project location, material requirements, and any uploaded material list or drawing solely
          to prepare a response to your quote request.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link to="/project-enquiries">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Project Enquiries
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/contact">Contact Oswalply</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
