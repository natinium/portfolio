"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import type { PostBlockVM, PostVM, ProfileVM } from "@/lib/types";
import { ArticleFigure } from "./ArticleFigure";
import { CodeBlock } from "./CodeBlock";
import { Icon } from "./Icon";
import { InlineRichText } from "./InlineRichText";
import { MermaidDiagram } from "./MermaidDiagram";

interface ArticleViewProps {
  post: PostVM;
  allPosts: PostVM[];
  profile: ProfileVM;
}

function formatDate(iso: string) {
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

function AuthorAvatar({ profile }: { profile: ProfileVM }) {
  const [errored, setErrored] = useState(false);
  if (profile.avatar?.url && !errored) {
    return (
      <img
        alt={profile.avatar.alt || profile.name}
        className="h-8 w-8 rounded-full object-cover ring-1 ring-black/[0.1]"
        onError={() => setErrored(true)}
        src={profile.avatar.url}
      />
    );
  }
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111110] font-mono text-[11px] font-semibold text-white">
      {profile.initials}
    </span>
  );
}

export function ArticleView({ post, allPosts, profile }: ArticleViewProps) {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [mounted, setMounted] = useState(false);

  const currentIndex = allPosts.findIndex((p) => p.slug === post.slug);
  const prevPost = allPosts[(currentIndex - 1 + allPosts.length) % allPosts.length];
  const nextPost = allPosts[(currentIndex + 1) % allPosts.length];

  // Auto-extract headings for the sticky Table of Contents
  const headings = useMemo(() => {
    return post.content
      .map((b, i) => ({ ...b, idx: i }))
      .filter((b) => b.type === "h2")
      .map((b) => ({
        id: `sec-${b.idx}`,
        text: (b as { text: string }).text,
      }));
  }, [post]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reading progress hairline listener
  useEffect(() => {
    const updateProgress = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setProgress(100);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
    return () => window.removeEventListener("scroll", updateProgress);
  }, []);

  const handleShareLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const renderBlock = (block: PostBlockVM, idx: number) => {
    switch (block.type) {
      case "h2":
        return (
          <h2
            className="scroll-mt-24 pt-4 text-xl font-semibold tracking-[-0.02em] text-[#111110] sm:text-2xl"
            id={`sec-${idx}`}
            key={idx}
          >
            {block.text}
          </h2>
        );
      case "code":
        return (
          <CodeBlock code={block.code} filename={block.filename} key={idx} lang={block.lang} />
        );
      case "mermaid":
        return <MermaidDiagram caption={block.caption} code={block.code} key={idx} />;
      case "figure":
        return (
          <ArticleFigure alt={block.alt} caption={block.caption} image={block.image} key={idx} />
        );
      case "callout":
        return (
          <blockquote
            className="border-l-2 border-[#2563EB] py-1.5 pl-4 text-[15px] font-medium text-[#111110]"
            key={idx}
          >
            <InlineRichText text={block.text} />
          </blockquote>
        );
      case "table":
        return (
          <div
            className="overflow-x-auto rounded-[12px] border border-black/[0.08] bg-white"
            key={idx}
          >
            <table className="w-full text-left font-mono text-xs tabular">
              <thead className="border-b border-black/[0.08] bg-[#F5F5F2] text-[#6E6E68]">
                <tr>
                  {block.headers.map((h) => (
                    <th className="px-4 py-3 font-medium" key={h}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06]">
                {block.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td
                        className={`px-4 py-3 ${
                          cIdx === 0 ? "font-medium text-[#111110]" : "text-[#575752]"
                        }`}
                        key={cIdx}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      default:
        return (
          <p key={idx}>
            <InlineRichText text={block.text} />
          </p>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F9F8] pb-32 text-[#111110] animate-pageReveal">
      {/* 2px Top Reading Progress Hairline — portaled so the page reveal
          transform can never re-anchor it */}
      {mounted &&
        createPortal(
          <div className="no-print fixed left-0 right-0 top-0 z-50 h-[2px] bg-black/[0.06]">
            <div
              className="h-full bg-[#2563EB] transition-[width] duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>,
          document.body,
        )}

      {/* Sticky Article Breadcrumb Header */}
      <header className="no-print sticky top-0 z-30 border-b border-black/[0.08] bg-[#F9F9F8]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-5 font-mono text-xs sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              className="inline-flex shrink-0 items-center gap-1.5 text-[#575752] transition hover:text-[#111110]"
              onClick={() => router.push("/")}
              type="button"
            >
              <Icon name="arrow-left" />
              <span>All Writeups</span>
            </button>
            <span className="shrink-0 text-neutral-300">/</span>
            <span className="truncate font-medium text-[#111110]">{post.title}</span>
          </div>

          <button
            className="inline-flex shrink-0 items-center gap-1.5 text-[#575752] transition hover:text-[#2563EB]"
            onClick={handleShareLink}
            type="button"
          >
            <Icon name={copiedLink ? "check" : "link"} />
            <span className="hidden sm:inline">{copiedLink ? "Link copied" : "Share"}</span>
          </button>
        </div>
      </header>

      {/* Article Header */}
      <section className="border-b border-black/[0.08] px-5 pb-10 pt-12 sm:px-8 sm:pt-16">
        <div className="mx-auto max-w-5xl">
          <div className="mb-5 flex flex-wrap items-center gap-3 font-mono text-xs tabular text-[#6E6E68]">
            <span className="font-medium text-[#2563EB]">{post.category}</span>
            <span className="text-neutral-300">·</span>
            <span>{formatDate(post.date)}</span>
            {post.readTime && (
              <>
                <span className="text-neutral-300">·</span>
                <span>{post.readTime} read</span>
              </>
            )}
          </div>

          <h1 className="max-w-4xl text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-5xl">
            {post.title}
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-pretty text-[#575752]">
            {post.excerpt}
          </p>

          <div className="mt-8 flex items-center justify-between border-t border-black/[0.08] pt-6 font-mono text-xs">
            <div className="flex items-center gap-3">
              <AuthorAvatar profile={profile} />
              <div>
                <div className="font-medium text-[#111110]">{profile.name}</div>
                <div className="text-[#878780]">{profile.role}</div>
              </div>
            </div>
            <div className="hidden tabular text-[#878780] sm:block">
              {Math.round(progress)}% read
            </div>
          </div>
        </div>
      </section>

      {/* Article Body + Sticky Table of Contents */}
      <main className="mx-auto grid max-w-5xl gap-12 border-b border-black/[0.08] px-5 py-12 sm:px-8 lg:grid-cols-12">
        {/* Sticky Left TOC */}
        <aside className="no-print lg:col-span-3">
          <div className="space-y-4 lg:sticky lg:top-24">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#878780]">
              Contents
            </div>
            {headings.length > 0 && (
              <ul className="space-y-2.5 border-l border-black/[0.08] pl-3.5 font-mono text-xs text-[#575752]">
                {headings.map((h) => (
                  <li key={h.id}>
                    <button
                      className="text-left leading-snug transition hover:text-[#2563EB]"
                      onClick={() => {
                        const el = document.getElementById(h.id);
                        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      type="button"
                    >
                      {h.text}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        {/* Prose Column */}
        <article className="max-w-[68ch] space-y-6 text-[16px] leading-[1.75] text-[#262623] text-pretty lg:col-span-9">
          {post.content.map(renderBlock)}
        </article>
      </main>

      {/* Continue Reading Navigation */}
      <footer className="no-print mx-auto max-w-5xl px-5 pt-10 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            className="group block rounded-[16px] border border-black/[0.08] bg-white p-5 text-left transition hover:border-[#2563EB]"
            href={`/articles/${prevPost.slug}`}
          >
            <div className="mb-1 font-mono text-[11px] text-[#878780]">← Previous Writeup</div>
            <div className="text-base font-medium text-[#111110] transition group-hover:text-[#2563EB]">
              {prevPost.title}
            </div>
            <div className="mt-1 font-mono text-[11px] text-[#6E6E68]">
              {prevPost.category} · {prevPost.readTime}
            </div>
          </Link>

          <Link
            className="group block rounded-[16px] border border-black/[0.08] bg-white p-5 text-right transition hover:border-[#2563EB]"
            href={`/articles/${nextPost.slug}`}
          >
            <div className="mb-1 font-mono text-[11px] text-[#878780]">Next Writeup →</div>
            <div className="text-base font-medium text-[#111110] transition group-hover:text-[#2563EB]">
              {nextPost.title}
            </div>
            <div className="mt-1 font-mono text-[11px] text-[#6E6E68]">
              {nextPost.category} · {nextPost.readTime}
            </div>
          </Link>
        </div>
      </footer>
    </div>
  );
}
