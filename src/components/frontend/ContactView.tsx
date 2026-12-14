import type { ProfileVM } from "@/lib/types";
import { ContactForm } from "./ContactForm";
import { EmailCopyButton } from "./EmailCopyButton";
import { Icon } from "./Icon";

interface ContactViewProps {
  profile: ProfileVM;
}

/**
 * Get in Touch — availability pill, headline, email chip, socials and the
 * working contact form (submissions land in the messages collection).
 */
export function ContactView({ profile }: ContactViewProps) {
  return (
    <div className="space-y-10">
      <div className="border-b border-black/[0.08] pb-6">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#2563EB]">
            {profile.contactEyebrow}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#111110]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>{profile.availability}</span>
          </span>
        </div>

        <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111110] sm:text-[1.75rem]">
          {profile.contactHeadline}
        </h2>
        {profile.contactIntro && (
          <p className="mt-2 text-sm leading-relaxed text-pretty text-[#575752]">
            {profile.contactIntro}
          </p>
        )}
      </div>

      <div className="space-y-4">
        <EmailCopyButton email={profile.email} />

        {profile.socials.length > 0 && (
          <div className="divide-y divide-black/[0.08] border-y border-black/[0.08] font-mono text-xs">
            {profile.socials.map((s) => (
              <a
                className="flex items-center justify-between py-3 text-[#454540] transition hover:text-[#2563EB]"
                href={s.url}
                key={s.label}
                rel="noreferrer"
                target={s.url.startsWith("http") ? "_blank" : undefined}
              >
                <span className="flex items-center gap-2">
                  <Icon className="text-sm" name={s.icon} />
                  <span>{s.label}</span>
                </span>
                <span className="text-[#878780]">{s.handle}</span>
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4 pt-2">
        <div className="font-mono text-[11px] uppercase tracking-wider text-[#6E6E68]">
          Send a Note
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
