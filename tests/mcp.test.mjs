/**
 * Unit tests for the MCP helper library (node --test).
 *   npm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  estimateReadTime,
  MarkdownParseError,
  markdownToPostBlocks,
} from "../src/lib/mcp/markdownToPostBlocks.ts";
import { postBlockSchema } from "../src/lib/mcp/schemas.ts";
import { validateSafeImageUrl } from "../src/lib/mcp/ssrfGuard.ts";

describe("markdownToPostBlocks", () => {
  it("parses headings, paragraphs with inline code and emphasis stripping", () => {
    const blocks = markdownToPostBlocks(
      "# First heading\n\nA paragraph with `inline code` and **bold** words.\n\n## Second heading\n\nPlain _italic_ text.",
    );
    assert.deepEqual(blocks, [
      { blockType: "heading", text: "First heading" },
      {
        blockType: "paragraph",
        text: "A paragraph with `inline code` and bold words.",
      },
      { blockType: "heading", text: "Second heading" },
      { blockType: "paragraph", text: "Plain italic text." },
    ]);
  });

  it("parses TS/Go/SQL code fences with filenames and aliases", () => {
    const md = [
      "```ts:src/outbox.ts",
      "export const x = 1;",
      "```",
      "",
      "```golang",
      "func main() {}",
      "```",
      "",
      "```sql",
      "SELECT 1;",
      "```",
      "",
      "```bash",
      "echo hi",
      "```",
    ].join("\n");
    const blocks = markdownToPostBlocks(md);
    assert.deepEqual(blocks, [
      {
        blockType: "code",
        filename: "src/outbox.ts",
        lang: "typescript",
        code: "export const x = 1;",
      },
      { blockType: "code", lang: "go", code: "func main() {}" },
      { blockType: "code", lang: "sql", code: "SELECT 1;" },
      {
        blockType: "code",
        filename: "snippet.bash",
        lang: "typescript",
        code: "echo hi",
      },
    ]);
  });

  it("parses mermaid fences with caption", () => {
    const blocks = markdownToPostBlocks("```mermaid\nflowchart LR\n  A[UI] --> B[Outbox]\n```");
    assert.deepEqual(blocks, [
      { blockType: "mermaid", code: "flowchart LR\n  A[UI] --> B[Outbox]" },
    ]);
  });

  it("parses GFM tables", () => {
    const md = [
      "| Approach | Safe | Risk |",
      "|---|---|---|",
      "| Direct fetch | No | High |",
      "| Outbox | Yes | Zero |",
    ].join("\n");
    const blocks = markdownToPostBlocks(md);
    assert.deepEqual(blocks, [
      {
        blockType: "table",
        headers: ["Approach", "Safe", "Risk"],
        rows: [{ cells: ["Direct fetch", "No", "High"] }, { cells: ["Outbox", "Yes", "Zero"] }],
      },
    ]);
  });

  it("parses blockquote callouts", () => {
    const blocks = markdownToPostBlocks("> First line.\n> Second line.\n\nPlain text.");
    assert.deepEqual(blocks, [
      { blockType: "callout", text: "First line. Second line." },
      { blockType: "paragraph", text: "Plain text." },
    ]);
  });

  it("parses media figure references with optional caption", () => {
    const blocks = markdownToPostBlocks("![Architecture|Fig 1 — overview](media:42)");
    assert.deepEqual(blocks, [
      { blockType: "figure", image: 42, alt: "Architecture", caption: "Fig 1 — overview" },
    ]);
  });

  it("rejects non-media image references with an actionable error", () => {
    assert.throws(
      () => markdownToPostBlocks("![alt](https://example.com/x.png)"),
      (err) => err instanceof MarkdownParseError && err.message.includes("upload_media"),
    );
    assert.throws(
      () => markdownToPostBlocks("![alt](data:image/png;base64,AAAA)"),
      MarkdownParseError,
    );
  });

  it("throws on unclosed fences", () => {
    assert.throws(() => markdownToPostBlocks("```ts\nconst x = 1;"), MarkdownParseError);
  });

  it("round-trips every produced block through the zod postBlockSchema", () => {
    const blocks = markdownToPostBlocks(
      [
        "## T",
        "",
        "Text `code`.",
        "",
        "```go:main.go",
        "package main",
        "```",
        "",
        "```mermaid",
        "sequenceDiagram\n  A->>B: hi",
        "```",
        "",
        "![x](media:7)",
        "",
        "> callout",
        "",
        "| H1 | H2 |",
        "|---|---|",
        "| a | b |",
      ].join("\n"),
    );
    for (const block of blocks) {
      assert.equal(postBlockSchema.safeParse(block).success, true);
    }
  });

  it("estimateReadTime returns at least 1 min and scales with words", () => {
    assert.equal(estimateReadTime([{ blockType: "paragraph", text: "one" }]), "1 min");
    const words = Array.from({ length: 450 }, (_, i) => `w${i}`).join(" ");
    assert.equal(estimateReadTime([{ blockType: "paragraph", text: words }]), "3 min");
  });
});

describe("validateSafeImageUrl (SSRF guard)", () => {
  it("accepts public https URLs", () => {
    const url = validateSafeImageUrl("https://pub-abc.r2.dev/image.png");
    assert.equal(url.protocol, "https:");
    assert.equal(url.hostname, "pub-abc.r2.dev");
  });

  it("rejects non-https protocols", () => {
    for (const bad of [
      "http://example.com/x.png",
      "file:///etc/passwd",
      "data:image/png;base64,AAAA",
    ]) {
      assert.throws(() => validateSafeImageUrl(bad), /https/);
    }
  });

  it("rejects localhost and internal hostnames", () => {
    for (const bad of [
      "https://localhost/x.png",
      "https://foo.local/x.png",
      "https://svc.internal/x.png",
      "https://metadata.google.internal/computeMetadata/v1/",
    ]) {
      assert.throws(() => validateSafeImageUrl(bad), /Rejected/);
    }
  });

  it("rejects private and link-local IPv4 (incl. cloud metadata)", () => {
    for (const bad of [
      "https://127.0.0.1/x.png",
      "https://169.254.169.254/latest/meta-data/",
      "https://192.168.1.1/x.png",
      "https://10.0.0.5/x.png",
      "https://172.16.0.9/x.png",
      "https://0.0.0.0/x.png",
    ]) {
      assert.throws(() => validateSafeImageUrl(bad), /Rejected/);
    }
  });

  it("rejects private IPv6 loopback and ULA", () => {
    for (const bad of [
      "https://[::1]/x.png",
      "https://[fd00::1]/x.png",
      "https://[fe80::1]/x.png",
    ]) {
      assert.throws(() => validateSafeImageUrl(bad), /Rejected/);
    }
  });

  it("rejects non-443 ports", () => {
    assert.throws(() => validateSafeImageUrl("https://example.com:8080/x.png"), /port/);
  });
});
