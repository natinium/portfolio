"use client";

import { useUIStore } from "@/lib/ui-store";
import { Icon } from "./Icon";

/**
 * Full-width email chip with copy-to-clipboard feedback, used on the
 * Contact view.
 */
export function EmailCopyButton({ email }: { email: string }) {
  const emailCopied = useUIStore((s) => s.emailCopied);
  const copyEmail = useUIStore((s) => s.copyEmail);

  return (
    <button
      className="inline-flex w-full items-center justify-between rounded-[10px] border border-black/[0.12] bg-white px-4 py-3 font-mono text-sm text-[#111110] transition ease-craft hover:border-[#2563EB] active:scale-[0.99]"
      onClick={() => copyEmail(email)}
      type="button"
    >
      <span className="truncate">{emailCopied ? "Copied to clipboard!" : email}</span>
      <Icon
        className={emailCopied ? "text-emerald-600" : "text-[#6E6E68]"}
        name={emailCopied ? "check" : "copy"}
      />
    </button>
  );
}
