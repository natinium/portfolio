"use client";

import { useMemo, useState } from "react";
import { highlightCode } from "./highlight";
import { Icon } from "./Icon";

interface CodeBlockProps {
  code: string;
  lang?: string;
  filename?: string | null;
}

export function CodeBlock({ code, lang = "typescript", filename }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const highlightedHtml = useMemo(() => highlightCode(code, lang), [code, lang]);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const highlightedCode = highlightedHtml ? (
    <code
      className={`hljs language-${lang}`}
      dangerouslySetInnerHTML={{ __html: highlightedHtml }}
    />
  ) : (
    <code>{code}</code>
  );

  return (
    <div className="overflow-hidden rounded-[14px] border border-black/15 bg-[#131312] text-neutral-200 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.18)]">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#1B1B19] px-4 py-2.5 font-mono text-[11px] text-neutral-400">
        <div className="flex items-center gap-2.5">
          <span className="font-medium text-neutral-200">{filename || lang}</span>
          {filename && <span className="text-neutral-600">{lang}</span>}
        </div>
        <button
          className="flex items-center gap-1.5 text-neutral-400 transition hover:text-white active:scale-[0.96]"
          onClick={handleCopy}
          type="button"
        >
          <Icon name={copied ? "check" : "copy"} />
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.65] sm:p-5">
        {highlightedCode}
      </pre>
    </div>
  );
}
