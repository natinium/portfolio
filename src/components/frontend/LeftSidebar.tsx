"use client";

import { useEffect, useState } from "react";
import type { ImageVM, ProfileVM } from "@/lib/types";
import { useUIStore } from "@/lib/ui-store";
import { Icon } from "./Icon";

function ProfileAvatar({
  avatar,
  initials,
  name,
}: {
  avatar: ImageVM | null;
  initials: string;
  name: string;
}) {
  const [errored, setErrored] = useState(false);

  if (avatar?.url && !errored) {
    return (
      <img
        alt={avatar.alt || name}
        className="h-16 w-16 shrink-0 rounded-[18px] bg-[#EFEFEA] object-cover shadow-[0_6px_20px_-6px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.1] lg:h-20 lg:w-20"
        onError={() => setErrored(true)}
        src={avatar.url}
      />
    );
  }

  // Elegant initials fallback tile (used until a portrait is uploaded in admin)
  return (
    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[18px] bg-gradient-to-br from-[#E7E7E2] to-[#D6D6CF] shadow-[0_6px_20px_-6px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.1] lg:h-20 lg:w-20">
      <span className="font-mono text-lg font-semibold tracking-tight text-[#575752]">
        {initials}
      </span>
    </div>
  );
}

interface LeftSidebarProps {
  profile: ProfileVM;
}

/**
 * Sticky left rail of the index shell: identity, bio, fact sheet, email and
 * socials — every value served from the Payload SiteSettings global.
 */
export function LeftSidebar({ profile }: LeftSidebarProps) {
  const emailCopied = useUIStore((s) => s.emailCopied);
  const copyEmail = useUIStore((s) => s.copyEmail);
  // Rendered only after mount to avoid hydration mismatch on the live clock
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyEmail = () => copyEmail(profile.email);

  return (
    <aside className="border-b border-black/[0.08] pb-10 lg:sticky lg:top-0 lg:col-span-3 lg:max-h-[calc(100vh-5.5rem)] lg:self-start lg:overflow-y-auto lg:border-b-0 lg:pr-8 lg:pt-10 no-scrollbar">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2 border-b border-black/[0.08] pb-4 font-mono text-[11px] tabular">
          <span className="uppercase tracking-wider text-[#6E6E68]">Portfolio &amp; Journal</span>
          <span className="flex items-center gap-1.5 text-[#111110]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>{profile.availability}</span>
          </span>
        </div>

        <div className="flex items-center gap-4 lg:block lg:space-y-4">
          <ProfileAvatar avatar={profile.avatar} initials={profile.initials} name={profile.name} />

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-base font-medium text-[#575752]">
              <span>Hi</span>
              <span aria-label="waving hand" className="text-lg leading-none" role="img">
                👋
              </span>
            </div>
            <h1 className="text-balance text-2xl font-semibold leading-[1.15] tracking-[-0.03em] text-[#111110] sm:text-[1.6rem]">
              I&rsquo;m {profile.name}.
            </h1>
            <p className="text-sm font-medium text-[#2563EB]">I am a {profile.role}</p>
          </div>
        </div>

        <p className="text-[14px] leading-[1.62] text-pretty text-[#454540]">{profile.bio}</p>

        <div className="divide-y divide-black/[0.08] border-y border-black/[0.08] font-mono text-[11.5px] tabular">
          <div className="flex justify-between gap-2 py-2.5">
            <span className="text-[#878780]">Focus</span>
            <span className="text-right font-medium text-[#111110]">{profile.focus}</span>
          </div>
          <div className="flex justify-between gap-2 py-2.5">
            <span className="text-[#878780]">Shipped</span>
            <span className="font-medium text-[#111110]">
              {profile.yearsExperience} · {profile.appsShipped}
            </span>
          </div>
          <div className="flex justify-between gap-2 py-2.5">
            <span className="text-[#878780]">Local</span>
            <span className="font-medium text-[#111110]">
              {now ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "--:--"} ·{" "}
              {profile.location}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <button
            className="inline-flex w-full items-center justify-between rounded-[10px] border border-black/[0.12] bg-white px-3.5 py-2.5 font-mono text-xs text-[#111110] transition ease-craft hover:border-[#2563EB] active:scale-[0.98]"
            onClick={handleCopyEmail}
            type="button"
          >
            <span className="truncate">{emailCopied ? "Copied to clipboard" : profile.email}</span>
            <Icon
              className={emailCopied ? "text-emerald-600" : "text-[#6E6E68]"}
              name={emailCopied ? "check" : "copy"}
            />
          </button>

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pt-0.5 font-mono text-xs text-[#575752]">
            {profile.socials.map((s) => (
              <a
                className="inline-flex items-center gap-1.5 transition hover:text-[#111110]"
                href={s.url}
                key={s.label}
                rel="noreferrer"
                target={s.url.startsWith("http") ? "_blank" : undefined}
                title={s.handle ?? s.label}
              >
                <Icon className="text-sm" name={s.icon} />
                <span>{s.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
