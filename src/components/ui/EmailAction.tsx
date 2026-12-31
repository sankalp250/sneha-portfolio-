"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, EnvelopeSimple } from "@phosphor-icons/react";

type EmailActionProps = {
  email: string | null;
  pendingLabel: string;
};

/**
 * Functional email contact control.
 * Renders a real mailto: CTA plus clipboard copy when `email` is configured in SITE_CONFIG.
 * Never renders a fake or broken link while `email` is null.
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

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-pill)] border border-white/25 px-5 py-3.5 text-sm text-[var(--color-paper)] transition-colors hover:border-white/70 hover:bg-white/6"
        aria-label={`Copy email address ${email}`}
      >
        {copied ? (
          <>
            <Check size={15} weight="bold" className="text-[var(--color-accent-on-dark)]" />
            Copied
          </>
        ) : (
          <>
            <Copy size={15} weight="regular" />
            Copy email
          </>
        )}
      </button>
    </div>
  );
}
