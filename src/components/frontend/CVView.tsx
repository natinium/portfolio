"use client";

import { useRouter } from "next/navigation";
import type { ProfileVM, ProjectVM } from "@/lib/types";
import { Icon } from "./Icon";

interface CVViewProps {
  profile: ProfileVM;
  projects: ProjectVM[];
}

/**
 * Print-ready CV / Resume at /cv. Every value comes from the SiteSettings
 * global (identity, bio, experience, education, stack) and the projects
 * collection (selected systems). Uses window.print() for "Save as PDF".
 */
export function CVView({ profile, projects }: CVViewProps) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#F9F9F8] pb-32 text-[#111110] animate-pageReveal">
      <header className="no-print sticky top-0 z-30 border-b border-black/[0.08] bg-[#F9F9F8]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-4 px-5 font-mono text-xs sm:px-8">
          <button
            className="inline-flex items-center gap-1.5 text-[#575752] transition hover:text-[#111110]"
            onClick={() => router.push("/")}
            type="button"
          >
            <Icon name="arrow-left" />
            <span>Back to Portfolio</span>
          </button>

          <button
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#111110] px-3.5 py-1.5 text-white transition active:scale-[0.98] hover:bg-[#2563EB]"
            onClick={() => window.print()}
            type="button"
          >
            <Icon name="printer" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-8 sm:px-8 sm:pt-12">
        <div className="space-y-9 bg-white p-6 sm:rounded-[20px] sm:border sm:border-black/[0.08] sm:p-12 sm:shadow-[0_12px_36px_-16px_rgba(0,0,0,0.08)]">
          {/* CV Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-black/[0.1] pb-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[#111110]">
                {profile.name}
              </h1>
              <p className="mt-1 text-sm font-medium text-[#2563EB]">{profile.role}</p>
            </div>
            <div className="space-y-0.5 font-mono text-xs text-[#575752] sm:text-right">
              <div>{profile.email}</div>
              <div>{profile.location}</div>
              {profile.socials[0] && (
                <div>{profile.socials[0].handle || profile.socials[0].label}</div>
              )}
            </div>
          </div>

          {/* Summary */}
          <section className="space-y-2">
            <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#878780]">
              Summary
            </h2>
            <p className="text-sm leading-relaxed text-pretty text-[#2F2F2B]">{profile.bio}</p>
          </section>

          {/* Experience */}
          {profile.experience.length > 0 && (
            <section className="space-y-4">
              <h2 className="border-b border-black/[0.08] pb-2 font-mono text-[11px] uppercase tracking-wider text-[#878780]">
                Experience
              </h2>
              <div className="space-y-5">
                {profile.experience.map((exp) => (
                  <div className="space-y-1" key={`${exp.company}-${exp.role}`}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="text-[15px] font-semibold text-[#111110]">
                        {exp.role} ·{" "}
                        <span className="font-normal text-[#575752]">{exp.company}</span>
                      </div>
                      <span className="font-mono text-xs tabular text-[#878780]">{exp.period}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-pretty text-[#454540]">
                      {exp.summary}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Selected Shipped Systems */}
          {projects.length > 0 && (
            <section className="space-y-3">
              <h2 className="border-b border-black/[0.08] pb-2 font-mono text-[11px] uppercase tracking-wider text-[#878780]">
                Selected Systems
              </h2>
              <div className="space-y-3">
                {projects.map((p) => (
                  <div
                    className="flex flex-col justify-between gap-1 text-sm sm:flex-row sm:items-baseline"
                    key={p.slug}
                  >
                    <div>
                      <strong className="font-medium text-[#111110]">{p.title}</strong>
                      <span className="text-[#575752]"> — {p.subtitle}</span>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-[#6E6E68]">
                      {p.stack.slice(0, 3).join(" · ")}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Technical Stack & Education */}
          <div className="grid gap-8 border-t border-black/[0.08] pt-2 sm:grid-cols-2">
            <section className="space-y-2.5">
              <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#878780]">
                Core Stack
              </h2>
              <div className="space-y-1.5 text-xs">
                {profile.stack.map((g) => (
                  <div key={g.area}>
                    <span className="font-semibold text-[#111110]">{g.area}: </span>
                    <span className="text-[#575752]">{g.items.join(", ")}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#878780]">
                Education
              </h2>
              <div className="space-y-0.5 text-xs">
                {profile.education.degree && (
                  <div className="font-semibold text-[#111110]">{profile.education.degree}</div>
                )}
                {profile.education.school && (
                  <div className="text-[#575752]">{profile.education.school}</div>
                )}
                {profile.education.period && (
                  <div className="font-mono tabular text-[#878780]">{profile.education.period}</div>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
