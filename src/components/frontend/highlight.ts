"use client";

import hljs from "highlight.js/lib/core";
import dart from "highlight.js/lib/languages/dart";
import go from "highlight.js/lib/languages/go";
import javascript from "highlight.js/lib/languages/javascript";
import python from "highlight.js/lib/languages/python";
import sql from "highlight.js/lib/languages/sql";
import typescript from "highlight.js/lib/languages/typescript";
import yaml from "highlight.js/lib/languages/yaml";

let registered = false;

function ensureLanguages() {
  if (registered) return;
  hljs.registerLanguage("typescript", typescript);
  hljs.registerLanguage("javascript", javascript);
  hljs.registerLanguage("go", go);
  hljs.registerLanguage("dart", dart);
  hljs.registerLanguage("sql", sql);
  hljs.registerLanguage("yaml", yaml);
  hljs.registerLanguage("python", python);
  registered = true;
}

/** Highlights `code` with highlight.js, returning HTML or null on failure. */
export function highlightCode(code: string, lang: string): string | null {
  try {
    ensureLanguages();
    if (hljs.getLanguage(lang)) {
      return hljs.highlight(code, { language: lang }).value;
    }
    return hljs.highlightAuto(code).value;
  } catch {
    return null;
  }
}
