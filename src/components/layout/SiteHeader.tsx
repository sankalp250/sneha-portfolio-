"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { List, X } from "@phosphor-icons/react";
import { PRIMARY_NAV, SITE_CONFIG } from "@/data/site";

export function SiteHeader() {
  const pathname = usePathname();
  // Store the pathname the menu was opened on so navigation auto-closes it without an effect
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const mobileOpen = openForPath === pathname;

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenForPath(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-paper-border)] bg-[var(--color-paper)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] w-full max-w-[1400px] items-center justify-between gap-6 px-6 md:px-10 lg:px-12">
        {/* Designer wordmark */}
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2.5 text-[var(--color-ink)] transition-opacity hover:opacity-75"
        >
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-[var(--color-accent)]"
          />
          <span className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight whitespace-nowrap">
            {SITE_CONFIG.designerName}
          </span>
        </Link>

        {/* Single-line desktop navigation with vermilion hover underline */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
          {PRIMARY_NAV.map((item) => {
            const isProjectsActive =
              item.href === "/projects" &&
              (pathname.startsWith("/projects") || pathname.startsWith("/case-studies"));

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isProjectsActive ? "page" : undefined}
                className={`group relative py-1 text-sm whitespace-nowrap transition-colors ${
                  isProjectsActive
                    ? "font-medium text-[var(--color-ink)]"
                    : "text-[var(--color-paper-muted)] hover:text-[var(--color-ink)]"
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute right-0 bottom-0 left-0 h-px origin-left bg-[var(--color-accent)] transition-transform duration-250 ease-out ${
                    isProjectsActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setOpenForPath((prev) => (prev === pathname ? null : pathname))}
          aria-expanded={mobileOpen}
          aria-controls="mobile-primary-nav"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-pill)] border border-black/20 text-[var(--color-ink)] transition-colors hover:border-black/50 md:hidden"
        >
          {mobileOpen ? <X size={18} weight="regular" /> : <List size={18} weight="regular" />}
        </button>
      </div>

      {/* Accessible mobile navigation drawer */}
      {mobileOpen ? (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile navigation"
          className="border-t border-[var(--color-paper-border)] bg-[var(--color-paper)] px-6 py-6 md:hidden"
        >
          <ul className="flex flex-col gap-4">
            {PRIMARY_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpenForPath(null)}
                  className="block py-1 font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight text-[var(--color-ink)] transition-colors hover:text-[var(--color-accent-on-light)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
