"use client";

import { useEffect, useRef, useState } from "react";
import type { PostBrief, ProjectBrief } from "@/lib/types";
import type { DockNavItem } from "./BottomDockNavbar";
import { Icon } from "./Icon";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  items: DockNavItem[];
  projects: ProjectBrief[];
  posts: PostBrief[];
  email: string;
  cvActive: boolean;
  onNavigate: (id: string) => void;
  onOpenProject: (slug: string) => void;
  onOpenPost: (slug: string) => void;
  onOpenCV: () => void;
  onCopyEmail: () => void;
}

export function CommandPalette({
  open,
  onClose,
  items,
  projects,
  posts,
  email,
  cvActive,
  onNavigate,
  onOpenProject,
  onOpenPost,
  onOpenCV,
  onCopyEmail,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matchedPages = items.filter((s) => s.label.toLowerCase().includes(q));
  const matchedProjects = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.subtitle.toLowerCase().includes(q) ||
      p.stack.some((t) => t.toLowerCase().includes(q)),
  );
  const matchedPosts = posts.filter(
    (p) => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q),
  );

  return (
    <div
      aria-modal="true"
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/45 p-4 pt-[14vh] backdrop-blur-[3px]"
      onClick={onClose}
      role="dialog"
    >
      <div
        className="w-full max-w-lg animate-softFade overflow-hidden rounded-[18px] border border-white/10 bg-[#141413] text-neutral-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-white/[0.08] px-4 py-3">
          <Icon className="text-sm text-neutral-400" name="magnifying-glass" />
          <input
            className="w-full bg-transparent text-base text-white placeholder-neutral-500 focus:outline-none sm:text-sm"
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Open article, project page, CV, or section..."
            ref={inputRef}
            type="text"
            value={query}
          />
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-neutral-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-[55vh] space-y-3 overflow-y-auto p-2 text-sm">
          {matchedPosts.length > 0 && (
            <div>
              <div className="px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                Technical Article Pages
              </div>
              {matchedPosts.map((p) => (
                <button
                  className="flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-left transition hover:bg-white/[0.08]"
                  key={p.slug}
                  onClick={() => {
                    onOpenPost(p.slug);
                    onClose();
                  }}
                  type="button"
                >
                  <span className="truncate text-neutral-200">{p.title}</span>
                  <span className="shrink-0 font-mono text-xs tabular text-neutral-500">
                    {p.readTime}
                  </span>
                </button>
              ))}
            </div>
          )}

          {matchedProjects.length > 0 && (
            <div>
              <div className="px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                Case Study Pages
              </div>
              {matchedProjects.map((p) => (
                <button
                  className="flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-left transition hover:bg-white/[0.08]"
                  key={p.slug}
                  onClick={() => {
                    onOpenProject(p.slug);
                    onClose();
                  }}
                  type="button"
                >
                  <span className="font-medium text-neutral-100">{p.title}</span>
                  <span className="font-mono text-xs text-neutral-400">{p.category}</span>
                </button>
              ))}
            </div>
          )}

          {matchedPages.length > 0 && (
            <div>
              <div className="px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                Views
              </div>
              {matchedPages.map((s) => (
                <button
                  className="flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-left transition hover:bg-white/[0.08]"
                  key={s.id}
                  onClick={() => {
                    onNavigate(s.id);
                    onClose();
                  }}
                  type="button"
                >
                  <span className="flex items-center gap-2.5 text-neutral-200">
                    <Icon className="text-neutral-400" name={s.icon} />
                    <span>{s.label}</span>
                  </span>
                  <Icon className="text-xs text-neutral-500" name="arrow-right" />
                </button>
              ))}
            </div>
          )}

          <div className="space-y-0.5 border-t border-white/[0.08] pt-1">
            <button
              className="flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-left transition hover:bg-white/[0.08]"
              onClick={() => {
                onOpenCV();
                onClose();
              }}
              type="button"
            >
              <span className="flex items-center gap-2.5 text-neutral-200">
                <Icon className="text-[#60A5FA]" name="file-text" />
                <span>Open CV / Printable Resume</span>
              </span>
              <span
                className={`font-mono text-xs tabular ${cvActive ? "text-[#2563EB]" : "text-neutral-400"}`}
              >
                PDF
              </span>
            </button>

            <button
              className="flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-left transition hover:bg-white/[0.08]"
              onClick={() => {
                onCopyEmail();
                onClose();
              }}
              type="button"
            >
              <span className="flex items-center gap-2.5 text-neutral-200">
                <Icon className="text-[#60A5FA]" name="copy" />
                <span>Copy email address</span>
              </span>
              <span className="font-mono text-xs text-neutral-400">{email}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
