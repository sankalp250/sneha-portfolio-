import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { SITE_CONFIG } from "@/data/site";
import { EmailAction } from "@/components/ui/EmailAction";
import { TextStaggerReveal } from "@/components/motion/TextStaggerReveal";

export function ContactSection() {
  const activeLinks = SITE_CONFIG.socialLinks.filter((social) => social.href !== null);
  const pendingLinks = SITE_CONFIG.socialLinks.filter((social) => social.href === null);

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 bg-[var(--color-ink-band)] text-[var(--color-paper)]"
    >
      <div className="mx-auto w-full max-w-[1400px] px-6 py-24 md:px-10 md:py-32 lg:px-12">
        <TextStaggerReveal className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-end">
          <div className="space-y-6 lg:col-span-7">
            <h2
              id="contact-heading"
              data-stagger-line
              className="font-[family-name:var(--font-display)] text-5xl font-semibold tracking-tight leading-[1.0] md:text-7xl lg:text-[5.25rem]"
            >
              {SITE_CONFIG.contact.heading}
            </h2>
            <p
              data-stagger-line
              className="max-w-[54ch] text-base leading-relaxed text-[var(--color-ink-muted)] md:text-lg"
            >
              {SITE_CONFIG.contact.body}
            </p>

            <div data-stagger-line className="pt-2">
              <EmailAction
                email={SITE_CONFIG.email}
                pendingLabel={SITE_CONFIG.emailPendingLabel}
              />
            </div>
          </div>

          <div
            data-stagger-line
            className="space-y-6 border-t border-white/15 pt-8 lg:col-span-4 lg:col-start-9 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
          >
            <div className="space-y-2">
              <p className="font-mono text-xs text-[var(--color-accent-on-dark)]">Channels</p>
              <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                {SITE_CONFIG.contact.availabilityNote}
              </p>
            </div>

            {activeLinks.length > 0 ? (
              <ul className="space-y-2.5">
                {activeLinks.map((social) => (
                  <li
                    key={social.label}
                    className="flex items-center justify-between gap-4 text-sm"
                  >
                    <a
                      href={social.href!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex w-full items-center justify-between gap-2 border-b border-white/10 py-2 text-[var(--color-paper)] transition-colors duration-200 hover:border-[var(--color-accent)] hover:text-[var(--color-accent-on-dark)]"
                    >
                      <span>{social.label}</span>
                      <ArrowUpRight
                        size={15}
                        weight="regular"
                        className="transition-transform duration-200 ease-out group-hover:translate-x-1 group-hover:-translate-y-1"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}

            {pendingLinks.length > 0 ? (
              <div className="space-y-2.5">
                <p className="font-mono text-[11px] tracking-[0.1em] text-[var(--color-ink-muted)] uppercase">
                  Profiles coming soon
                </p>
                <div className="flex flex-wrap gap-2">
                  {pendingLinks.map((social) => (
                    <span
                      key={social.label}
                      className="rounded-[var(--radius-pill)] border border-white/12 px-3 py-1 text-xs text-[var(--color-ink-muted)]"
                    >
                      {social.label}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </TextStaggerReveal>
      </div>
    </section>
  );
}
