"use client";

import Link from "next/link";
import { useState } from "react";
import type { CategoryVM, ProjectVM } from "@/lib/types";
import { Icon } from "./Icon";
import { PortfolioImage } from "./PortfolioImage";

interface ProjectsListViewProps {
  projects: ProjectVM[];
  projectCategories: CategoryVM[];
}

/**
 * Projects & Showcases — filtered by the admin-managed project categories.
 * Cards show the real uploaded cover image inside the specimen plate.
 */
export function ProjectsListView({ projects, projectCategories }: ProjectsListViewProps) {
  const [category, setCategory] = useState("all");

  const filtered =
    category === "all" ? projects : projects.filter((p) => p.categorySlug === category);

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 border-b border-black/[0.08] pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[#2563EB]">
            Selected Work
          </div>
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111110] sm:text-[1.75rem]">
            Projects &amp; Showcases
          </h2>
        </div>

        <div className="flex flex-wrap gap-4 border-b border-black/[0.08]">
          {projectCategories.map((cat) => {
            const active = category === cat.slug;
            return (
              <button
                className={`relative pb-1.5 font-mono text-xs transition ${
                  active ? "font-medium text-[#111110]" : "text-[#878780] hover:text-[#111110]"
                }`}
                key={cat.id}
                onClick={() => setCategory(cat.slug)}
                type="button"
              >
                {cat.title}{" "}
                <span className="tabular opacity-55">{String(cat.count).padStart(2, "0")}</span>
                {active && (
                  <span className="absolute -bottom-px left-0 right-0 h-[2px] bg-[#2563EB]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="divide-y divide-black/[0.08] animate-softFade" key={category}>
        {filtered.map((project) => (
          <Link
            className="group block space-y-5 py-8 first:pt-7"
            href={`/projects/${project.slug}`}
            key={project.id}
          >
            <div className="rounded-[18px] bg-[#EFEFEA] p-5 ring-1 ring-inset ring-black/[0.06] transition duration-300 ease-craft group-hover:bg-[#E8E8E2]">
              {project.coverImage?.url ? (
                <PortfolioImage
                  className="block aspect-[16/10] w-full rounded-[12px] object-cover"
                  fallbackAlt={project.title}
                  image={project.coverImage}
                />
              ) : (
                <div className="flex aspect-[16/10] w-full items-center justify-center rounded-[12px] bg-[#E7E7E1]">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#878780]">
                    {project.number || "—"}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs tabular text-[#878780]">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-[#2563EB]">{project.number}</span>
                  <span>·</span>
                  <span>{project.category}</span>
                  <span>·</span>
                  <span>{project.year}</span>
                </div>
                <span className="inline-flex items-center gap-1 font-medium text-[#111110] transition group-hover:text-[#2563EB]">
                  <span>Open Case Study</span>
                  <Icon
                    className="text-xs transition-transform duration-300 ease-craft group-hover:translate-x-1"
                    name="arrow-right"
                  />
                </span>
              </div>

              <h3 className="text-xl font-semibold leading-tight tracking-[-0.02em] text-[#111110] transition-colors group-hover:text-[#2563EB]">
                {project.title}{" "}
                <span className="font-normal text-[#6E6E68] transition-colors group-hover:text-[#2563EB]/75">
                  — {project.subtitle}
                </span>
              </h3>

              <p className="text-[14.5px] leading-relaxed text-pretty text-[#454540]">
                {project.summary}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="flex flex-wrap gap-5">
                  {project.metrics.map((m, idx) => (
                    <div
                      className={idx > 0 ? "border-l border-black/[0.08] pl-5" : ""}
                      key={m.label}
                    >
                      <div className="font-mono text-xs font-semibold tabular text-[#111110] sm:text-sm">
                        {m.value}
                      </div>
                      <div className="text-[11px] text-[#878780]">{m.label}</div>
                    </div>
                  ))}
                </div>

                <div className="font-mono text-[11px] text-[#6E6E68]">
                  {project.stack.join(" · ")}
                </div>
              </div>
            </div>
          </Link>
        ))}

        {filtered.length === 0 && (
          <div className="space-y-3 py-14 text-center">
            {projects.length === 0 ? (
              <>
                <div className="font-mono text-xs uppercase tracking-wider text-[#878780]">
                  No case studies published yet
                </div>
                <div className="font-mono text-xs text-[#B3B3AC]">
                  Add your first project from the admin (Content → Projects).
                </div>
              </>
            ) : (
              <div className="font-mono text-xs text-[#878780]">
                No projects in this category yet.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
