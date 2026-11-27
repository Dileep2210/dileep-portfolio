import { useEffect, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import CoverImage from "./CoverImage";
import { prefersReducedMotion, useInView } from "../lib/useInView";

function hostOf(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** A browser window: how web work is shown. The address bar carries the real domain. */
export function BrowserFrame({ url, title, children, className = "" }: { url?: string; title?: string; children: ReactNode; className?: string }) {
  const host = url ? hostOf(url) : "";
  return (
    <div className={`overflow-hidden rounded-[14px] border border-border bg-ink-deep shadow-[0_24px_48px_-24px_rgb(0_0_0/0.6)] ${className}`}>
      <div className="flex h-9 items-center gap-3 border-b border-border px-3">
        <span className="flex gap-1.5" aria-hidden>
          <i className="h-2.5 w-2.5 rounded-full bg-surface-3" />
          <i className="h-2.5 w-2.5 rounded-full bg-surface-3" />
          <i className="h-2.5 w-2.5 rounded-full bg-surface-3" />
        </span>
        <span className="flex h-6 min-w-0 flex-1 items-center rounded-md bg-surface px-2.5 font-mono text-[11px] text-muted">
          <span className="truncate">{host || title || "localhost"}</span>
        </span>
      </div>
      {children}
    </div>
  );
}

export function BrowserShot({ src, title, url, className = "", eager }: { src?: string; title: string; url?: string; className?: string; eager?: boolean }) {
  return (
    <BrowserFrame url={url} title={title} className={className}>
      <div className="relative aspect-[16/10] overflow-hidden">
        <CoverImage src={src} title={title} eager={eager} className="h-full w-full object-cover object-top" />
      </div>
    </BrowserFrame>
  );
}

/**
 * GenAI work is shown as an agent trace: the project's real steps stream in one by one when
 * the panel scrolls into view, like a run in a terminal.
 */
export function AgentTrace({ name, steps, result, className = "" }: { name: string; steps: string[]; result?: string; className?: string }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const [shown, setShown] = useState(0);
  const total = steps.length;
  useEffect(() => {
    if (!inView) return;
    if (prefersReducedMotion()) {
      setShown(total);
      return;
    }
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(i);
      if (i >= total) clearInterval(id);
    }, 520);
    return () => clearInterval(id);
  }, [inView, total]);
  const done = shown >= total;
  return (
    <div ref={ref} className={`overflow-hidden rounded-[14px] border border-border bg-ink-deep font-mono text-[12.5px] leading-6 ${className}`}>
      <div className="flex h-9 items-center justify-between border-b border-border px-3 text-[11px] text-muted">
        <span>~/agents/{name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}</span>
        <span className="flex items-center gap-1.5">
          <i className={`h-1.5 w-1.5 rounded-full ${done ? "bg-positive" : "bg-accent"}`} aria-hidden />
          {done ? "done" : "running"}
        </span>
      </div>
      <ol className="space-y-1 p-4" aria-label={`${name} run steps`}>
        <li className="text-muted">
          <span className="text-accent">$</span> run {name.toLowerCase().replace(/\s+/g, "-")}
        </li>
        {steps.map((s, i) => (
          <li
            key={s}
            className={`flex gap-2 transition-opacity duration-300 ${i < shown ? "opacity-100" : "opacity-0"}`}
            aria-hidden={i >= shown || undefined}
          >
            <Check size={14} strokeWidth={1.75} className="mt-[5px] shrink-0 text-positive" aria-hidden />
            <span className="text-white/85">{s}</span>
          </li>
        ))}
        {result && (
          <li className={`pt-1 text-accent transition-opacity duration-300 ${done ? "opacity-100" : "opacity-0"}`}>→ {result}</li>
        )}
        {!done && (
          <li aria-hidden>
            <span className="caret" />
          </li>
        )}
      </ol>
    </div>
  );
}

/**
 * For work without a screenshot (private repos, unreleased MVPs): a receipt of what was shipped,
 * itemised from the project's real feature list. Truthful, and more telling than an empty box.
 */
export function FeatureReceipt({ title, features, total, className = "" }: { title: string; features: string[]; total?: string; className?: string }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`flex aspect-[16/10] items-center justify-center overflow-hidden rounded-[14px] border border-border bg-ink-deep p-6 ${className}`}>
      <div className="w-full max-w-sm rounded-[6px] bg-[#efe9de] px-6 py-5 font-mono text-[11.5px] leading-6 text-[#2a2621] shadow-[0_16px_32px_-16px_rgb(0_0_0/0.8)]">
        <p className="text-center text-[13px] font-medium tracking-[0.02em]">{title}</p>
        <p className="text-center text-[10.5px] text-[#7b7266]">order of work · shipped</p>
        <div className="my-3 border-t border-dashed border-[#2a2621]/30" />
        <ul>
          {features.slice(0, 6).map((f, i) => (
            <li
              key={f}
              className={`flex justify-between gap-3 transition-opacity duration-300 ${inView ? "opacity-100" : "opacity-0"}`}
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              <span className="truncate">{f}</span>
              <span aria-hidden>✓</span>
            </li>
          ))}
        </ul>
        <div className="my-3 border-t border-dashed border-[#2a2621]/30" />
        <p className="flex justify-between font-medium">
          <span>{features.length} features</span>
          <span>{total ?? "delivered"}</span>
        </p>
      </div>
    </div>
  );
}

/** How a project is pictured depends on its field: GenAI as an agent run, everything else in a browser. */
export function ProjectVisual({
  project,
  className = "",
  eager,
}: {
  project: { title: string; cover_url: string; live_url: string; features: string[]; category: { slug: string } | null; highlight_label: string; highlight_value: string };
  className?: string;
  eager?: boolean;
}) {
  if (project.category?.slug === "genai") {
    const steps = project.features.length ? project.features.slice(0, 4) : ["Plan", "Retrieve", "Verify", "Answer"];
    const result = project.highlight_label ? `${project.highlight_label}: ${project.highlight_value}` : undefined;
    return <AgentTrace name={project.title} steps={steps} result={result} className={className} />;
  }
  if (!project.cover_url && project.features.length) {
    return <FeatureReceipt title={project.title} features={project.features} total={project.highlight_value || undefined} className={className} />;
  }
  return <BrowserShot src={project.cover_url} title={project.title} url={project.live_url} className={className} eager={eager} />;
}
