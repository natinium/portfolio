import type { CodeLang, PostContentBlock } from "./schemas.ts";

/**
 * Deterministic Markdown -> Posts.content blocks parser.
 *
 * Posts.content is a strongly-typed Payload `blocks` field (NOT Lexical), so
 * an AI agent can author natural Markdown and this pure function converts it
 * into exact block objects:
 *
 *   # / ## / ###            -> { blockType: 'heading', text }
 *   ```mermaid ... ```      -> { blockType: 'mermaid', code, caption? }
 *   ```lang[:filename]```   -> { blockType: 'code', lang, filename?, code }
 *   ![alt](media:123)       -> { blockType: 'figure', image: 123, alt, caption? }
 *   > quoted lines          -> { blockType: 'callout', text }
 *   GFM | tables |          -> { blockType: 'table', headers, rows }
 *   normal text             -> { blockType: 'paragraph', text }
 *
 * Inline `backtick` code is preserved verbatim. Emphasis markers (**bold**,
 * *italic*, _underscore_) are stripped because the frontend renders plain
 * text + inline code only.
 */

const LANG_ALIASES: Record<string, CodeLang> = {
  ts: "typescript",
  typescript: "typescript",
  js: "javascript",
  javascript: "javascript",
  jsx: "javascript",
  tsx: "typescript",
  go: "go",
  golang: "go",
  dart: "dart",
  sql: "sql",
  yaml: "yaml",
  yml: "yaml",
  python: "python",
  py: "python",
};

/** Languages that are NOT highlightable on the site — kept as filename hints. */
const UNMAPPABLE_LANGS = new Set([
  "sh",
  "bash",
  "zsh",
  "shell",
  "txt",
  "text",
  "json",
  "css",
  "html",
  "xml",
  "kotlin",
  "swift",
  "rust",
  "java",
  "c",
  "cpp",
  "csharp",
]);

const stripEmphasis = (text: string): string =>
  text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/(?<![\w\\])_([^_]+)_(?![\w_])/g, "$1");

const cleanText = (text: string): string => stripEmphasis(text).trim();

const parseFigureRef = (raw: string): number | null => {
  const match = raw.trim().match(/^media:(\d+)$/);
  if (!match) return null;
  const id = Number.parseInt(match[1], 10);
  return Number.isFinite(id) && id > 0 ? id : null;
};

