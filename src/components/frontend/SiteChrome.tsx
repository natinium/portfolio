"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { PostBrief, ProjectBrief } from "@/lib/types";
import { useUIStore } from "@/lib/ui-store";
import { BottomDockNavbar, type DockNavItem } from "./BottomDockNavbar";
import { CommandPalette } from "./CommandPalette";

export const NAV_ITEMS: DockNavItem[] = [
  { id: "overview", label: "Overview", icon: "house" },
  { id: "work", label: "Work", icon: "stack" },
  { id: "writing", label: "Writing", icon: "article" },
  { id: "about", label: "Stack", icon: "cpu" },
  { id: "contact", label: "Contact", icon: "envelope" },
];

interface SiteChromeProps {
  initials: string;
  email: string;
  projects: ProjectBrief[];
  posts: PostBrief[];
}

/**
 * Floating bottom dock + ⌘K command palette, shared by every page.
 * Rendered from the root layout (never inside a page wrapper), so the dock
 * stays pinned to the viewport on every route. Scroll-spy runs on the home
 * route; subpages highlight their parent section, derived from the pathname.
 */
export function SiteChrome({ initials, email, projects, posts }: SiteChromeProps) {
  const router = useRouter();
  const pathname = usePathname();
  const routeView: "home" | "project" | "article" = pathname.startsWith("/projects")
    ? "project"
    : pathname.startsWith("/articles")
      ? "article"
      : "home";
  const cmdOpen = useUIStore((s) => s.cmdOpen);
  const setCmdOpen = useUIStore((s) => s.setCmdOpen);
  const emailCopied = useUIStore((s) => s.emailCopied);
  const copyEmail = useUIStore((s) => s.copyEmail);
  const [activeSection, setActiveSection] = useState("overview");

  // Global shortcuts: Cmd/Ctrl + K opens Command Palette, Esc closes it
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen(!useUIStore.getState().cmdOpen);
        return;
      }
      if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setCmdOpen]);

  // Scroll-spy on home view; derive section from route on subpages
  useEffect(() => {
    if (routeView === "project") {
      setActiveSection("work");
      return;
    }
    if (routeView === "article") {
      setActiveSection("writing");
      return;
    }
    if (pathname !== "/") {
      return;
    }

    const sectionIds = NAV_ITEMS.map((item) => item.id);

    const onScroll = () => {
      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom < 80) {
        setActiveSection("contact");
        return;
      }

      let current = "overview";
      const triggerPoint = window.innerHeight * 0.35;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= triggerPoint) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [routeView, pathname]);

  const navigateToHomeSection = (sectionId: string) => {
    if (routeView !== "home") {
      router.push(`/#${sectionId}`);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <BottomDockNavbar
        activeSection={activeSection}
        emailCopied={emailCopied}
        initials={initials}
        items={NAV_ITEMS}
        onCopyEmail={() => copyEmail(email)}
        onNavigate={navigateToHomeSection}
        onOpenCmd={() => setCmdOpen(true)}
        routeView={routeView}
      />
      <CommandPalette
        email={email}
        items={NAV_ITEMS}
        onClose={() => setCmdOpen(false)}
        onCopyEmail={() => copyEmail(email)}
        onNavigate={navigateToHomeSection}
        onOpenPost={(slug) => router.push(`/articles/${slug}`)}
        onOpenProject={(slug) => router.push(`/projects/${slug}`)}
        open={cmdOpen}
        posts={posts}
        projects={projects}
      />
    </>
  );
}
