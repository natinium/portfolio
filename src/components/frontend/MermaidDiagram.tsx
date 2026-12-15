"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

interface MermaidDiagramProps {
  code: string;
  caption?: string | null;
}

const THEME_VARIABLES = {
  fontFamily: "Geist, system-ui, sans-serif",
  fontSize: "13px",
  primaryColor: "#F4F4F0",
  primaryTextColor: "#111110",
  primaryBorderColor: "#D4D4CE",
  lineColor: "#575752",
  secondaryColor: "#EFF6FF",
  tertiaryColor: "#FFFFFF",
  actorBkg: "#FFFFFF",
  actorBorder: "#D4D4CE",
  actorTextColor: "#111110",
  signalColor: "#111110",
  signalTextColor: "#111110",
  noteBkgColor: "#EFF6FF",
  noteBorderColor: "#BFDBFE",
  noteTextColor: "#1E3A8A",
  clusterBkg: "#F9F9F8",
  clusterBorder: "#D4D4CE",
};

let mermaidInstance: Awaited<typeof import("mermaid")>["default"] | null = null;
let mermaidInitialized = false;

async function getMermaid() {
  if (!mermaidInstance) {
    const mermaid = (await import("mermaid")).default;
    mermaidInstance = mermaid;
  }
  if (!mermaidInitialized) {
    mermaidInstance.initialize({
      startOnLoad: false,
      theme: "base",
      // "strict" disables click callbacks and htmlLabels in diagrams. Admin
      // (or AI-authored) Mermaid source is untrusted content — strict keeps a
      // compromised diagram from executing scripts or raw HTML.
      securityLevel: "strict",
      themeVariables: THEME_VARIABLES,
    });
    mermaidInitialized = true;
  }
  return mermaidInstance;
}

export function MermaidDiagram({ code, caption }: MermaidDiagramProps) {
  const [renderedSvg, setRenderedSvg] = useState("");
  const [showSource, setShowSource] = useState(false);
  const [error, setError] = useState(false);
  const uniqueId = useRef(`mmd-${Math.random().toString(36).slice(2, 9)}`);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      try {
        const mermaid = await getMermaid();
        const { svg } = await mermaid.render(`${uniqueId.current}-${Date.now()}`, code.trim());
        if (!cancelled) {
          setRenderedSvg(svg);
          setError(false);
        }
      } catch {
        if (!cancelled) setError(true);
      }
    }

    renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [code]);

  const mermaidContent =
    showSource || error ? (
      <pre className="overflow-x-auto bg-[#F9F9F8] p-4 font-mono text-xs leading-relaxed text-[#2F2F2B]">
        <code>{code}</code>
      </pre>
    ) : (
      <div
        className="mermaid-host overflow-x-auto p-4 sm:p-6"
        dangerouslySetInnerHTML={{ __html: renderedSvg }}
      />
    );

  return (
    <figure className="my-2">
      <div className="overflow-hidden rounded-[16px] border border-black/[0.08] bg-white">
        <div className="flex items-center justify-between border-b border-black/[0.06] bg-[#F5F5F2] px-4 py-2.5 font-mono text-[11px] text-[#6E6E68]">
          <span className="flex items-center gap-1.5">
            <Icon className="text-[#2563EB]" name="graph" />
            <span>mermaid.diagram</span>
          </span>
          <button
            className="transition hover:text-[#111110]"
            onClick={() => setShowSource((v) => !v)}
            type="button"
          >
            {showSource ? "View diagram" : "View source"}
          </button>
        </div>

        {mermaidContent}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-center font-mono text-xs text-[#6E6E68]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
