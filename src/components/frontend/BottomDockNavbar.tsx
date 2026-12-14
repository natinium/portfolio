"use client";

import { useState } from "react";
import { Icon } from "./Icon";

export interface DockNavItem {
  id: string;
  label: string;
  icon: string;
}

interface BottomDockNavbarProps {
  routeView: "home" | "projects" | "project" | "article" | "stack" | "contact" | "cv";
  cvActive: boolean;
  items: DockNavItem[];
  onNavigate: (id: string) => void;
  onOpenCmd: () => void;
  onOpenCV: () => void;
  emailCopied: boolean;
  onCopyEmail: () => void;
  initials: string;
}

export function BottomDockNavbar({
  routeView,
  cvActive,
  items,
  onNavigate,
  onOpenCmd,
  onOpenCV,
  emailCopied,
  onCopyEmail,
  initials,
}: BottomDockNavbarProps) {
  const [collapsed, setCollapsed] = useState(false);

  // Highlight matching category pill even when viewing a subpage
  const effectiveActive =
    routeView === "project" || routeView === "projects"
      ? "projects"
      : routeView === "stack"
        ? "stack"
        : routeView === "contact"
          ? "contact"
          : "home";

  return (
    <nav
      aria-label="Primary Bottom Navigation"
      className="fixed bottom-4 left-1/2 z-40 w-max max-w-[96vw] -translate-x-1/2 sm:bottom-6"
    >
      <div className="flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#141413]/92 p-1.5 text-neutral-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_48px_-12px_rgba(0,0,0,0.42)] backdrop-blur-xl">
        <button
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-[#111110] transition ease-craft hover:bg-neutral-200 active:scale-[0.95]"
          onClick={() => onNavigate("home")}
          title="Home / Writing"
          type="button"
        >
          {initials}
        </button>

        <span className="mx-0.5 hidden h-4 w-px bg-white/[0.1] sm:block" />

        {!collapsed ? (
          <div className="flex items-center gap-0.5">
            {items.map((item) => {
              const isActive = effectiveActive === item.id;
              return (
                <button
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs transition duration-300 ease-craft active:scale-[0.97] sm:px-3.5 ${
                    isActive
                      ? "bg-white font-medium text-[#111110] shadow-sm"
                      : "text-neutral-400 hover:bg-white/[0.08] hover:text-white"
                  }`}
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  title={item.label}
                  type="button"
                >
                  <Icon
                    className={`text-sm transition-colors duration-300 ${isActive ? "text-[#2563EB]" : ""}`}
                    name={item.icon}
                    weight={isActive ? "fill" : "regular"}
                  />
                  <span className={isActive ? "inline" : "hidden sm:inline"}>{item.label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <button
            className="flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/[0.08]"
            onClick={() => setCollapsed(false)}
            type="button"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Menu</span>
          </button>
        )}

        <span className="mx-0.5 h-4 w-px bg-white/[0.1]" />

        {/* Command Palette Trigger */}
        <button
          className="hidden items-center gap-1 rounded-full px-2.5 py-1.5 font-mono text-[11px] text-neutral-400 transition hover:bg-white/[0.08] hover:text-white active:scale-[0.97] md:flex"
          onClick={onOpenCmd}
          title="Command Palette (⌘K)"
          type="button"
        >
          <Icon className="text-xs" name="command" />
          <span>K</span>
        </button>

        {/* CV Button */}
        <button
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 font-mono text-xs transition ease-craft active:scale-[0.97] sm:px-3 ${
            cvActive
              ? "bg-white font-medium text-[#111110] shadow-sm"
              : "bg-white/[0.08] text-neutral-200 hover:bg-white/[0.15] hover:text-white"
          }`}
          onClick={onOpenCV}
          title="View or download CV / Resume"
          type="button"
        >
          <Icon
            className={`text-xs ${cvActive ? "text-[#2563EB]" : ""}`}
            name="file-text"
            weight={cvActive ? "fill" : "regular"}
          />
          <span>CV</span>
        </button>

        {/* Quick Email Copy */}
        <button
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 font-mono text-xs transition ease-craft active:scale-[0.97] sm:px-3 ${
            emailCopied
              ? "bg-emerald-500 font-medium text-[#111110]"
              : "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
          }`}
          onClick={onCopyEmail}
          title="Copy email address"
          type="button"
        >
          <Icon className="text-xs" name={emailCopied ? "check" : "copy"} weight="bold" />
          <span className="hidden md:inline">{emailCopied ? "Copied" : "Email"}</span>
        </button>

        <button
          aria-label="Toggle dock size"
          className="hidden h-7 w-7 items-center justify-center rounded-full text-neutral-400 transition hover:bg-white/[0.08] hover:text-white sm:flex"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Expand dock" : "Minimize dock"}
          type="button"
        >
          <Icon className="text-xs" name={collapsed ? "caret-right" : "x"} />
        </button>
      </div>
    </nav>
  );
}
