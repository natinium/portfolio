"use client";

import { useRouter } from "next/navigation";
import type { PostBrief, ProfileVM, ProjectBrief, ProjectVM } from "@/lib/types";
import { useUIStore } from "@/lib/ui-store";
import { ArticleFigure } from "./ArticleFigure";
import { CodeBlock } from "./CodeBlock";
import { Icon } from "./Icon";
import { MermaidDiagram } from "./MermaidDiagram";
import { PortfolioImage } from "./PortfolioImage";
import { ProjectMockup } from "./ProjectMockup";
import { SiteChrome } from "./SiteChrome";

interface ProjectViewProps {
  project: ProjectVM;
  allProjects: ProjectVM[];
  profile: ProfileVM;
  projectBriefs: ProjectBrief[];
  postBriefs: PostBrief[];
}

const scrollToSub = (id: string) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
};

export function ProjectView({
  project,
  allProjects,
  profile,
  projectBriefs,
  postBriefs,
}: ProjectViewProps) {
  const router = useRouter();
  const emailCopied = useUIStore((s) => s.emailCopied);
  const copyEmail = useUIStore((s) => s.copyEmail);

  const currentIndex = allProjects.findIndex((p) => p.slug === project.slug);
  const prevProject = allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length];
  const nextProject = allProjects[(currentIndex + 1) % allProjects.length];
  const caseStudy = project.caseStudy;

  return (
    <div className="min-h-screen bg-[#F9F9F8] pb-32 text-[#111110] animate-enter">
      {/* Top Page Breadcrumb Bar */}
      <header className="sticky top-0 z-30 border-b border-black/[0.08] bg-[#F9F9F8]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-5 font-mono text-xs sm:px-8">
          <div className="flex items-center gap-3">
            <button
              className="inline-flex items-center gap-1.5 text-[#575752] transition hover:text-[#111110]"
              onClick={() => router.push("/#work")}
              type="button"
            >
              <Icon name="arrow-left" />
              <span>All Work</span>
            </button>
            <span className="text-neutral-300">/</span>
            <span className="truncate font-medium text-[#111110]">{project.title}</span>
          </div>

          <div className="flex items-center gap-3 tabular text-[#6E6E68]">
            <span className="hidden sm:inline">{project.category}</span>
            <span className="hidden text-neutral-300 sm:inline">·</span>
            <span>{project.year}</span>
          </div>
        </div>
      </header>

      {/* Product Hero */}
      <section className="mx-auto max-w-5xl border-b border-black/[0.08] px-5 pb-12 pt-12 sm:px-8 sm:pt-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="font-mono text-xs font-medium tabular text-[#2563EB]">
            PROJECT {project.number} / {project.category.toUpperCase()}
          </div>
          <div className="flex items-center gap-3 font-mono text-xs">
            {project.repoUrl && (
              <a
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-black/[0.12] bg-white px-3 py-1.5 transition hover:border-black/35"
                href={project.repoUrl}
                rel="noreferrer"
                target={project.repoUrl.startsWith("http") ? "_blank" : undefined}
              >
                <Icon name="github-logo" />
                <span>Source</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#111110] px-3 py-1.5 text-white transition hover:bg-[#2563EB]"
                href={project.liveUrl}
                rel="noreferrer"
                target={project.liveUrl.startsWith("http") ? "_blank" : undefined}
              >
                <span>Live Demo</span>
                <Icon name="arrow-up-right" />
              </a>
            )}
          </div>
        </div>

        <h1 className="text-balance text-3xl font-semibold leading-[1.06] tracking-[-0.03em] sm:text-5xl">
          {project.title}
        </h1>
        <p className="mt-2.5 max-w-2xl text-lg text-pretty text-[#575752] sm:text-xl">
          {project.subtitle}
        </p>

        {/* Full-Width Gallery Specimen Plate */}
        <div className="mt-10 rounded-[24px] bg-[#EFEFEA] p-6 ring-1 ring-inset ring-black/[0.06] sm:p-10">
          {project.coverImage?.url ? (
            <PortfolioImage
              className="w-full rounded-[12px] object-cover"
              fallbackAlt={project.title}
              image={project.coverImage}
            />
          ) : (
            <ProjectMockup type={project.mockupType} />
          )}
        </div>

        {/* Metadata Spec Sheet */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-black/[0.08] pt-8 font-mono text-xs sm:grid-cols-4">
          <div>
            <div className="mb-1 text-[#878780]">Role</div>
            <div className="font-medium text-[#111110]">{project.role}</div>
          </div>
          <div>
            <div className="mb-1 text-[#878780]">Timeline</div>
            <div className="font-medium tabular text-[#111110]">{project.timeline}</div>
          </div>
          <div>
            <div className="mb-1 text-[#878780]">Platform</div>
            <div className="font-medium text-[#111110]">{project.platform}</div>
          </div>
          <div>
            <div className="mb-1 text-[#878780]">Stack</div>
            <div className="font-medium text-[#111110]">{project.stack.join(" · ")}</div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      {project.metrics.length > 0 && (
        <section className="mx-auto max-w-5xl border-b border-black/[0.08] px-5 sm:px-8">
          <div className="grid grid-cols-3 divide-x divide-black/[0.08] py-7">
            {project.metrics.map((m, idx) => (
              <div className={idx > 0 ? "pl-5 sm:pl-8" : ""} key={m.label}>
                <div className="font-mono text-xl font-semibold tabular text-[#111110] sm:text-3xl">
                  {m.value}
                </div>
                <div className="mt-1 text-xs text-[#6E6E68]">{m.label}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sticky Index + Engineering Case Study Deep Dive */}
      <main className="mx-auto grid max-w-5xl gap-12 border-b border-black/[0.08] px-5 py-14 sm:px-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="space-y-5 lg:sticky lg:top-24">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#878780]">
              On this page
            </div>
            <ul className="space-y-2 border-l border-black/[0.08] pl-3.5 font-mono text-xs text-[#575752]">
              <li>
                <button
                  className="text-left transition hover:text-[#2563EB]"
                  onClick={() => scrollToSub("proj-problem")}
                  type="button"
                >
                  01. The Problem
                </button>
              </li>
              <li>
                <button
                  className="text-left transition hover:text-[#2563EB]"
                  onClick={() => scrollToSub("proj-arch")}
                  type="button"
                >
                  02. Architecture
                </button>
              </li>
              <li>
                <button
                  className="text-left transition hover:text-[#2563EB]"
                  onClick={() => scrollToSub("proj-impl")}
                  type="button"
                >
                  03. Implementation
                </button>
              </li>
              <li>
                <button
                  className="text-left transition hover:text-[#2563EB]"
                  onClick={() => scrollToSub("proj-outcome")}
                  type="button"
                >
                  04. Highlights & Impact
                </button>
              </li>
            </ul>

            <div className="border-t border-black/[0.08] pt-4">
              <button
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[#2563EB] hover:underline"
                onClick={() => copyEmail(profile.email)}
                type="button"
              >
                <Icon name={emailCopied ? "check" : "envelope"} />
                <span>{emailCopied ? "Email copied" : "Discuss similar build"}</span>
              </button>
            </div>
          </div>
        </aside>

        <div className="space-y-12 text-[16px] leading-[1.72] text-[#262623] text-pretty lg:col-span-9">
          {caseStudy?.problem && (
            <section className="scroll-mt-24 space-y-3" id="proj-problem">
              <div className="font-mono text-xs font-medium text-[#2563EB]">01 / PROBLEM</div>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111110]">
                Why standard patterns broke down
              </h2>
              <p>{caseStudy.problem}</p>
            </section>
          )}

          {caseStudy?.architecture && (
            <section className="scroll-mt-24 space-y-5" id="proj-arch">
              <div className="font-mono text-xs font-medium text-[#2563EB]">
                02 / SYSTEM ARCHITECTURE
              </div>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111110]">
                Data flow & resilience boundaries
              </h2>
              <p>{caseStudy.architecture}</p>
              {caseStudy.mermaid && (
                <MermaidDiagram
                  caption={`System flow for ${project.title}`}
                  code={caseStudy.mermaid}
                />
              )}
            </section>
          )}

          {(caseStudy?.codeSnippet || caseStudy?.figure) && (
            <section className="scroll-mt-24 space-y-5" id="proj-impl">
              <div className="font-mono text-xs font-medium text-[#2563EB]">
                03 / IMPLEMENTATION
              </div>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111110]">
                Core technical artifact
              </h2>
              {caseStudy?.codeSnippet && (
                <CodeBlock
                  code={caseStudy.codeSnippet.code}
                  filename={caseStudy.codeSnippet.filename}
                  lang={caseStudy.codeSnippet.lang}
                />
              )}
              {caseStudy?.figure && (
                <ArticleFigure
                  alt={caseStudy.figure.alt}
                  caption={caseStudy.figure.caption}
                  image={caseStudy.figure.image}
                  preset={caseStudy.figure.preset}
                />
              )}
            </section>
          )}

          {caseStudy && (caseStudy.highlights.length > 0 || caseStudy.outcome) && (
            <section className="scroll-mt-24 space-y-5" id="proj-outcome">
              <div className="font-mono text-xs font-medium text-[#2563EB]">04 / OUTCOME</div>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111110]">
                Key highlights & production impact
              </h2>
              {caseStudy.highlights.length > 0 && (
                <ul className="space-y-2.5">
                  {caseStudy.highlights.map((item, idx) => (
                    <li className="flex items-start gap-3" key={idx}>
                      <span className="mt-1.5 font-mono text-xs text-[#2563EB]">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
              {caseStudy.outcome && (
                <blockquote className="border-l-2 border-[#2563EB] py-1.5 pl-4 text-[15px] font-medium text-[#111110]">
                  {caseStudy.outcome}
                </blockquote>
              )}
            </section>
          )}
        </div>
      </main>

      {/* Next / Previous Project Footer Switcher */}
      <footer className="mx-auto max-w-5xl px-5 pt-10 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <button
            className="group rounded-[16px] border border-black/[0.08] bg-white p-5 text-left transition hover:border-[#2563EB]"
            onClick={() => router.push(`/projects/${prevProject.slug}`)}
            type="button"
          >
            <div className="mb-1 font-mono text-[11px] text-[#878780]">← Previous Case Study</div>
            <div className="text-lg font-semibold text-[#111110] transition group-hover:text-[#2563EB]">
              {prevProject.title}
            </div>
            <div className="mt-0.5 text-xs text-[#575752]">{prevProject.subtitle}</div>
          </button>

          <button
            className="group rounded-[16px] border border-black/[0.08] bg-white p-5 text-right transition hover:border-[#2563EB]"
            onClick={() => router.push(`/projects/${nextProject.slug}`)}
            type="button"
          >
            <div className="mb-1 font-mono text-[11px] text-[#878780]">Next Case Study →</div>
            <div className="text-lg font-semibold text-[#111110] transition group-hover:text-[#2563EB]">
              {nextProject.title}
            </div>
            <div className="mt-0.5 text-xs text-[#575752]">{nextProject.subtitle}</div>
          </button>
        </div>
      </footer>

      <SiteChrome
        email={profile.email}
        initials={profile.initials}
        posts={postBriefs}
        projects={projectBriefs}
        routeView="project"
      />
    </div>
  );
}
