"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { List, X } from "@phosphor-icons/react";
import { PRIMARY_NAV, SITE_CONFIG } from "@/data/site";

const HOME_SECTION_IDS: Array<{ id: string; href: string }> = [
  { id: "selected-projects", href: "/projects" },
  { id: "about", href: "/#about" },
  { id: "skills", href: "/#skills" },
  { id: "contact", href: "/#contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const [activeHomeHref, setActiveHomeHref] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const mobileOpen = openForPath === pathname;

  const isHome = pathname === "/";

  // Determine the currently highlighted nav href (derived cleanly without sync setState)
  const resolvedActiveHref = isHome
    ? activeHomeHref
    : pathname.startsWith("/projects") || pathname.startsWith("/case-studies")
      ? "/projects"
      : null;

  // Slide the single vermilion underline bar smoothly using pure GPU transforms
  const syncIndicator = useCallback((targetHref: string | null) => {
    const nav = navRef.current;
    const bar = indicatorRef.current;
    if (!nav || !bar) return;

    const target = targetHref ? linkRefs.current.get(targetHref) : null;
    if (!target) {
      bar.style.opacity = "0";
      return;
    }

    const navRect = nav.getBoundingClientRect();
    const linkRect = target.getBoundingClientRect();
    const x = linkRect.left - navRect.left;
    const scaleX = Math.max(0.01, linkRect.width / 100);

    bar.style.opacity = "1";
    bar.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) scaleX(${scaleX.toFixed(4)})`;
  }, []);

  // Track visible homepage section via IntersectionObserver (zero scroll listeners)
  useEffect(() => {
    if (!isHome) return;

    const elements = HOME_SECTION_IDS.map((entry) => ({
      ...entry,
      el: document.getElementById(entry.id),
    })).filter((entry): entry is { id: string; href: string; el: HTMLElement } => Boolean(entry.el));

    if (elements.length === 0) return;

    const visibleMap = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleMap.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleMap.delete(entry.target.id);
          }
        }

        // If back at very top hero area, clear active underline
        if (visibleMap.size === 0 && window.scrollY < 260) {
          setActiveHomeHref(null);
          return;
        }

        // Pick the visible section in top-to-bottom order closest to upper viewport
        let bestId: string | null = null;
        let bestScore = -1;
        for (const item of elements) {
          if (!visibleMap.has(item.id)) continue;
          const rect = item.el.getBoundingClientRect();
          const distFromFocus = Math.abs(rect.top - window.innerHeight * 0.28);
          const score = 10000 - distFromFocus;
          if (score > bestScore) {
            bestScore = score;
            bestId = item.id;
          }
        }

        if (bestId) {
          const match = elements.find((e) => e.id === bestId);
          setActiveHomeHref(match?.href ?? null);
        }
      },
      {
        threshold: [0, 0.08, 0.2, 0.45],
        rootMargin: "-80px 0px -35% 0px",
      },
    );

    elements.forEach((item) => observer.observe(item.el));
    return () => observer.disconnect();
  }, [isHome]);

  // Keep sliding underline aligned whenever active link or viewport width changes
  useEffect(() => {
    syncIndicator(resolvedActiveHref);
    const onResize = () => syncIndicator(resolvedActiveHref);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [resolvedActiveHref, syncIndicator]);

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
    <header
      style={{ viewTransitionName: "site-header" }}
      className="sticky top-0 z-50 border-b border-[var(--color-paper-border)] bg-[var(--color-paper)]/92 backdrop-blur-md"
    >
      <div className="mx-auto flex h-[72px] w-full max-w-[1400px] items-center justify-between gap-6 px-6 md:px-10 lg:px-12">
        {/* Designer wordmark */}
        <Link
          href="/"
          transitionTypes={["nav-back"]}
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

        {/* Single-line desktop navigation with sliding GPU vermilion underline */}
        <nav
          ref={navRef}
          aria-label="Primary navigation"
          className="relative hidden items-center gap-8 md:flex"
          onPointerLeave={() => syncIndicator(resolvedActiveHref)}
        >
          {PRIMARY_NAV.map((item) => {
            const isActive = resolvedActiveHref === item.href;
            const navTransition = item.href === "/projects" ? ["nav-forward"] : undefined;

            return (
              <Link
                key={item.href}
                ref={(node) => {
                  if (node) linkRefs.current.set(item.href, node);
                  else linkRefs.current.delete(item.href);
                }}
                href={item.href}
                transitionTypes={navTransition}
                aria-current={isActive ? "page" : undefined}
                onPointerEnter={() => syncIndicator(item.href)}
                onFocus={() => syncIndicator(item.href)}
                onBlur={() => syncIndicator(resolvedActiveHref)}
                className={`relative py-1 text-sm whitespace-nowrap transition-colors duration-200 ${
                  isActive
                    ? "font-medium text-[var(--color-ink)]"
                    : "text-[var(--color-paper-muted)] hover:text-[var(--color-ink)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {/* Sliding 100px base bar scaled via GPU transform (never animates width/left) */}
          <span
            ref={indicatorRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-[100px] origin-left bg-[var(--color-accent)] opacity-0 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          />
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
                  transitionTypes={item.href === "/projects" ? ["nav-forward"] : undefined}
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
