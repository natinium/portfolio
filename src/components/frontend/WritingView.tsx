"use client";

import Link from "next/link";
import type { CategoryVM, PostVM, ProfileVM } from "@/lib/types";
import { useUIStore } from "@/lib/ui-store";
import { Icon } from "./Icon";
import { PortfolioImage } from "./PortfolioImage";

interface WritingViewProps {
  posts: PostVM[];
  articleCategories: CategoryVM[];
  profile: ProfileVM;
  projectsCount: number;
}

/**
 * The Writing ledger — the home view of the portfolio. Articles are real
 * documents from the posts collection, filtered by the admin-managed
 * category taxonomy and the shared writeup search state.
 */
export function WritingView({
  posts,
  articleCategories,
  profile,
  projectsCount,
}: WritingViewProps) {
  const blogTag = useUIStore((s) => s.blogTag);
  const setBlogTag = useUIStore((s) => s.setBlogTag);
  const blogQuery = useUIStore((s) => s.blogQuery);
  const setBlogQuery = useUIStore((s) => s.setBlogQuery);
  const resetWriteupFilters = useUIStore((s) => s.resetWriteupFilters);

  const filteredPosts = posts.filter((p) => {
    const matchesTag = blogTag === "all" || p.categorySlug === blogTag;
    const q = blogQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.excerpt.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return matchesTag && matchesSearch;
  });

  const filtersActive = blogTag !== "all" || blogQuery.trim() !== "";

  return (
    <div>
      <div className="flex items-end justify-between gap-4 border-b border-black/[0.08] pb-6">
        <div>
          <div className="mb-1 font-mono text-[11px] uppercase tracking-wider text-[#6E6E68]">
            {profile.writingEyebrow}
          </div>
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111110] sm:text-[1.75rem]">
            {profile.writingTitle}
          </h2>
        </div>

        <span className="font-mono text-xs tabular text-[#878780]">
          {String(filteredPosts.length).padStart(2, "0")} / {String(posts.length).padStart(2, "0")}
        </span>
      </div>

      {/* Mobile-only search & category chips (Desktop uses Right Sidebar) */}
      <div className="space-y-3 border-b border-black/[0.08] py-4 lg:hidden">
        <div className="relative w-full">
          <Icon
            className="absolute left-0 top-1/2 -translate-y-1/2 text-sm text-[#878780]"
            name="magnifying-glass"
          />
          <input
            className="w-full border-b border-black/[0.15] bg-transparent py-1.5 pl-6 pr-6 font-mono text-base text-[#111110] transition placeholder-[#878780] focus:border-[#2563EB] focus:outline-none"
            onChange={(e) => setBlogQuery(e.target.value)}
            placeholder={profile.writingSearchPlaceholder}
            type="text"
            value={blogQuery}
          />
          {blogQuery && (
            <button
              aria-label="Clear search"
              className="absolute right-0 top-1/2 -translate-y-1/2 text-[#878780]"
              onClick={() => setBlogQuery("")}
              type="button"
            >
              <Icon className="text-xs" name="x" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {articleCategories.map((cat) => {
            const active = blogTag === cat.slug;
            return (
              <button
                className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 font-mono text-xs tabular transition ${
                  active
                    ? "border-[#2563EB] bg-[#2563EB]/10 font-medium text-[#2563EB]"
                    : "border-black/[0.1] bg-white text-[#575752]"
                }`}
                key={cat.id}
                onClick={() => setBlogTag(cat.slug)}
                type="button"
              >
                <Icon className="text-xs" name={cat.icon} />
                <span>{cat.title}</span>
                <span className="opacity-60">{String(cat.count).padStart(2, "0")}</span>
              </button>
            );
          })}
        </div>
      </div>

      {filtersActive && (
        <div className="flex items-center justify-between border-b border-black/[0.08] py-3 font-mono text-xs text-[#575752]">
          <span className="truncate">
            {blogTag !== "all" && (
              <>
                Category:{" "}
                <strong className="font-medium text-[#2563EB]">
                  {articleCategories.find((c) => c.slug === blogTag)?.title ?? blogTag}
                </strong>
              </>
            )}
            {blogTag !== "all" && blogQuery.trim() && " · "}
            {blogQuery.trim() && (
              <>
                Query:{" "}
                <strong className="font-medium text-[#111110]">&ldquo;{blogQuery}&rdquo;</strong>
              </>
            )}
          </span>
          <button
            className="ml-3 shrink-0 text-[#878780] transition hover:text-[#111110]"
            onClick={resetWriteupFilters}
            type="button"
          >
            Reset ×
          </button>
        </div>
      )}

      {/* Article cards with right-side cover images */}
      <div
        className="divide-y divide-black/[0.08] border-b border-black/[0.08] animate-softFade group/list"
        key={`${blogTag}-${blogQuery}`}
      >
        {filteredPosts.map((post) => (
          <Link
            className="group/row block py-6 transition-opacity duration-300 ease-craft group-hover/list:opacity-45 hover:!opacity-100 sm:flex sm:items-center sm:justify-between sm:gap-5"
            href={`/articles/${post.slug}`}
            key={post.id}
          >
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2 font-mono text-[11px] tabular text-[#878780]">
                <span className="font-medium text-[#2563EB]">{post.category}</span>
                <span>·</span>
                <span>{formatShortDate(post.date)}</span>
                {post.readTime && (
                  <>
                    <span>·</span>
                    <span>{post.readTime}</span>
                  </>
                )}
              </div>

              <h3 className="text-[17px] font-medium leading-snug tracking-[-0.015em] text-[#111110] transition-colors group-hover/row:text-[#2563EB] sm:text-[18px]">
                {post.title}
              </h3>

              <p className="line-clamp-2 text-[13.5px] leading-relaxed text-pretty text-[#575752]">
                {post.excerpt}
              </p>

              <div className="inline-flex items-center gap-1 pt-0.5 font-mono text-[11px] text-[#878780] transition-colors group-hover/row:text-[#2563EB]">
                <span>Read article</span>
                <Icon
                  className="transition-transform duration-300 ease-craft group-hover/row:translate-x-1"
                  name="arrow-right"
                />
              </div>
            </div>

            <div className="w-full shrink-0 sm:w-40 md:w-44">
              <div className="overflow-hidden rounded-[10px] bg-[#131312] shadow-[0_6px_18px_-6px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.1]">
                {post.coverImage?.url ? (
                  <PortfolioImage
                    className="block aspect-[16/10] w-full object-cover transition-transform duration-500 ease-craft group-hover/row:scale-[1.03]"
                    fallbackAlt={post.title}
                    image={post.coverImage}
                  />
                ) : (
                  <div className="flex aspect-[16/10] w-full items-center justify-center bg-[#1B1B19]">
                    <Icon className="text-xl text-[#4A4A46]" name="article" />
                  </div>
                )}
              </div>
            </div>
          </Link>
        ))}

        {filteredPosts.length === 0 && (
          <div className="space-y-3 py-14 text-center">
            {posts.length === 0 ? (
              <>
                <div className="font-mono text-xs text-[#878780]">No writeups published yet.</div>
                <div className="font-mono text-xs text-[#B3B3AC]">
                  Add your first article from the admin (Content → Posts).
                </div>
              </>
            ) : (
              <>
                <div className="font-mono text-xs text-[#878780]">
                  No writeups match your current filter.
                </div>
                <button
                  className="rounded-[8px] border border-black/[0.12] bg-white px-3.5 py-1.5 font-mono text-xs text-[#111110] transition hover:border-[#2563EB]"
                  onClick={resetWriteupFilters}
                  type="button"
                >
                  Clear search &amp; filters
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-6 font-mono text-xs tabular text-[#878780]">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <Link
          className="inline-flex items-center gap-1 text-[#111110] transition hover:text-[#2563EB]"
          href="/projects"
        >
          <span>View Projects ({projectsCount})</span>
          <Icon name="arrow-right" />
        </Link>
      </div>
    </div>
  );
}

function formatShortDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}
