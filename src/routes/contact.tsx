import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { contactPageQueryOptions } from "@/lib/oswalply-api";
import { FALLBACK_CONTACT_CONTENT } from "@/lib/oswalply-data";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact | Oswalply" },
      {
        name: "description",
        content:
          "Let’s talk about what you need. Contact Oswalply about a board, finish, fitting or project requirement.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { data: page } = useQuery(contactPageQueryOptions());
  const content = page?.content ?? FALLBACK_CONTACT_CONTENT;

  const cleanPhone = content.phone.replace(/[^+\d]/g, "");
  const cleanWhatsapp = content.whatsapp.replace(/[^\d]/g, "");

  return (
    <div>
      <section className="bg-obsidian py-12 text-obsidian-foreground sm:py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div data-aos="fade-up" className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orange">
              Contact
            </p>
            <h1 className="mt-2 font-serif text-3xl tracking-tight text-white sm:text-4xl lg:text-5xl">
              {content.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/75">{content.description}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div
          data-aos="zoom-in-up"
          className="rounded-xl border border-border bg-white p-6 shadow-sm sm:p-8"
        >
          {content.demo_details && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <Badge className="border-0 bg-accent text-accent-foreground">
                Sample Showroom Details
              </Badge>
              <span className="text-xs text-muted-foreground">
                Replace with confirmed Oswalply address, phone, WhatsApp, email and hours in
                Supabase `site_pages`.
              </span>
            </div>
          )}

          <dl className="grid gap-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-orange" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Showroom Address
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-foreground">{content.address}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-orange" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Opening Hours
                </dt>
                <dd className="mt-1 text-sm text-foreground">{content.hours}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-orange" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Phone &amp; WhatsApp
                </dt>
                <dd className="mt-1 space-y-1 text-sm text-foreground">
                  <p>Phone: {content.phone}</p>
                  <p>WhatsApp: {content.whatsapp}</p>
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-orange" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Email
                </dt>
                <dd className="mt-1 text-sm text-foreground">
                  <a
                    href={`mailto:${content.email}`}
                    className="underline underline-offset-4 hover:text-orange"
                  >
                    {content.email}
                  </a>
                </dd>
              </div>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-border pt-6">
            <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
              <a href={`tel:${cleanPhone}`}>
                <Phone className="mr-2 h-4 w-4 text-orange" />
                Call Oswalply
              </a>
            </Button>

            <Button asChild className="bg-orange text-white hover:bg-orange/90">
              <a href={`https://wa.me/${cleanWhatsapp}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="mr-2 h-4 w-4" />
                WhatsApp Oswalply
              </a>
            </Button>

            <Button asChild variant="outline">
              <a href={content.map_url} target="_blank" rel="noopener noreferrer">
                Get Directions
                <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>

            <Button asChild variant="ghost">
              <Link to="/project-enquiries">Send Material List</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
