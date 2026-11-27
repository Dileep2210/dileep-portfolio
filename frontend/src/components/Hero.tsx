import { useEffect, useState } from "react";
import { ArrowRight, Download } from "lucide-react";
import { Link } from "react-router";
import CoverImage from "./CoverImage";
import { iconFor } from "../lib/icons";
import { useProjects } from "../lib/queries";
import { prefersReducedMotion, useInView } from "../lib/useInView";
import type { HomepageSection, Site } from "../lib/types";

type Cta = { label?: string; href?: string };

function SmartLink({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  return href.startsWith("/") ? (
    <Link to={href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

// The code that actually handles this site's contact form (simplified for display).
const CODE = `@router.post("/api/v1/public/contact", status_code=201)
def contact(payload: ContactIn, db: Session = Depends(get_db)):
    lead = create_lead(db, payload)     # stored first
    notify_owner(lead)                  # then emailed
    return {"ok": True}`;

type Tab = "code" | "terminal" | "preview";

function highlight(line: string) {
  // Tiny, safe highlighter: returns spans, never HTML strings.
  const parts = line.split(/(#.*$|"[^"]*"|\b(?:def|return|True)\b|@\w+(?:\.\w+)?)/g);
  return parts.map((p, i) => {
    if (!p) return null;
    if (p.startsWith("#")) return <span key={i} className="text-muted">{p}</span>;
    if (p.startsWith('"')) return <span key={i} className="text-[#c7b48a]">{p}</span>;
    if (p.startsWith("@")) return <span key={i} className="text-accent">{p}</span>;
    if (/^(def|return|True)$/.test(p)) return <span key={i} className="text-[#d39a6a]">{p}</span>;
    return <span key={i}>{p}</span>;
  });
}

/**
 * The workbench: write the endpoint, ship it, see the live site. Plays once when visible.
 * Uses the first featured project with a live URL as the "result" — real client work.
 */
function Workbench() {
  const { ref, inView } = useInView<HTMLDivElement>({ rootMargin: "0px" });
  const { data } = useProjects({ featured: true, page_size: 6 });
  const live = data?.items.find((p) => p.live_url && p.cover_url) ?? data?.items[0];
  const host = live?.live_url ? new URL(live.live_url).host.replace(/^www\./, "") : "your-site.com";
  const [tab, setTab] = useState<Tab>("code");
  const [typed, setTyped] = useState(0);
  const [termLines, setTermLines] = useState(0);
  const [auto, setAuto] = useState(true);
  const terminal = ["$ pytest -q", "194 passed", "$ git push origin main", `✓ deployed · ${host}`];

  useEffect(() => {
    if (!inView) return;
    if (prefersReducedMotion()) {
      setTyped(CODE.length);
      setTermLines(terminal.length);
      setTab("preview");
      setAuto(false);
      return;
    }
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, fn: () => void) => timers.push(setTimeout(() => !cancelled && fn(), ms));
    let t = 300;
    for (let i = 1; i <= CODE.length; i += 3) {
      const n = Math.min(i + 2, CODE.length);
      at(t, () => setTyped(n));
      t += 14;
    }
    at(t + 500, () => setTab("terminal"));
    terminal.forEach((_, i) => at(t + 800 + i * 450, () => setTermLines(i + 1)));
    at(t + 800 + terminal.length * 450 + 500, () => {
      setTab("preview");
      setAuto(false);
    });
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  const shownCode = CODE.slice(0, typed);
  const tabs: { id: Tab; label: string }[] = [
    { id: "code", label: "contact.py" },
    { id: "terminal", label: "terminal" },
    { id: "preview", label: host },
  ];

  return (
    <div ref={ref} className="overflow-hidden rounded-[16px] border border-border bg-ink-deep shadow-[0_32px_64px_-32px_rgb(0_0_0/0.7)]">
      <div role="tablist" aria-label="Workbench" className="flex h-10 items-stretch border-b border-border">
        <span className="flex items-center gap-1.5 px-3" aria-hidden>
          <i className="h-2.5 w-2.5 rounded-full bg-surface-3" />
          <i className="h-2.5 w-2.5 rounded-full bg-surface-3" />
          <i className="h-2.5 w-2.5 rounded-full bg-surface-3" />
        </span>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => {
              setAuto(false);
              setTab(t.id);
              setTyped(CODE.length);
              setTermLines(terminal.length);
            }}
            className={`min-w-0 border-l border-border px-3 font-mono text-[11.5px] transition-colors duration-150 ${tab === t.id ? "bg-surface text-white" : "text-muted hover:text-white"}`}
          >
            <span className="block max-w-[11rem] truncate">{t.label}</span>
          </button>
        ))}
      </div>
      <div className="relative aspect-[16/11]" role="tabpanel">
        {tab === "code" && (
          <pre className="h-full overflow-hidden p-5 font-mono text-[12px] leading-6 text-white/90 sm:text-[13px]" aria-label="FastAPI contact endpoint">
            <code>
              {shownCode.split("\n").map((line, i) => (
                <div key={i} className="flex">
                  <span className="mr-4 w-4 shrink-0 select-none text-right text-muted/60">{i + 1}</span>
                  <span className="whitespace-pre">{highlight(line)}</span>
                </div>
              ))}
              {auto && <span className="caret ml-8" />}
            </code>
          </pre>
        )}
        {tab === "terminal" && (
          <div className="h-full space-y-1 p-5 font-mono text-[12.5px] leading-6" aria-live="polite">
            {terminal.slice(0, termLines).map((l) => (
              <p key={l} className={l.startsWith("$") ? "text-white/90" : l.startsWith("✓") ? "text-positive" : "text-muted"}>
                {l}
              </p>
            ))}
            {termLines < terminal.length && <span className="caret" />}
          </div>
        )}
        {tab === "preview" && (
          <div className="h-full">
            {live ? (
              <Link to={`/projects/${live.slug}`} className="group block h-full" aria-label={`Open the ${live.title} case study`}>
                <CoverImage src={live.cover_url} title={live.title} className="h-full w-full object-cover object-top" eager />
                <span className="absolute bottom-3 left-3 rounded-md border border-border bg-ink/90 px-2.5 py-1 text-xs text-white transition-colors group-hover:bg-surface-2">
                  {live.title} · live
                </span>
              </Link>
            ) : (
              <div className="h-full bg-surface" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Hero({ site, section }: { site: Site; section?: HomepageSection }) {
  const s = site.settings;
  const data = (section?.data ?? {}) as { primary_cta?: Cta; secondary_cta?: Cta; resume_label?: string };
  const primary = { label: data.primary_cta?.label || "View My Projects", href: data.primary_cta?.href || "/projects" };
  const secondary = { label: data.secondary_cta?.label || "Hire Me", href: data.secondary_cta?.href || "/contact" };
  const headline = section?.title || s.headline;

  return (
    <section id="home" className="relative pb-16 pt-28 sm:pt-32 lg:flex lg:min-h-[min(100svh,60rem)] lg:items-center lg:pb-20 lg:pt-28">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm text-mist">
            <span className="h-2 w-2 rounded-full bg-positive" aria-hidden />
            {s.availability || "Available for new projects"}
          </p>
          <h1 className="mt-6">
            <span className="block text-base font-medium text-mist">{s.developer_name}</span>
            <span className="display mt-3 block text-[2.75rem] text-white sm:text-6xl xl:text-7xl">{headline}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-mist">{section?.subtitle || s.introduction || s.bio}</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <SmartLink
              href={primary.href}
              className="group inline-flex h-12 items-center gap-2 rounded-[10px] bg-white px-5 text-sm font-medium text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.4)] transition-[transform,background-color] duration-150 hover:bg-white/90 active:scale-[0.98]"
            >
              {primary.label}
              <ArrowRight size={16} strokeWidth={1.75} className="transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />
            </SmartLink>
            <SmartLink
              href={secondary.href}
              className="inline-flex h-12 items-center rounded-[10px] border border-border bg-surface px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-surface-2 active:scale-[0.98]"
            >
              {secondary.label}
            </SmartLink>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
            {site.resume_url && (
              <a href={site.resume_url} download className="inline-flex items-center gap-2 transition-colors hover:text-white">
                <Download size={16} strokeWidth={1.5} aria-hidden />
                {data.resume_label || "Download Resume"}
              </a>
            )}
            <span className="flex items-center gap-1">
              {site.social_links.map((social) => {
                const Icon = iconFor(social.icon);
                return (
                  <a
                    key={social.id}
                    href={social.url}
                    target={social.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-surface hover:text-white"
                  >
                    <Icon size={17} aria-hidden />
                  </a>
                );
              })}
            </span>
          </div>
        </div>
        <div className="min-w-0">
          <Workbench />
          <p className="mt-3 font-mono text-xs text-muted">Write it, test it, ship it — the endpoint behind this site's contact form</p>
        </div>
      </div>
    </section>
  );
}
