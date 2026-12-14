"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { PostBrief, ProjectBrief } from "@/lib/types";
import { useUIStore } from "@/lib/ui-store";
import { BottomDockNavbar, type DockNavItem } from "./BottomDockNavbar";
import { CommandPalette } from "./CommandPalette";

export const NAV_ITEMS: DockNavItem[] = [
  { id: "home", label: "Writing", icon: "article" },
  { id: "projects", label: "Projects", icon: "stack" },
  { id: "stack", label: "Stack", icon: "cpu" },
  { id: "contact", label: "Contact", icon: "envelope" },
];

interface SiteChromeProps {
  initials: string;
  email: string;
  cvUrl: string | null;
  projects: ProjectBrief[];
  posts: PostBrief[];
}

/**
 * Floating bottom dock + ⌘K command palette, shared by every page.
 * Rendered from the root layout (never inside a page wrapper), so the dock
 * stays pinned to the viewport on every route. Active state is derived from
 * the pathname.
 */
export function SiteChrome({ initials, email, cvUrl, projects, posts }: SiteChromeProps) {
  const router = useRouter();
  const pathname = usePathname();
  const cmdOpen = useUIStore((s) => s.cmdOpen);
  const setCmdOpen = useUIStore((s) => s.setCmdOpen);
  const emailCopied = useUIStore((s) => s.emailCopied);
  const copyEmail = useUIStore((s) => s.copyEmail);
  const [routeView, setRouteView] = useState<
    "home" | "projects" | "project" | "article" | "stack" | "contact" | "cv"
  >("home");

  // Keep the dock highlight in sync with the current route.
  useEffect(() => {
    if (pathname === "/projects") {
      setRouteView("projects");
    } else if (pathname.startsWith("/projects")) {
      setRouteView("project");
    } else if (pathname.startsWith("/articles")) {
      setRouteView("article");
    } else if (pathname.startsWith("/stack")) {
      setRouteView("stack");
    } else if (pathname.startsWith("/contact")) {
      setRouteView("contact");
    } else if (pathname.startsWith("/cv")) {
      setRouteView("cv");
    } else {
      setRouteView("home");
    }
  }, [pathname]);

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

  const navigateToPage = (pageId: string) => {
    if (pageId === "home") {
      if (pathname === "/") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        router.push("/");
      }
      return;
    }
    const target = `/${pageId}`;
    if (pathname === target) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push(target);
    }
  };

  const openCV = () => {
    if (cvUrl) {
      window.open(cvUrl, "_blank", "noopener,noreferrer");
    } else {
      router.push("/cv");
    }
  };

  return (
    <>
      <BottomDockNavbar
        cvActive={routeView === "cv"}
        emailCopied={emailCopied}
        initials={initials}
        items={NAV_ITEMS}
        onCopyEmail={() => copyEmail(email)}
        onNavigate={navigateToPage}
        onOpenCmd={() => setCmdOpen(true)}
        onOpenCV={openCV}
        routeView={routeView}
      />
      <CommandPalette
        cvActive={routeView === "cv"}
        email={email}
        items={NAV_ITEMS}
        onClose={() => setCmdOpen(false)}
        onCopyEmail={() => copyEmail(email)}
        onNavigate={navigateToPage}
        onOpenCV={openCV}
        onOpenPost={(slug) => router.push(`/articles/${slug}`)}
        onOpenProject={(slug) => router.push(`/projects/${slug}`)}
        open={cmdOpen}
        posts={posts}
        projects={projects}
      />
    </>
  );
}
