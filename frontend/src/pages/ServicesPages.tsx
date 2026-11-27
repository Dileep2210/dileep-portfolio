import { ArrowLeft, ArrowUpRight, CheckCircle2, Clock } from "lucide-react";
import { Link, useParams } from "react-router";
import CoverImage from "../components/CoverImage";
import Markdown from "../components/Markdown";
import PageHeader from "../components/PageHeader";
import Seo from "../components/Seo";
import Reveal from "../components/Reveal";
import { BrowserFrame } from "../components/Frames";
import { CardGridSkeleton, EmptyState, ErrorState, Skeleton } from "../components/States";
import { ApiError } from "../lib/api";
import { formatPrice } from "../lib/format";
import { iconFor } from "../lib/icons";
import { useService, useServices, useSite } from "../lib/queries";
import type { Service } from "../lib/types";
import NotFoundPage from "./NotFoundPage";

type Field = { key: string; title: string; text: string; visual: () => React.ReactNode };

/** Each field gets its own small illustration of what the work looks like. */
const FIELDS: Field[] = [
  {
    key: "web",
    title: "Websites & stores",
    text: "Sites and shops people actually use: fast pages, real checkout, found on Google.",
    visual: () => (
      <BrowserFrame title="your-business.com" className="w-full">
        <div className="space-y-2 p-4" aria-hidden>
          <div className="h-3 w-2/3 rounded bg-surface-3" />
          <div className="h-2 w-1/2 rounded bg-surface-2" />
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="h-10 rounded bg-surface-2" />
            <div className="h-10 rounded bg-surface-2" />
            <div className="h-10 rounded bg-accent/70" />
          </div>
        </div>
      </BrowserFrame>
    ),
  },
  {
    key: "apps",
    title: "Apps & backends",
    text: "Dashboards, APIs and the database underneath, built to be maintained.",
    visual: () => (
      <div className="w-full overflow-hidden rounded-[14px] border border-border bg-ink-deep p-4 font-mono text-[11.5px] leading-5" aria-hidden>
        <p className="text-muted">
          <span className="text-accent">GET</span> /api/v1/orders?status=paid
        </p>
        <p className="mt-2 text-positive">200 OK · 42ms</p>
        <p className="text-white/80">{'{ "items": 18, "total": "$2,940.00" }'}</p>
      </div>
    ),
  },
  {
    key: "ai",
    title: "AI & automation",
    text: "LLM features grounded in your data, and agents that finish the task.",
    visual: () => (
      <div className="w-full space-y-2 rounded-[14px] border border-border bg-ink-deep p-4 text-[12px]" aria-hidden>
        <p className="ml-auto w-fit max-w-[85%] rounded-lg bg-surface-2 px-3 py-1.5 text-white/90">What is our refund window?</p>
        <p className="w-fit max-w-[85%] rounded-lg border border-border px-3 py-1.5 text-white/80">
          7 days from delivery. <span className="font-mono text-[10.5px] text-accent">[returns.pdf p.2]</span>
        </p>
      </div>
    ),
  },
];

function fieldOf(service: Service): string {
  const s = service.slug;
  if (/(^|-)(ai|rag|llm|chatbot|workflow|automation)(-|$)/.test(s)) return "ai";
  if (/(website|e-commerce|ecommerce|seo|redesign|deployment)/.test(s)) return "web";
  return "apps";
}

function ServiceRow({ service, index }: { service: Service; index: number }) {
  const Icon = iconFor(service.icon);
  const price = formatPrice(service.starting_price, service.price_currency);
  return (
    <Reveal as="li" delay={(index % 4) * 40} className="border-b border-border">
      <Link to={`/services/${service.slug}`} aria-labelledby={`svc-${service.id}`} className="group grid gap-x-6 gap-y-2 py-6 sm:grid-cols-[1fr_auto]">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <Icon size={18} strokeWidth={1.5} className="text-mist" aria-hidden />
            <h3 id={`svc-${service.id}`} className="text-lg font-medium text-white transition-colors group-hover:text-accent">{service.title}</h3>
            {service.featured && <span className="font-mono text-[11px] text-accent">popular</span>}
          </div>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-mist">{service.summary}</p>
        </div>
        <span className="flex items-center gap-4 text-sm text-muted sm:justify-end">
          {price && <span className="tabular text-white">from {price}</span>}
          {service.delivery_estimate && (
            <span className="inline-flex items-center gap-1">
              <Clock size={13} strokeWidth={1.5} aria-hidden /> {service.delivery_estimate}
            </span>
          )}
          <ArrowUpRight size={18} strokeWidth={1.5} className="transition-[color,transform] duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
        </span>
      </Link>
    </Reveal>
  );
}

