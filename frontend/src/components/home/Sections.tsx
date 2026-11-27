import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Copy, Star } from "lucide-react";
import { Link } from "react-router";
import SectionHeading from "../SectionHeading";
import Reveal from "../Reveal";
import { BrowserShot, ProjectVisual } from "../Frames";
import { CardGridSkeleton, ErrorState } from "../States";
import { iconFor } from "../../lib/icons";
import { useProjects, useServices, useSkills, useTestimonials } from "../../lib/queries";
import { useInView } from "../../lib/useInView";
import type { HomepageSection, Project, PublicTestimonial, Site, Skill } from "../../lib/types";

type SectionProps = { section?: HomepageSection; site: Site };

// ----------------------------------------------------------------------------- About

type Pillar = { icon?: string; title: string; text: string };

export function AboutSection({ section, site }: SectionProps) {
  const s = site.settings;
  const pillars = ((section?.data?.pillars as Pillar[] | undefined) ?? []).filter((p) => p?.title);
  return (
    <section id="about" className="border-t border-border py-24 sm:py-32">
      <div className="wrap grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <Reveal>
          {/* a printed photo on the desk, not a floating cut-out */}
          <figure className="mx-auto max-w-sm rounded-[16px] border border-border bg-surface p-3 lg:mx-0">
            <div className="overflow-hidden rounded-[12px] bg-surface-2">
              <img
                src={s.profile_image_url || "/images/profile.webp"}
                srcSet={s.profile_image_url === "/images/profile.webp" ? "/images/profile-768.webp 768w, /images/profile.webp 960w" : undefined}
                sizes="(min-width: 1024px) 384px, 90vw"
                width={960}
                height={1280}
                loading="lazy"
                decoding="async"
                alt={s.developer_name}
                className="aspect-[4/5] w-full object-cover object-top"
              />
            </div>
            <figcaption className="flex items-center justify-between px-1 pb-1 pt-3 text-sm">
              <span className="text-white">{s.developer_name}</span>
              <span className="font-mono text-xs text-muted">{s.location}</span>
            </figcaption>
          </figure>
        </Reveal>
        <div>
          <SectionHeading path="about" title={section?.title || "About me"} description={section?.subtitle} />
          <Reveal delay={80}>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-white/85">{s.bio}</p>
          </Reveal>
          {s.highlights.length > 0 && (
            <Reveal delay={120}>
              <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-border pt-8 sm:grid-cols-4">
                {s.highlights.map((h) => (
                  <div key={h.label}>
                    <dt className="text-xs text-muted">{h.label}</dt>
                    <dd className="mt-1.5 text-sm text-white">{h.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          )}
          {pillars.length > 0 && (
            <ol className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {pillars.map((p, i) => (
                <Reveal as="li" key={p.title} delay={i * 50}>
                  <p className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-2 text-base font-medium text-white">{p.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-mist">{p.text}</p>
                </Reveal>
              ))}
            </ol>
          )}
          <Link to="/about" className="mt-10 inline-flex items-center gap-1.5 text-sm text-white underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-accent">
            More about me <ArrowRight size={14} strokeWidth={1.75} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

// ----------------------------------------------------------------------------- Tech stack as manifest files

type Manifest = { file: string; render: (skills: Skill[]) => { text: string; skill?: Skill }[] };

const MANIFESTS: Record<string, Manifest> = {
  frontend: {
    file: "package.json",
    render: (sk) => [
      { text: "{" },
      { text: '  "dependencies": {' },
      ...sk.map((s, i) => ({ text: `    "${s.name}": "${s.is_learning ? "learning" : "in production"}"${i < sk.length - 1 ? "," : ""}`, skill: s })),
      { text: "  }" },
      { text: "}" },
    ],
  },
  backend: {
    file: "requirements.txt",
    render: (sk) => sk.map((s) => ({ text: `${s.name}${s.is_learning ? "  # learning" : ""}`, skill: s })),
  },
  database: {
    file: "schema.sql",
    render: (sk) => [{ text: "-- data that stays consistent" }, ...sk.map((s) => ({ text: `USE ${s.name};`, skill: s }))],
  },
  "ai-genai": {
    file: "pyproject.toml",
    render: (sk) => [{ text: "[tool.genai]" }, { text: "stack = [" }, ...sk.map((s) => ({ text: `  "${s.name}",${s.is_learning ? "  # learning" : ""}`, skill: s })), { text: "]" }],
  },
  "cloud-devops": {
    file: "Dockerfile",
    render: (sk) => [{ text: "FROM python:3.12-slim" }, ...sk.map((s) => ({ text: `# ship with ${s.name}${s.is_learning ? " (learning)" : ""}`, skill: s })), { text: 'CMD ["uvicorn", "app.main:app"]' }],
  },
  tools: {
    file: ".tool-versions",
    render: (sk) => sk.map((s) => ({ text: `${s.name} latest`, skill: s })),
  },
};

function manifestFor(slug: string): Manifest {
  return MANIFESTS[slug] ?? { file: `${slug}.txt`, render: (sk) => sk.map((s) => ({ text: `- ${s.name}${s.is_learning ? " (learning)" : ""}`, skill: s })) };
}

export function TechStackSection({ section }: SectionProps) {
  const { data } = useSkills();
  const [active, setActive] = useState(0);
  const groups = data ?? [];
  if (!groups.length) return null;
  const g = groups[Math.min(active, groups.length - 1)];
  const m = manifestFor(g.category.slug);
  const lines = m.render(g.skills);
  return (
    <section id="stack" className="border-t border-border py-24 sm:py-32">
      <div className="wrap grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <SectionHeading path="stack" title={section?.title || "Tools I reach for"} description={section?.subtitle} />
          <Reveal delay={80}>
            <p className="mt-8 max-w-md text-sm leading-relaxed text-muted">
              Each part of the stack, written the way it lives in a real project. “in production” means I ship it for clients; “learning” means I am working with it now.
            </p>
          </Reveal>
        </div>
        <Reveal delay={60} className="min-w-0">
          <div className="overflow-hidden rounded-[16px] border border-border bg-ink-deep">
            <div role="tablist" aria-label="Skill categories" className="flex overflow-x-auto border-b border-border [scrollbar-width:none]">
              {groups.map((grp, i) => {
                const file = manifestFor(grp.category.slug).file;
                const selected = i === active;
                return (
                  <button
                    key={grp.category.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActive(i)}
                    className={`shrink-0 border-r border-border px-4 py-3 text-left transition-colors duration-150 ${selected ? "bg-surface text-white" : "text-muted hover:text-white"}`}
                  >
                    <span className="block text-sm">{grp.category.name}</span>
                    <span className="block font-mono text-[11px] text-muted">{file}</span>
                  </button>
                );
              })}
            </div>
            <div role="tabpanel" aria-label={`${g.category.name} — ${m.file}`} className="max-h-[26rem] overflow-auto py-4 font-mono text-[12px] leading-7 sm:text-[13px]">
              {lines.map((line, i) => {
                const Icon = line.skill ? iconFor(line.skill.icon) : null;
                return (
                  <div key={`${g.category.id}-${i}`} className="flex items-center px-4 hover:bg-surface/60">
                    <span className="w-8 shrink-0 select-none text-right text-muted/50">{i + 1}</span>
                    <span className="flex w-8 shrink-0 justify-center" aria-hidden>
                      {Icon && <Icon size={15} className="text-mist" />}
                    </span>
                    <span className={`whitespace-pre ${line.skill ? (line.skill.is_learning ? "text-accent" : "text-mist") : "text-muted"}`}>
                      {line.skill && line.text.includes(line.skill.name) ? (
                        <>
                          {line.text.slice(0, line.text.indexOf(line.skill.name))}
                          <span className={line.skill.is_learning ? "" : "text-white"}>{line.skill.name}</span>
                          {line.text.slice(line.text.indexOf(line.skill.name) + line.skill.name.length)}
                        </>
                      ) : (
                        line.text
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="border-t border-border px-4 py-2.5 font-mono text-[11px] text-muted">{g.category.blurb || `${g.skills.length} entries`}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ----------------------------------------------------------------------------- Services

export function ServicesSection({ section }: SectionProps) {
  const { data, isLoading, error, refetch } = useServices();
  const services = data ?? [];
  const featured = services.filter((s) => s.featured);
  const shown = (featured.length ? featured : services).slice(0, 6);
  return (
    <section id="services" className="border-t border-border py-24 sm:py-32">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading path="services" title={section?.title || "Services"} description={section?.subtitle} />
          <Link to="/services" className="inline-flex items-center gap-1.5 text-sm text-white underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-accent">
            All {services.length || ""} services <ArrowRight size={14} strokeWidth={1.75} aria-hidden />
          </Link>
        </div>
        <div className="mt-14">
          {isLoading ? (
            <CardGridSkeleton count={3} />
          ) : error ? (
            <ErrorState error={error} onRetry={refetch} />
          ) : (
            <ol className="grid border-t border-border md:grid-cols-2">
              {shown.map((service, i) => {
                const Icon = iconFor(service.icon);
                return (
                  <Reveal as="li" key={service.id} delay={(i % 2) * 60} className="border-b border-border md:odd:border-r md:odd:pr-10 md:even:pl-10">
                    <Link to={`/services/${service.slug}`} aria-label={service.title} className="group flex gap-5 py-8">
                      <span className="pt-1 font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2.5">
                          <Icon size={18} strokeWidth={1.5} className="text-mist" aria-hidden />
                          <span className="text-lg font-medium text-white">{service.title}</span>
                        </span>
                        <span className="mt-2 block text-sm leading-relaxed text-mist">{service.summary}</span>
                        <span className="mt-3 block font-mono text-xs text-muted">{service.tech_stack.slice(0, 4).join(" · ")}</span>
                      </span>
                      <ArrowUpRight
                        size={18}
                        strokeWidth={1.5}
                        className="mt-1 shrink-0 text-muted transition-[color,transform] duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                        aria-hidden
                      />
                    </Link>
                  </Reveal>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}

// ----------------------------------------------------------------------------- Projects: case studies by field

function FeaturedRow({ project, index }: { project: Project; index: number }) {
  const flip = index % 2 === 1;
  return (
    <article className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
      <Reveal className={flip ? "lg:order-2" : ""}>
        <Link to={`/projects/${project.slug}`} aria-label={`${project.title} case study`} className="block transition-transform duration-300 hover:-translate-y-1">
          <ProjectVisual project={project} />
        </Link>
      </Reveal>
      <Reveal delay={80}>
        <p className="path-label">
          <b>~/</b>
          {project.category?.slug ?? "work"}
          {project.is_client_project && <span className="ml-3 text-positive">client project</span>}
          {project.is_demo && <span className="ml-3 text-mist">demo</span>}
        </p>
        <h3 className="display mt-3 text-4xl text-white sm:text-5xl">
          <Link to={`/projects/${project.slug}`} className="transition-colors hover:text-accent">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 text-base text-white/80">{project.tagline}</p>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">{project.summary}</p>
        {project.highlight_label && (
          <p className="mt-5 text-sm">
            <span className="text-muted">{project.highlight_label}</span> <span className="text-white">{project.highlight_value}</span>
          </p>
        )}
        <p className="mt-4 font-mono text-xs text-muted">{project.technologies.join(" · ")}</p>
        <div className="mt-6 flex flex-wrap gap-5 text-sm">
          <Link to={`/projects/${project.slug}`} className="inline-flex items-center gap-1.5 text-white underline decoration-border-strong underline-offset-4 hover:decoration-accent">
            Read the case study <ArrowRight size={14} strokeWidth={1.75} aria-hidden />
          </Link>
          {project.live_url && (
            <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-mist hover:text-white">
              Live site <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden />
            </a>
          )}
        </div>
      </Reveal>
    </article>
  );
}

export function ProjectsSection({ section }: SectionProps) {
  const { data, isLoading, error, refetch } = useProjects({ page_size: 50 });
  const projects = useMemo(() => data?.items ?? [], [data]);
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const rest = projects.filter((p) => !featured.includes(p));
  const fields = useMemo(() => {
    const seen = new Map<string, string>();
    rest.forEach((p) => p.category && seen.set(p.category.slug, p.category.name));
    return [...seen.entries()];
  }, [rest]);
  const [field, setField] = useState("");
  const shown = rest.filter((p) => !field || p.category?.slug === field).slice(0, 6);
  return (
    <section id="work" className="border-t border-border py-24 sm:py-32">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading path="work" title={section?.title || "Selected work"} description={section?.subtitle} />
          <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm text-white underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-accent">
            All {projects.length || ""} projects <ArrowRight size={14} strokeWidth={1.75} aria-hidden />
          </Link>
        </div>
        {isLoading ? (
          <div className="mt-14">
            <CardGridSkeleton count={3} />
          </div>
        ) : error ? (
          <div className="mt-14">
            <ErrorState error={error} onRetry={refetch} />
          </div>
        ) : (
          <>
            <div className="mt-16 space-y-24 sm:space-y-32">
              {featured.map((p, i) => (
                <FeaturedRow key={p.id} project={p} index={i} />
              ))}
            </div>
            {rest.length > 0 && (
              <div className="mt-24 sm:mt-32">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                  <h3 className="text-lg font-medium text-white">More work</h3>
                  <div role="group" aria-label="Filter work by field" className="flex flex-wrap gap-1">
                    {[["", "All"], ...fields].map(([slug, name]) => (
                      <button
                        key={slug || "all"}
                        type="button"
                        aria-pressed={field === slug}
                        onClick={() => setField(slug)}
                        className={`rounded-md px-3 py-1.5 text-sm transition-colors duration-150 ${field === slug ? "bg-surface-2 text-white" : "text-muted hover:text-white"}`}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
                <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                  {shown.map((p, i) => (
                    <Reveal as="li" key={p.id} delay={(i % 3) * 50}>
                      <Link to={`/projects/${p.slug}`} className="group block">
                        <BrowserShot src={p.cover_url} title={p.title} url={p.live_url} className="transition-transform duration-300 group-hover:-translate-y-1" />
                        <span className="mt-4 flex items-baseline justify-between gap-3">
                          <span className="text-base font-medium text-white transition-colors group-hover:text-accent">{p.title}</span>
                          <span className="shrink-0 font-mono text-xs text-muted">{p.category?.name}</span>
                        </span>
                        <span className="mt-1 block text-sm text-mist">{p.tagline}</span>
                      </Link>
                    </Reveal>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

// ----------------------------------------------------------------------------- Testimonials

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function TestimonialCard({ t }: { t: PublicTestimonial }) {
  return (
    <figure className="flex h-full flex-col rounded-[16px] border border-border bg-surface p-7">
      {t.rating ? (
        <p className="flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} size={14} strokeWidth={1.5} aria-hidden className={i < (t.rating ?? 0) ? "fill-accent text-accent" : "text-surface-3"} />
          ))}
        </p>
      ) : null}
      <blockquote className="display mt-5 flex-1 text-2xl leading-snug text-white">“{t.content}”</blockquote>
      <figcaption className="mt-7 flex items-center gap-3 border-t border-border pt-5">
        {t.avatar_url ? (
          <img src={t.avatar_url} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-medium text-white">{initials(t.client_name)}</span>
        )}
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-white">{t.client_name}</span>
          <span className="block text-xs text-mist">{[t.designation, t.company].filter(Boolean).join(", ")}</span>
          {t.project_slug && (
            <Link to={`/projects/${t.project_slug}`} className="text-xs text-accent hover:underline">
              {t.project_title}
            </Link>
          )}
        </span>
      </figcaption>
    </figure>
  );
}

export function TestimonialsSection({ section }: SectionProps) {
  const { data } = useTestimonials({ limit: 9 });
  if (!data?.length) return null; // only approved, published testimonials ever reach this list
  return (
    <section id="testimonials" className="border-t border-border py-24 sm:py-32">
      <div className="wrap">
        <SectionHeading path="feedback" title={section?.title || "What clients say"} description={section?.subtitle} />
        <ul className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {data.map((t, i) => (
            <Reveal as="li" key={t.id} delay={(i % 3) * 60}>
              <TestimonialCard t={t} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ----------------------------------------------------------------------------- Process: a line that draws as you read it

export function ProcessSection({ section }: SectionProps) {
  const steps = ((section?.data?.steps as { title: string; text: string }[] | undefined) ?? []).filter((s) => s?.title);
  const { ref, inView } = useInView<HTMLOListElement>();
  if (!steps.length) return null;
  return (
    <section id="process" className="border-t border-border py-24 sm:py-32">
      <div className="wrap">
        <SectionHeading path="process" title={section?.title || "How I work"} description={section?.subtitle} />
        <ol ref={ref} className="relative mt-16 grid gap-10 md:grid-cols-[repeat(auto-fit,minmax(0,1fr))] md:gap-6">
          <span
            aria-hidden
            className={`absolute left-[5px] top-2 h-[calc(100%-1rem)] w-px origin-top bg-accent/50 transition-transform duration-[1200ms] ease-[var(--ease-out)] md:left-0 md:top-[5px] md:h-px md:w-full md:origin-left ${inView ? "scale-100" : "scale-y-0 md:scale-x-0 md:scale-y-100"}`}
          />
          {steps.map((step, i) => (
            <li
              key={step.title}
              className={`relative pl-8 transition-[opacity,transform] duration-500 md:pl-0 md:pt-8 ${inView ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}
              style={{ transitionDelay: `${200 + i * 180}ms` }}
            >
              <span aria-hidden className="absolute left-0 top-0.5 h-[11px] w-[11px] rounded-full border-2 border-ink bg-accent md:top-0" />
              <p className="font-mono text-xs text-muted">step {String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-base font-medium text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ----------------------------------------------------------------------------- Why me

export function WhyMeSection({ section, site }: SectionProps) {
  const points = site.settings.trust_points;
  if (!points.length) return null;
  return (
    <section id="why-me" className="border-t border-border py-24 sm:py-32">
      <div className="wrap grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <SectionHeading path="why-me" title={section?.title || "Why work with me"} description={section?.subtitle} />
        <ul className="divide-y divide-border border-y border-border">
          {points.map((point, i) => (
            <Reveal as="li" key={point} delay={i * 40} className="flex items-start gap-4 py-5 text-base text-white/90">
              <Check size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-accent" aria-hidden />
              {point}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ----------------------------------------------------------------------------- Contact CTA

export function ContactCtaSection({ section, site }: SectionProps) {
  const s = site.settings;
  const [copied, setCopied] = useState(false);
  return (
    <section id="contact" className="border-t border-border py-28 sm:py-40">
      <div className="wrap">
        <Reveal>
          <p className="path-label">
            <b>~/</b>contact
          </p>
          <h2 className="display mt-5 max-w-4xl text-5xl text-white sm:text-7xl">{section?.title || s.contact_cta_title}</h2>
          <p className="mt-6 max-w-xl text-lg text-mist">{section?.subtitle || s.contact_cta_text}</p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              to="/contact"
              className="inline-flex h-12 items-center gap-2 rounded-[10px] bg-accent px-5 text-sm font-medium text-ink transition-[background-color,transform] duration-150 hover:bg-[#f39a55] active:scale-[0.98]"
            >
              Start a project <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Link>
            {s.email && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(s.email ?? "");
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1600);
                  } catch {
                    window.location.href = `mailto:${s.email}`;
                  }
                }}
                className="inline-flex h-12 items-center gap-2 rounded-[10px] border border-border bg-surface px-5 font-mono text-sm text-white transition-colors hover:bg-surface-2"
                aria-label={`Copy email address ${s.email}`}
              >
                {copied ? <Check size={15} strokeWidth={1.75} className="text-positive" aria-hidden /> : <Copy size={15} strokeWidth={1.5} aria-hidden />}
                {copied ? "Copied" : s.email}
              </button>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
