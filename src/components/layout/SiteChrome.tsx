"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type SiteChromeProps = {
  header: ReactNode;
  footer: ReactNode;
  live?: ReactNode;
  children: ReactNode;
};

/**
 * Wraps public portfolio routes with the site header, footer, and <SanityLive />
 * while keeping embedded Sanity Studio (/studio) completely isolated and full-viewport.
 */
export function SiteChrome({ header, footer, live, children }: SiteChromeProps) {
  const pathname = usePathname();
  const isStudio = pathname.startsWith("/studio");

  if (isStudio) {
    return <main className="min-h-[100dvh]">{children}</main>;
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {header}
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {footer}
      {live}
    </>
  );
}
