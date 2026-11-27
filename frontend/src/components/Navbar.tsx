import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router";
import type { NavItem } from "../lib/types";

const FALLBACK_NAV: NavItem[] = [
  { id: "home", label: "Home", href: "/", location: "header", open_in_new_tab: false },
  { id: "about", label: "About", href: "/about", location: "header", open_in_new_tab: false },
  { id: "services", label: "Services", href: "/services", location: "header", open_in_new_tab: false },
  { id: "projects", label: "Projects", href: "/projects", location: "header", open_in_new_tab: false },
  { id: "blog", label: "Blog", href: "/blog", location: "header", open_in_new_tab: false },
  { id: "contact", label: "Contact", href: "/contact", location: "header", open_in_new_tab: false },
];

type NavbarProps = { items?: NavItem[]; resumeUrl?: string | null; brand?: string };

const isInternal = (href: string) => href.startsWith("/") && !href.startsWith("//");

export default function Navbar({ items, resumeUrl, brand = "Dileep Kumar" }: NavbarProps) {
  const links = (items?.length ? items : FALLBACK_NAV).filter((i) => i.location === "header");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();

  useEffect(() => setMenuOpen(false), [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${scrolled || menuOpen ? "border-border bg-ink/92 backdrop-blur-md" : "border-transparent"}`}
    >
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <Link to="/" className="flex items-baseline gap-2 text-[15px] font-medium text-white">
          {brand}
          <span className="font-mono text-xs font-normal text-muted">/dev</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {links.map((link) =>
            isInternal(link.href) ? (
              <NavLink
                key={link.id}
                to={link.href}
                end={link.href === "/"}
                className={({ isActive }) =>
                  `relative rounded-md px-3 py-2 text-sm transition-colors duration-150 ${isActive ? "text-white" : "text-mist hover:text-white"}`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    <span
                      aria-hidden
                      className={`absolute inset-x-3 -bottom-px h-px bg-accent transition-transform duration-200 ${isActive ? "scale-x-100" : "scale-x-0"}`}
                    />
                  </>
                )}
              </NavLink>
            ) : (
              <a
                key={link.id}
                href={link.href}
                target={link.open_in_new_tab ? "_blank" : undefined}
                rel={link.open_in_new_tab ? "noopener noreferrer" : undefined}
                className="rounded-md px-3 py-2 text-sm text-mist transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          {resumeUrl && (
            <a href={resumeUrl} download className="text-sm text-mist transition-colors hover:text-white">
              Resume
            </a>
          )}
          <Link
            to="/contact"
            className="inline-flex h-9 items-center rounded-[8px] bg-white px-4 text-sm font-medium text-ink transition-[background-color,transform] duration-150 hover:bg-white/90 active:scale-[0.98]"
          >
            Hire me
          </Link>
        </div>

        <button
          ref={toggleRef}
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-white transition-colors hover:bg-surface lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          {menuOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="wrap flex h-[calc(100svh-4rem)] flex-col gap-1 overflow-y-auto pb-8 pt-2 lg:hidden">
          {links.map((link) =>
            isInternal(link.href) ? (
              <NavLink
                key={link.id}
                to={link.href}
                end={link.href === "/"}
                className={({ isActive }) =>
                  `border-b border-border py-4 text-2xl transition-colors ${isActive ? "text-white" : "text-mist"}`
                }
              >
                {link.label}
              </NavLink>
            ) : (
              <a key={link.id} href={link.href} className="border-b border-border py-4 text-2xl text-mist">
                {link.label}
              </a>
            ),
          )}
          <div className="mt-6 flex gap-3">
            <Link to="/contact" className="inline-flex h-12 flex-1 items-center justify-center rounded-[10px] bg-white text-sm font-medium text-ink">
              Hire me
            </Link>
            {resumeUrl && (
              <a href={resumeUrl} download className="inline-flex h-12 flex-1 items-center justify-center rounded-[10px] border border-border text-sm text-white">
                Resume
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
