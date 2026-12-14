import config from "@payload-config";
import { getPayload } from "payload";
import type { Media, Post, Project } from "@/payload-types";
import type { PortfolioData, PostBlockVM, PostVM, ProfileVM, ProjectVM } from "./types";

const asStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
};

const mediaUrl = (value: number | Media | null | undefined) => {
  if (!value || typeof value === "number") return null;
  if (!value.url) return null;
  return { url: value.url, alt: value.alt ?? null };
};

export function mapProfile(raw: Record<string, unknown> | null | undefined): ProfileVM {
  const socialsRaw = Array.isArray(raw?.socials) ? raw.socials : [];
  const stackRaw = Array.isArray(raw?.stack) ? raw.stack : [];
  return {
    name: (raw?.name as string) ?? "Portfolio",
    initials: (raw?.initials as string) ?? "NM",
    role: (raw?.role as string) ?? "",
    bio: (raw?.bio as string) ?? "",
    email: (raw?.email as string) ?? "",
    location: (raw?.location as string) ?? "",
    availability: (raw?.availability as string) ?? "",
    heroTitlePlain: (raw?.heroTitlePlain as string) ?? "",
    heroTitleAccent: (raw?.heroTitleAccent as string) ?? "",
    heroTitleRest: (raw?.heroTitleRest as string) ?? "",
    contactHeadline: (raw?.contactHeadline as string) ?? "",
    yearsExperience: (raw?.yearsExperience as string) || null,
    appsShipped: (raw?.appsShipped as string) || null,
    focus: (raw?.focus as string) || null,
    craft: (raw?.craft as string) || null,
    socials: socialsRaw.map((s) => ({
      label: (s?.label as string) ?? "",
      handle: (s?.handle as string) || null,
      icon: (s?.icon as string) ?? "globe",
      url: (s?.url as string) ?? "#",
    })),
    stack: stackRaw.map((g) => ({
      area: (g?.area as string) ?? "",
      items: asStringArray(g?.items),
    })),
  };
}

export function mapProject(raw: Project): ProjectVM {
  const cs = raw.caseStudy;
  const hasCaseStudy = Boolean(
    cs &&
      (cs.problem ||
        cs.architecture ||
        cs.mermaid ||
        cs.outcome ||
        (cs.highlights?.length ?? 0) > 0),
  );
  return {
    id: String(raw.id),
    slug: raw.slug,
    number: raw.number ?? "",
    title: raw.title,
    subtitle: raw.subtitle,
    category: raw.category,
    year: raw.year,
    role: raw.role || null,
    timeline: raw.timeline || null,
    platform: raw.platform || null,
    mockupType: (raw.mockupType as ProjectVM["mockupType"]) ?? "mobile",
    repoUrl: raw.repoUrl || null,
    liveUrl: raw.liveUrl || null,
    stack: asStringArray(raw.stack),
    summary: raw.summary,
    coverImage: mediaUrl(raw.coverImage),
    metrics: (raw.metrics ?? []).map((m) => ({
      label: m.label ?? "",
      value: m.value ?? "",
    })),
    caseStudy: hasCaseStudy
      ? {
          problem: cs?.problem || null,
          architecture: cs?.architecture || null,
          mermaid: cs?.mermaid || null,
          codeSnippet: cs?.codeSnippet?.code
            ? {
                filename: cs.codeSnippet.filename || null,
                lang: cs.codeSnippet.lang ?? "typescript",
                code: cs.codeSnippet.code,
              }
            : null,
          figure:
            cs?.figure && (cs.figure.preset || cs.figure.image)
              ? {
                  preset: cs.figure.preset || null,
                  image: mediaUrl(cs.figure.image),
                  alt: cs.figure.alt || null,
                  caption: cs.figure.caption || null,
                }
              : null,
          highlights: (cs?.highlights ?? [])
            .map((h) => h?.text)
            .filter((t): t is string => Boolean(t)),
          outcome: cs?.outcome || null,
        }
      : null,
  };
}

export function mapPost(raw: Post): PostVM {
  const blocks: PostBlockVM[] = (raw.content ?? []).map((block) => {
    switch (block.blockType) {
      case "paragraph":
        return { type: "p", text: block.text };
      case "heading":
        return { type: "h2", text: block.text };
      case "code":
        return {
          type: "code",
          filename: block.filename || null,
          lang: block.lang ?? "typescript",
          code: block.code,
        };
      case "mermaid":
        return { type: "mermaid", code: block.code, caption: block.caption || null };
      case "figure":
        return {
          type: "figure",
          preset: block.preset || null,
          image: mediaUrl(block.image),
          alt: block.alt || null,
          caption: block.caption || null,
        };
      case "callout":
        return { type: "callout", text: block.text };
      case "table":
        return {
          type: "table",
          headers: asStringArray(block.headers),
          rows: (block.rows ?? []).map((row) => asStringArray(row.cells)),
        };
      default:
        return { type: "p", text: "" };
    }
  });

  return {
    id: String(raw.id),
    slug: raw.slug,
    title: raw.title,
    excerpt: raw.excerpt,
    tag: raw.tag,
    date: typeof raw.date === "string" ? raw.date : new Date(raw.date).toISOString(),
    readTime: raw.readTime || null,
    content: blocks,
  };
}

export async function getPortfolioData(): Promise<PortfolioData> {
  const payload = await getPayload({ config });

  const [settings, projects, posts] = await Promise.all([
    payload.findGlobal({ slug: "site-settings", depth: 1 }),
    payload.find({
      collection: "projects",
      sort: "number",
      depth: 1,
      limit: 50,
    }),
    payload.find({
      collection: "posts",
      sort: "-date",
      depth: 1,
      limit: 50,
    }),
  ]);

  return {
    profile: mapProfile(settings as unknown as Record<string, unknown>),
    projects: projects.docs.map(mapProject),
    posts: posts.docs.map(mapPost),
  };
}
