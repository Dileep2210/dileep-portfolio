import { ArrowUp } from "lucide-react";
import { Link } from "react-router";
import { iconFor } from "../lib/icons";
import type { NavItem, SocialLink } from "../lib/types";

type FooterProps = { name: string; text?: string; email?: string | null; location?: string; items: NavItem[]; socials: SocialLink[] };

export default function Footer({ name, text, email, location, items, socials }: FooterProps) {
  const links = items.filter((i) => i.location === "footer");
  return (
    <footer className="border-t border-border">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-[15px] font-medium text-white">{name}</p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-mist">Full-stack and GenAI developer. Websites, stores, APIs and LLM apps, built and shipped end to end.</p>
          {email && (
            <a href={`mailto:${email}`} className="mt-5 inline-block font-mono text-sm text-white underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-accent">
              {email}
            </a>
          )}
        </div>
        <nav aria-label="Footer">
          <p className="path-label">
            <b>~/</b>pages
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {links.map((link) => (
              <li key={link.id}>
                {link.href.startsWith("/") ? (
                  <Link to={link.href} className="text-mist transition-colors hover:text-white">
                    {link.label}
                  </Link>
                ) : (
                  <a href={link.href} className="text-mist transition-colors hover:text-white" target={link.open_in_new_tab ? "_blank" : undefined} rel="noopener noreferrer">
                    {link.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="path-label">
            <b>~/</b>elsewhere
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {socials.map((s) => {
              const Icon = iconFor(s.icon);
              return (
                <li key={s.id}>
                  <a
                    href={s.url}
                    aria-label={s.label}
                    target={s.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 text-mist transition-colors hover:text-white"
                  >
                    <Icon size={16} aria-hidden />
                    {s.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-4 border-t border-border py-6 text-xs text-muted">
        <p>
          © {new Date().getFullYear()} {name}. {text || "All rights reserved"}
          {location ? ` · ${location}` : ""}
        </p>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
        >
          Back to top <ArrowUp size={14} strokeWidth={1.5} aria-hidden />
        </button>
      </div>
    </footer>
  );
}
