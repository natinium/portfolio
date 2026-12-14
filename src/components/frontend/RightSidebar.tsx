"use client";

import { usePathname, useRouter } from "next/navigation";
import type { CategoryVM } from "@/lib/types";
import { useUIStore } from "@/lib/ui-store";
import { Icon } from "./Icon";

interface RightSidebarProps {
  articleCategories: CategoryVM[];
  postsCount: number;
  projectsCount: number;
  stackCount: number;
}

/**
 * Sticky right rail of the index shell: live writeup search, the
 * admin-managed article categories with real counts, and the pages directory.
 */
export function RightSidebar({
  articleCategories,
  postsCount,
  projectsCount,
  stackCount,
}: RightSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const blogTag = useUIStore((s) => s.blogTag);
  const setBlogTag = useUIStore((s) => s.setBlogTag);
  const blogQuery = useUIStore((s) => s.blogQuery);
  const setBlogQuery = useUIStore((s) => s.setBlogQuery);
  const setCmdOpen = useUIStore((s) => s.setCmdOpen);

  const onHome = pathname === "/";

  const handleSearchChange = (value: string) => {
    setBlogQuery(value);
    if (value.trim() && !onHome) {
      router.push("/");
    }
  };

  const selectCategory = (slug: string) => {
    setBlogTag(slug);
    if (!onHome) {
      router.push("/");
    }
  };

  const pages = [
    {
      id: "home",
      label: "Technical Writeups",
      icon: "article",
      active: onHome,
      meta: String(postsCount).padStart(2, "0"),
      action: () => router.push("/"),
    },
    {
      id: "projects",
      label: "Projects & Showcases",
      icon: "stack",
      active: pathname.startsWith("/projects"),
      meta: String(projectsCount).padStart(2, "0"),
      action: () => router.push("/projects"),
    },
    {
      id: "stack",
      label: "Stack & Toolkit",
      icon: "cpu",
      active: pathname.startsWith("/stack"),
      meta: String(stackCount).padStart(2, "0"),
      action: () => router.push("/stack"),
    },
    {
      id: "contact",
      label: "Contact",
      icon: "envelope",
      active: pathname.startsWith("/contact"),
      action: () => router.push("/contact"),
    },
  ];

  return (
    <aside className="border-t border-black/[0.08] pb-10 pt-8 lg:sticky lg:top-0 lg:col-span-3 lg:max-h-[calc(100vh-5.5rem)] lg:self-start lg:overflow-y-auto lg:border-t-0 lg:pl-8 lg:pt-10 no-scrollbar">
      <div className="space-y-8">
        {/* Search Field at Top of Right Column */}
        <div>
          <label className="sr-only" htmlFor="right-search">
            Search technical writeups
          </label>
          <div className="relative">
            <Icon
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#878780]"
              name="magnifying-glass"
            />
            <input
              className="w-full rounded-[10px] border border-black/[0.12] bg-white py-2 pl-9 pr-12 font-mono text-base text-[#111110] transition placeholder-[#878780] focus:border-[#2563EB] focus:outline-none sm:text-xs"
              id="right-search"
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search writeups..."
              type="text"
              value={blogQuery}
            />
            {blogQuery ? (
              <button
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-[#878780] transition hover:text-[#111110]"
                onClick={() => setBlogQuery("")}
                type="button"
              >
                <Icon className="text-xs" name="x" />
              </button>
            ) : (
              <button
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-black/[0.1] bg-[#F9F9F8] px-1.5 py-0.5 font-mono text-[10px] text-[#878780] transition hover:text-[#111110]"
                onClick={() => setCmdOpen(true)}
                title="Command Palette"
                type="button"
              >
                ⌘K
              </button>
            )}
          </div>
        </div>

        {/* Article Categories */}
        <div>
          <div className="flex items-center justify-between border-b border-black/[0.08] pb-3">
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#6E6E68]">
              Categories
            </span>
            <span className="font-mono text-[11px] tabular text-[#878780]">
              {String(postsCount).padStart(2, "0")}
            </span>
          </div>

          <ul className="divide-y divide-black/[0.08]">
            {articleCategories.map((cat) => {
              const isActive = onHome && blogTag === cat.slug;
              return (
                <li key={cat.id}>
                  <button
                    className={`group flex w-full items-center justify-between gap-3 rounded-[8px] px-2.5 py-2.5 text-left transition-all duration-200 ease-craft ${
                      isActive
                        ? "-mx-2.5 bg-[#2563EB]/[0.06] font-medium text-[#2563EB]"
                        : "-mx-2.5 text-[#454540] hover:bg-black/[0.03] hover:text-[#111110]"
                    }`}
                    onClick={() => selectCategory(cat.slug)}
                    type="button"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className={`shrink-0 text-[15px] transition-colors duration-200 ${
                          isActive ? "text-[#2563EB]" : "text-[#878780] group-hover:text-[#111110]"
                        }`}
                        name={cat.icon}
                        weight={isActive ? "fill" : "regular"}
                      />
                      <span className="truncate text-[13.5px]">{cat.title}</span>
                    </span>

                    <span
                      className={`rounded-[5px] px-1.5 py-0.5 font-mono text-xs tabular transition-colors duration-200 ${
                        isActive
                          ? "bg-[#2563EB]/10 text-[#2563EB]"
                          : "text-[#878780] group-hover:text-[#111110]"
                      }`}
                    >
                      {String(cat.count).padStart(2, "0")}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Pages Directory */}
        <div>
          <div className="flex items-center justify-between border-b border-black/[0.08] pb-3">
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#6E6E68]">
              Pages
            </span>
          </div>

          <ul className="divide-y divide-black/[0.08]">
            {pages.map((page) => (
              <li key={page.id}>
                <button
                  className={`group flex w-full items-center justify-between gap-3 rounded-[8px] px-2.5 py-2.5 text-left transition-all duration-200 ease-craft ${
                    page.active
                      ? "-mx-2.5 bg-[#2563EB]/[0.06] font-medium text-[#2563EB]"
                      : "-mx-2.5 text-[#454540] hover:bg-black/[0.03] hover:text-[#111110]"
                  }`}
                  onClick={page.action}
                  type="button"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`text-[15px] transition-colors duration-200 ${
                        page.active ? "text-[#2563EB]" : "text-[#878780] group-hover:text-[#111110]"
                      }`}
                      name={page.icon}
                      weight={page.active ? "fill" : "regular"}
                    />
                    <span className="text-[13.5px]">{page.label}</span>
                  </span>
                  {page.meta ? (
                    <span className="font-mono text-xs tabular opacity-70">{page.meta}</span>
                  ) : (
                    <Icon className="text-xs opacity-60" name="arrow-right" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
