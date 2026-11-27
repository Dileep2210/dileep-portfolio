import { useEffect, useRef } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useSite } from "../lib/queries";

export default function PublicLayout() {
  const { data: site } = useSite();
  const location = useLocation();
  const s = site?.settings;
  const name = s?.developer_name ?? "Dileep Kumar Panchumarthi";
  const brand = name.split(" ").slice(0, 2).join(" ");

  // Move focus to the main region on route *changes* so screen readers announce the new page.
  // Not on the first load: that would skip the "Skip to main content" link for keyboard users.
  const firstPath = useRef(location.pathname);
  useEffect(() => {
    if (location.pathname === firstPath.current) return;
    firstPath.current = "";
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [location.pathname]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-ink"
      >
        Skip to main content
      </a>
      <Navbar items={site?.navigation} resumeUrl={site?.resume_url} brand={brand} />
      <main id="main" tabIndex={-1} className="min-h-[70vh] outline-none">
        <Outlet />
      </main>
      <Footer name={name} text={s?.footer_text} email={s?.email} location={s?.location} items={site?.navigation ?? []} socials={site?.social_links ?? []} />
      <ScrollRestoration />
    </>
  );
}
