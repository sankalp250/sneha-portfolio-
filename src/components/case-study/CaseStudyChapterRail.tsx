"use client";

import { useEffect, useRef, useState } from "react";

export type ChapterItem = {
  key: string;
  anchorId: string;
  title: string;
  indexLabel: string;
};

type CaseStudyChapterRailProps = {
  chapters: ChapterItem[];
};

/**
 * Sticky editorial Case Study chapter rail with active-section tracking via
 * IntersectionObserver and a smoothly sliding vermilion vertical indicator.
 */
export function CaseStudyChapterRail({ chapters }: CaseStudyChapterRailProps) {
  const [activeId, setActiveId] = useState<string>(chapters[0]?.anchorId ?? "");
  const listRef = useRef<HTMLOListElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<Map<string, HTMLLIElement>>(new Map());

  useEffect(() => {
    if (chapters.length === 0) return;

    const elements = chapters
      .map((c) => document.getElementById(c.anchorId))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const visibleSet = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visibleSet.add(entry.target.id);
          else visibleSet.delete(entry.target.id);
        }

        if (visibleSet.size === 0) return;

        // Choose visible section closest to top reading threshold
        let bestId = chapters[0]!.anchorId;
        let bestDist = Infinity;
        for (const el of elements) {
          if (!visibleSet.has(el.id)) continue;
          const dist = Math.abs(el.getBoundingClientRect().top - 140);
          if (dist < bestDist) {
            bestDist = dist;
            bestId = el.id;
          }
        }
        setActiveId(bestId);
      },
      {
        threshold: [0, 0.1, 0.25],
        rootMargin: "-90px 0px -45% 0px",
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters]);

  // Slide vertical vermilion rail indicator smoothly via GPU transform
  useEffect(() => {
    const list = listRef.current;
    const bar = indicatorRef.current;
    const activeEl = itemRefs.current.get(activeId);
    if (!list || !bar || !activeEl) return;

    const listRect = list.getBoundingClientRect();
    const itemRect = activeEl.getBoundingClientRect();
    const y = itemRect.top - listRect.top;
    const scaleY = Math.max(0.01, itemRect.height / 24);

    bar.style.opacity = "1";
    bar.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scaleY(${scaleY.toFixed(4)})`;
  }, [activeId]);

  return (
    <aside className="lg:col-span-3">
      <nav
        aria-label="Case study chapters"
        className="lg:sticky lg:top-28 lg:border-r lg:border-[var(--color-paper-border)] lg:pr-6"
      >
        <p className="font-mono text-xs text-[var(--color-paper-muted)]">Contents</p>

        <ol
          ref={listRef}
          className="relative mt-4 flex gap-3 overflow-x-auto pb-2 lg:block lg:space-y-2.5 lg:overflow-visible lg:pb-0 lg:pl-3.5"
        >
          {/* Desktop sliding vermilion indicator */}
          <span
            ref={indicatorRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 hidden h-[24px] w-[2px] origin-top bg-[var(--color-accent)] opacity-0 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:block"
          />

          {chapters.map((chapter) => {
            const isActive = activeId === chapter.anchorId;
            return (
              <li
                key={chapter.key}
                ref={(node) => {
                  if (node) itemRefs.current.set(chapter.anchorId, node);
                  else itemRefs.current.delete(chapter.anchorId);
                }}
                className="shrink-0 lg:shrink"
              >
                <a
                  href={`#${chapter.anchorId}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => setActiveId(chapter.anchorId)}
                  className={`flex items-baseline gap-2.5 whitespace-nowrap rounded-[var(--radius-pill)] border px-3 py-1.5 text-sm transition-colors duration-200 lg:whitespace-normal lg:rounded-none lg:border-0 lg:px-0 lg:py-0.5 ${
                    isActive
                      ? "border-[var(--color-accent)] font-medium text-[var(--color-ink)]"
                      : "border-[var(--color-paper-border)] text-[var(--color-paper-muted)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  <span className="font-mono text-xs text-[var(--color-accent-on-light)]">
                    {chapter.indexLabel}
                  </span>
                  <span>{chapter.title}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </aside>
  );
}