export function ServicesPage() {
  const { data, isLoading, error, refetch } = useServices();
  const groups = FIELDS.map((f) => ({ ...f, items: (data ?? []).filter((s) => fieldOf(s) === f.key) })).filter((g) => g.items.length);
  return (
    <>
      <Seo pageKey="services" title="Services" path="/services" />
      <PageHeader eyebrow="Services" title="What I can build for you" description="From a business website to a production AI feature — designed, built, tested and deployed by one developer." />
      <section className="wrap pb-28">
        {isLoading ? (
          <CardGridSkeleton />
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : !data?.length ? (
          <EmptyState title="No services listed yet" />
        ) : (
          <div className="space-y-24">
            {groups.map((g) => (
              <section key={g.key} aria-labelledby={`field-${g.key}`} className="grid gap-10 lg:grid-cols-[0.8fr_1.6fr] lg:gap-16">
                <Reveal className="lg:sticky lg:top-24 lg:self-start">
                  <p className="path-label">
                    <b>~/</b>
                    {g.key}
                  </p>
                  <h2 id={`field-${g.key}`} className="display mt-3 text-4xl text-white">
                    {g.title}
                  </h2>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-mist">{g.text}</p>
                  <div className="mt-6 max-w-sm">{g.visual()}</div>
                </Reveal>
                <ul className="border-t border-border">
                  {g.items.map((s, i) => (
                    <ServiceRow key={s.id} service={s} index={i} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
        <div className="mt-24 flex flex-col items-start justify-between gap-6 rounded-[16px] border border-border bg-surface p-8 sm:flex-row sm:items-center">
          <div>
            <p className="text-lg font-medium text-white">Not sure which one fits?</p>
            <p className="mt-1 text-sm text-mist">Describe the problem — I will suggest the simplest thing that solves it.</p>
          </div>
          <Link to="/contact" className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-accent px-5 text-sm font-medium text-ink transition-colors hover:bg-[#f39a55]">
            Request a quote <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}

export function ServiceDetailPage() {
  const { slug = "" } = useParams();
  const { data: s, isLoading, error, refetch } = useService(slug);
  const site = useSite().data;
  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-6 pt-36" role="status" aria-label="Loading">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="mt-6 h-40 w-full" />
      </div>
    );
  }
  if (error instanceof ApiError && error.status === 404) return <NotFoundPage what="service" />;
  if (error || !s) {
    return (
      <div className="mx-auto max-w-3xl px-6 pt-36">
        <ErrorState error={error} onRetry={refetch} />
      </div>
    );
  }
  const Icon = iconFor(s.icon);
  const price = formatPrice(s.starting_price, s.price_currency);
  const base = (site?.settings.site_url || window.location.origin).replace(/\/$/, "");
  return (
    <article className="mx-auto w-full max-w-5xl px-5 pb-28 pt-32 sm:px-8">
      <Seo
        title={s.seo_title || s.title}
        description={s.seo_description || s.summary}
        path={`/services/${s.slug}`}
        image={s.cover_url}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.title,
          description: s.summary,
          url: `${base}/services/${s.slug}`,
          provider: { "@type": "Person", name: site?.settings.developer_name },
          ...(price ? { offers: { "@type": "Offer", price: s.starting_price, priceCurrency: s.price_currency } } : {}),
        }}
      />
      <Link to="/services" className="inline-flex items-center gap-1.5 text-sm text-mist hover:text-white">
        <ArrowLeft size={14} aria-hidden /> All services
      </Link>
      <header className="mt-6 flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] border border-border bg-surface text-accent">
          <Icon size={26} aria-hidden />
        </div>
        <div>
          <h1 className="display text-5xl text-white">{s.title}</h1>
          <p className="mt-3 text-lg text-mist">{s.summary}</p>
        </div>
      </header>
      {s.cover_url && (
        <div className="mt-8 overflow-hidden rounded-[16px] border border-border">
          <CoverImage src={s.cover_url} title={s.title} eager className="aspect-[16/8] w-full object-cover" />
        </div>
      )}
      <div className="mt-10 grid gap-8 md:grid-cols-[1fr_280px]">
        <div>
          {s.features.length > 0 && (
            <section>
              <h2 className="text-xl font-medium text-white">What's included</h2>
              <ul className="mt-4 space-y-2.5">
                {s.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-white/90">
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-positive" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <Markdown className="mt-8">{s.content}</Markdown>
        </div>
        <aside className="h-fit rounded-[16px] border border-border bg-surface p-6 md:sticky md:top-24">
          {price ? (
            <p className="text-sm text-mist">
              Starting from <span className="tabular block text-3xl font-medium text-white">{price}</span>
              {s.price_note && <span className="text-xs">{s.price_note}</span>}
            </p>
          ) : (
            <p className="text-sm text-mist">Pricing depends on scope — you get a fixed quote before work starts.</p>
          )}
          {s.delivery_estimate && (
            <p className="mt-4 flex items-center gap-2 text-sm text-white/90">
              <Clock size={14} aria-hidden /> {s.delivery_estimate}
            </p>
          )}
          {s.tech_stack.length > 0 && (
            <div className="mt-4">
              <p className="text-xs text-muted">Typical stack</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {s.tech_stack.map((t) => (
                  <span key={t} className="rounded-md border border-border px-2 py-0.5 font-mono text-xs text-white/90">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
          <Link
            to={`/contact?service=${encodeURIComponent(s.slug)}`}
            className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-accent px-5 text-sm font-medium text-ink transition-colors hover:bg-[#f39a55]"
          >
            Request a quote <ArrowUpRight size={15} aria-hidden />
          </Link>
        </aside>
      </div>
    </article>
  );
}
