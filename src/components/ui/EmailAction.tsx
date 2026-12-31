"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, EnvelopeSimple } from "@phosphor-icons/react";
import { MagneticAction } from "@/components/motion/MagneticAction";

type EmailActionProps = {
  email: string | null;
  pendingLabel: string;
};

/**
 * Functional Gmail compose CTA + animated clipboard copy confirmation.
 * Keeps magnetic cursor pull restrained (5px X / 4px Y).
 */
export function EmailAction({ email, pendingLabel }: EmailActionProps) {
  const [copied, setCopied] = useState(false);

  if (!email) {
    return (
      <span
        aria-disabled="true"
        className="inline-flex items-center gap-2.5 rounded-[var(--radius-pill)] border border-white/20 px-6 py-3 text-sm text-[var(--color-ink-muted)]"
      >
        <EnvelopeSimple size={16} weight="regular" />
        {pendingLabel}
      </span>
    );
  }

  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <MagneticAction strengthX={5} strengthY={4}>
        <a
          href={gmailComposeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-2 rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-7 py-3.5 text-sm font-medium whitespace-nowrap text-[var(--color-ink)] transition-all duration-200 hover:-translate-y-px hover:bg-[#ff5f3b] active:translate-y-0 active:scale-[0.98]"
        >
          <EnvelopeSimple size={16} weight="regular" />
          {email}
          <ArrowUpRight
            size={16}
            weight="regular"
            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </a>
      </MagneticAction>

      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy email address ${email}`}
        className={`relative inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-[var(--radius-pill)] border px-5 py-3.5 text-sm transition-all duration-250 active:scale-[0.97] ${
          copied
            ? "border-[var(--color-accent)] bg-[var(--color-accent)]/12 text-[var(--color-paper)]"
            : "border-white/25 text-[var(--color-paper)] hover:border-white/70 hover:bg-white/6"
        }`}
      >
        <span className="relative inline-flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-2 transition-all duration-250 ${
              copied ? "translate-y-[-14px] opacity-0" : "translate-y-0 opacity-100"
            }`}
          >
            <Copy size={15} weight="regular" />
            Copy email
          </span>
          <span
            aria-hidden={!copied}
            className={`absolute inset-0 inline-flex items-center justify-center gap-1.5 transition-all duration-250 ${
              copied ? "translate-y-0 opacity-100" : "translate-y-[14px] opacity-0"
            }`}
          >
            <Check size={15} weight="bold" className="text-[var(--color-accent-on-dark)]" />
            Copied
          </span>
        </span>
      </button>
    </div>
  );
}
