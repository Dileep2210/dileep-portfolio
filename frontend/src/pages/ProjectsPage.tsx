import { useEffect, useState } from "react";
import { Briefcase, FlaskConical, Search } from "lucide-react";
import { Link } from "react-router";
import { BrowserShot } from "../components/Frames";
import PageHeader from "../components/PageHeader";
import Seo from "../components/Seo";
import { CardGridSkeleton, EmptyState, ErrorState } from "../components/States";
import { useUrlFilters } from "../lib/useUrlFilters";
import { useProjectCategories, useProjects, useProjectTechnologies } from "../lib/queries";
import type { Project } from "../lib/types";

const PAGE_SIZE = 12;

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group relative">
      <BrowserShot src={project.cover_url} title={project.title} url={project.live_url} className="transition-transform duration-300 group-hover:-translate-y-1" />
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h2 className="text-base font-medium text-white transition-colors group-hover:text-accent">
          <Link to={`/projects/${project.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {project.title}
          </Link>
        </h2>
        <span className="shrink-0 font-mono text-xs text-muted">{project.category?.name}</span>
      </div>
      <p className="mt-1 text-sm text-mist">{project.tagline}</p>
      <p className="mt-2 flex flex-wrap gap-x-3 font-mono text-xs">
        {project.is_client_project && (
          <span className="inline-flex items-center gap-1 text-positive">
            <Briefcase size={12} strokeWidth={1.5} aria-hidden /> Client project
          </span>
        )}
        {project.is_demo && (
          <span className="inline-flex items-center gap-1 text-mist">
            <FlaskConical size={12} strokeWidth={1.5} aria-hidden /> Demo
          </span>
        )}
        <span className="text-muted">{project.technologies.slice(0, 3).join(" · ")}</span>
      </p>
    </article>
  );
}

export default function ProjectsPage() {
  const { params, update } = useUrlFilters();
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const tech = params.get("tech") ?? "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const [search, setSearch] = useState(q);

  // Debounce typing into the URL (shareable, back-button friendly filters).
  useEffect(() => {
    const id = setTimeout(() => {
      if (search !== q) update({ q: search, page: "" });
    }, 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);


  const { data, isLoading, isFetching, error, refetch } = useProjects({ q, category, tech, page, page_size: PAGE_SIZE });
  const categories = useProjectCategories().data ?? [];
  const technologies = useProjectTechnologies().data ?? [];
  const pages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  return (
    <>
      <Seo pageKey="projects" title="Projects" path="/projects" />
      <PageHeader eyebrow="Portfolio" title="Projects" description="Client work, live products and demos — each one built end to end." />
      <section className="wrap pb-28">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search projects</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mist" aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects…"
              className="w-full rounded-[10px] border border-border bg-surface py-2.5 pl-9 pr-3 text-sm text-white outline-none focus:border-cyan/60"
            />
          </label>
          <label className="md:w-56">
            <span className="sr-only">Filter by technology</span>
            <select
              value={tech}
              onChange={(e) => update({ tech: e.target.value, page: "" })}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-white outline-none focus:border-cyan/60"
            >
              <option value="">All technologies</option>
              {technologies.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {[{ slug: "", name: "All" }, ...categories].map((c) => (
            <button
              key={c.slug || "all"}
              type="button"
              aria-pressed={category === c.slug}
              onClick={() => update({ category: c.slug, page: "" })}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors duration-150 ${category === c.slug ? "bg-surface-2 text-white" : "text-muted hover:text-white"}`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="mt-8" aria-live="polite" aria-busy={isFetching}>
          {isLoading ? (
            <CardGridSkeleton />
          ) : error ? (
            <ErrorState error={error} onRetry={refetch} />
          ) : !data?.items.length ? (
            <EmptyState title="No projects match these filters" text="Try a different search or clear the filters." />
          ) : (
            <>
              <p className="mb-4 text-sm text-mist">
                {data.total} project{data.total === 1 ? "" : "s"}
              </p>
              <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {data.items.map((p) => (
                  <ProjectCard key={p.id} project={p} />
                ))}
              </div>
            </>
          )}
        </div>

        {pages > 1 && (
          <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
            <button type="button" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })} className="rounded-[8px] border border-border px-4 py-2 text-sm text-white transition-colors hover:bg-surface disabled:opacity-40">
              Previous
            </button>
            <span className="px-3 text-sm text-mist">
              Page {page} of {pages}
            </span>
            <button type="button" disabled={page >= pages} onClick={() => update({ page: String(page + 1) })} className="rounded-[8px] border border-border px-4 py-2 text-sm text-white transition-colors hover:bg-surface disabled:opacity-40">
              Next
            </button>
          </nav>
        )}
      </section>
    </>
  );
}
