import { Fragment } from "react";

/**
 * Renders plain text, converting `backtick spans` into inline <code> chips.
 */
export function InlineRichText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              className="rounded-[5px] bg-black/[0.06] px-1.5 py-0.5 font-mono text-[0.86em] text-[#111110]"
              key={idx}
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </>
  );
}