/** Splits a fence info string (`lang`, `lang:filename`, `lang filename`). */
const parseFenceInfo = (info: string): { langLabel: string; filename?: string } => {
  const normalized = info.trim().replace(/^`+/, "").trim();
  if (!normalized) return { langLabel: "" };

  const colonSplit = normalized.split(":");
  if (colonSplit.length >= 2 && colonSplit[0]) {
    return {
      langLabel: colonSplit[0].trim().toLowerCase(),
      filename: colonSplit.slice(1).join(":").trim(),
    };
  }

  const spaceSplit = normalized.split(/\s+/);
  if (spaceSplit.length >= 2) {
    return {
      langLabel: spaceSplit[0].trim().toLowerCase(),
      filename: spaceSplit.slice(1).join(" ").trim(),
    };
  }
  return { langLabel: normalized.toLowerCase() };
};

const resolveLang = (
  langLabel: string,
  explicitFilename?: string,
): { lang: CodeLang; filename?: string } => {
  if (!langLabel) {
    return { lang: "typescript", filename: explicitFilename };
  }
  const mapped = LANG_ALIASES[langLabel];
  if (mapped) return { lang: mapped, filename: explicitFilename };

  // Unmapped language: keep highlighting deterministic and preserve the
  // original label inside the filename so the info is not lost.
  const hint = explicitFilename ?? `snippet.${UNMAPPABLE_LANGS.has(langLabel) ? langLabel : "txt"}`;
  return { lang: "typescript", filename: hint };
};

const countWords = (text: string): number => text.split(/\s+/).filter(Boolean).length;

/** Human read-time estimate for a block list, e.g. "4 min". */
export const estimateReadTime = (blocks: PostContentBlock[]): string => {
  let words = 0;
  for (const block of blocks) {
    switch (block.blockType) {
      case "paragraph":
      case "callout":
      case "heading":
        words += countWords(block.text);
        break;
      case "mermaid":
        words += countWords(block.caption ?? "");
        break;
      case "figure":
        words += countWords(`${block.alt ?? ""} ${block.caption ?? ""}`);
        break;
      case "table":
        words +=
          countWords(block.headers.join(" ")) +
          (block.rows ?? []).reduce((sum, row) => sum + countWords(row.cells.join(" ")), 0);
        break;
      default:
        break;
    }
  }
  return `${Math.max(1, Math.ceil(words / 200))} min`;
};

export class MarkdownParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MarkdownParseError";
  }
}

/**
 * Converts standard Markdown into exact Posts.content blocks. Throws
 * MarkdownParseError with a helpful message on unsupported constructs so the
 * calling MCP tool can surface actionable errors to the agent.
 */
export function markdownToPostBlocks(markdown: string): PostContentBlock[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const blocks: PostContentBlock[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Skip blanks and horizontal rules.
    if (trimmed === "" || /^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      i += 1;
      continue;
    }

    // Fenced code / mermaid blocks.
    const fenceMatch = trimmed.match(/^```(.*)$/);
    if (fenceMatch) {
      const { langLabel, filename } = parseFenceInfo(fenceMatch[1]);
      const buffer: string[] = [];
      i += 1;
      let closed = false;
      while (i < lines.length) {
        const fenceLine = lines[i];
        if (fenceLine.trim().startsWith("```")) {
          closed = true;
          i += 1;
          break;
        }
        buffer.push(fenceLine);
        i += 1;
      }
      if (!closed) {
        throw new MarkdownParseError("Unclosed code fence — add a closing ``` line.");
      }
      const code = buffer.join("\n");
      if (langLabel === "mermaid") {
        blocks.push({
          blockType: "mermaid",
          code,
          ...(filename ? { caption: filename } : {}),
        });
      } else {
        const resolved = resolveLang(langLabel, filename);
        blocks.push({
          blockType: "code",
          ...(resolved.filename ? { filename: resolved.filename } : {}),
          lang: resolved.lang,
          code,
        });
      }
      continue;
    }

    // Headings (all levels map to the site's single heading block).
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      const text = cleanText(headingMatch[2]);
      if (!text) {
        throw new MarkdownParseError("Empty heading — add text after the #.");
      }
      blocks.push({ blockType: "heading", text });
      i += 1;
      continue;
    }

    // Figures: ![alt](media:123) or ![alt|caption](media:123).
    const figureMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (figureMatch) {
      const ref = figureMatch[2].trim();
      const mediaId = parseFigureRef(ref);
      if (mediaId === null) {
        throw new MarkdownParseError(
          `Unsupported image reference "${ref}". Upload the image first with the upload_media tool, then reference it as ![alt](media:<id>).`,
        );
      }
      const altParts = figureMatch[1].split("|");
      const alt = cleanText(altParts[0] ?? "");
      const caption = altParts[1] ? cleanText(altParts[1]) : undefined;
      blocks.push({
        blockType: "figure",
        image: mediaId,
        ...(alt ? { alt } : {}),
        ...(caption ? { caption } : {}),
      });
      i += 1;
      continue;
    }

    // Blockquotes (consecutive > lines form one callout).
    if (trimmed.startsWith(">")) {
      const quoteParts: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteParts.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      const text = cleanText(quoteParts.join(" "));
      if (text) blocks.push({ blockType: "callout", text });
      continue;
    }

    // GFM tables: | a | b | then |---|---| then body rows.
    if (trimmed.startsWith("|") && i + 1 < lines.length) {
      const separator = lines[i + 1]?.trim() ?? "";
      if (/^\|[\s:-]+\|/.test(separator) || /^\|(\s*:?-{2,}:?\s*\|)+$/.test(separator)) {
        const splitRow = (rowLine: string): string[] =>
          rowLine
            .trim()
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((cell) => cleanText(cell.replace(/\\\|/g, "|")));

        const headers = splitRow(lines[i]);
        if (headers.length === 0 || headers.every((h) => h === "")) {
          throw new MarkdownParseError("Table header row must contain text.");
        }
        i += 2; // skip header + separator
        const rows: { cells: string[] }[] = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          const cells = splitRow(lines[i]);
          if (cells.length > 0) rows.push({ cells });
          i += 1;
        }
        blocks.push({ blockType: "table", headers, ...(rows.length ? { rows } : {}) });
        continue;
      }
    }

    // Paragraph: join consecutive plain-text lines with spaces (GFM soft break).
    const paragraphLines: string[] = [];
    while (i < lines.length) {
      const candidate = lines[i].trim();
      if (
        candidate === "" ||
        candidate.startsWith("```") ||
        candidate.startsWith(">") ||
        candidate.startsWith("|") ||
        /^#{1,6}\s/.test(candidate) ||
        /^!\[[^\]]*\]\([^)]+\)$/.test(candidate) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(candidate)
      ) {
        break;
      }
      paragraphLines.push(candidate);
      i += 1;
    }
    const text = cleanText(paragraphLines.join(" "));
    if (text) blocks.push({ blockType: "paragraph", text });
  }

  return blocks;
}
