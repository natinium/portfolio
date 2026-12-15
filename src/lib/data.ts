import config from "@payload-config";
import { getPayload } from "payload";
import type { Category, Media, Post, Project } from "@/payload-types";
import type {
  CategoryVM,
  PortfolioData,
  PostBlockVM,
  PostBrief,
  PostVM,
  ProfileVM,
  ProjectBrief,
  ProjectVM,
} from "./types";

const asStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
};

/**
 * Defaults for every view heading rendered across the site. They mirror the
 * defaultValues in the SiteSettings "View Headings" tab, so the site renders
 * identical copy even before the global is saved in the admin — after which
 * the admin values always win.
 */
export const SECTION_COPY_DEFAULTS = {
  writingEyebrow: "Engineering Journal",
  writingTitle: "Technical Writeups",
  writingSearchPlaceholder: "Search writeups...",
  workEyebrow: "Selected Work",
  workTitle: "Projects & Showcases",
  stackEyebrow: "Toolkit & Craft",
  stackTitle: "Engineering Stack",
  stackIntro:
    "Technologies and architectural defaults I rely on to take mobile and web products from zero to production.",
  contactEyebrow: "Get in Touch",
} as const;

const mediaUrl = (value: number | Media | null | undefined) => {
  if (!value || typeof value === "number") return null;
  if (!value.url) return null;
  return { url: value.url, alt: value.alt ?? null };
};

/**
 * Resolve a relationship field to its Category doc. With depth ≥ 1 Payload
 * populates the doc; a bare number means populate failed / depth 0.
 */
const asCategory = (value: number | Category | null | undefined): Category | null => {
  if (!value || typeof value === "number") return null;
  return value;
};

export function mapProfile(raw: Record<string, unknown> | null | undefined): ProfileVM {
  const socialsRaw = Array.isArray(raw?.socials) ? raw.socials : [];
  const stackRaw = Array.isArray(raw?.stack) ? raw.stack : [];
  const principlesRaw = Array.isArray(raw?.principles) ? raw.principles : [];
  const experienceRaw = Array.isArray(raw?.experience) ? raw.experience : [];
  const copy = (key: keyof typeof SECTION_COPY_DEFAULTS) => {
    const value = raw?.[key];
    return typeof value === "string" && value.trim().length > 0
      ? value
      : SECTION_COPY_DEFAULTS[key];
  };
  const education = (raw?.education ?? {}) as Record<string, unknown>;
  return {
    name: (raw?.name as string) ?? "Portfolio",
    initials: (raw?.initials as string) ?? "NM",
    avatar: mediaUrl(raw?.avatar as number | Media | null | undefined),
    role: (raw?.role as string) ?? "",
    bio: (raw?.bio as string) ?? "",
    email: (raw?.email as string) ?? "",
    location: (raw?.location as string) ?? "",
    availability: (raw?.availability as string) ?? "",
    cvUrl: typeof raw?.cvUrl === "string" && raw.cvUrl.trim() ? raw.cvUrl : null,
    yearsExperience: (raw?.yearsExperience as string) || null,
    appsShipped: (raw?.appsShipped as string) || null,
    focus: (raw?.focus as string) || null,
    writingEyebrow: copy("writingEyebrow"),
    writingTitle: copy("writingTitle"),
    writingSearchPlaceholder: copy("writingSearchPlaceholder"),
    workEyebrow: copy("workEyebrow"),
    workTitle: copy("workTitle"),
    stackEyebrow: copy("stackEyebrow"),
    stackTitle: copy("stackTitle"),
    stackIntro: copy("stackIntro"),
    contactEyebrow: copy("contactEyebrow"),
    contactHeadline: (raw?.contactHeadline as string) ?? "",
    contactIntro: (raw?.contactIntro as string) ?? "",
    socials: socialsRaw.map((s) => ({
      label: (s?.label as string) ?? "",
      handle: (s?.handle as string) || null,
      icon: (s?.icon as string) ?? "globe",
      url: (s?.url as string) ?? "#",
    })),
    stack: stackRaw.map((g) => ({
      area: (g?.area as string) ?? "",
      description: (g?.description as string) || null,
      items: asStringArray(g?.items),
    })),
    principles: principlesRaw.map((p) => ({
      title: (p?.title as string) ?? "",
      detail: (p?.detail as string) ?? "",
    })),
    experience: experienceRaw.map((e) => ({
      role: (e?.role as string) ?? "",
      company: (e?.company as string) ?? "",
      period: (e?.period as string) ?? "",
      summary: (e?.summary as string) ?? "",
    })),
    education: {
      degree: (education.degree as string) || null,
      school: (education.school as string) || null,
      period: (education.period as string) || null,
    },
  };
}

export function mapProject(raw: Project): ProjectVM {
  const cs = raw.caseStudy;
  const categoryDoc = asCategory(raw.category);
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
    category: categoryDoc?.title ?? "Uncategorized",
    categorySlug: categoryDoc?.slug ?? null,
    year: raw.year,
    role: raw.role || null,
    timeline: raw.timeline || null,
    platform: raw.platform || null,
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
          figure: cs?.figure?.image
            ? {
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

  const categoryDoc = asCategory(raw.category);

  return {
    id: String(raw.id),
    slug: raw.slug,
    title: raw.title,
    excerpt: raw.excerpt,
    category: categoryDoc?.title ?? "Uncategorized",
    categorySlug: categoryDoc?.slug ?? null,
    date: typeof raw.date === "string" ? raw.date : new Date(raw.date).toISOString(),
    readTime: raw.readTime || null,
    coverImage: mediaUrl(raw.coverImage),
    content: blocks,
  };
}

/** Build the admin-managed category lists (with live counts, "All" first). */
function buildCategoryLists(
  categories: Category[],
  posts: PostVM[],
  projects: ProjectVM[],
): { articleCategories: CategoryVM[]; projectCategories: CategoryVM[] } {
  const build = (
    kind: "post" | "project",
    items: { categorySlug: string | null; category: string }[],
  ): CategoryVM[] => {
    const list = categories
      .filter((c) => c.kind === kind)
      .map((c) => ({
        id: String(c.id),
        title: c.title,
        slug: c.slug,
        icon: c.icon ?? "article",
        kind,
        count: items.filter((item) => item.categorySlug === c.slug).length,
      }));
    const all: CategoryVM = {
      id: "all",
      title: kind === "post" ? "All Writeups" : "All",
      slug: "all",
      icon: kind === "post" ? "article" : "stack",
      kind,
      count: items.length,
    };
    return [all, ...list];
  };

  return {
    articleCategories: build("post", posts),
    projectCategories: build("project", projects),
  };
}

/**
 * Public-site filter: only published docs. The Local API defaults to
 * `draft: false`, but the explicit `_status` where-clause keeps the intent
 * clear and double-locks the door against draft leakage on every query.
 */
const publishedOnly = { _status: { equals: "published" as "published" } };

export async function getPortfolioData(): Promise<PortfolioData> {
  const payload = await getPayload({ config });

  const [settings, projects, posts, categories] = await Promise.all([
    payload.findGlobal({ slug: "site-settings", depth: 1 }),
    payload.find({
      collection: "projects",
      sort: "number",
      depth: 1,
      limit: 100,
      where: publishedOnly,
    }),
    payload.find({
      collection: "posts",
      sort: "-date",
      depth: 1,
      limit: 100,
      where: publishedOnly,
    }),
    payload.find({ collection: "categories", sort: "title", depth: 0, limit: 100 }),
  ]);

  const profile = mapProfile(settings as unknown as Record<string, unknown>);
  const projectVMs = projects.docs.map(mapProject);
  const postVMs = posts.docs.map(mapPost);
  const { articleCategories, projectCategories } = buildCategoryLists(
    categories.docs,
    postVMs,
    projectVMs,
  );

  return {
    profile,
    projects: projectVMs,
    posts: postVMs,
    articleCategories,
    projectCategories,
  };
}

/**
 * Lightweight fetch for the chrome that wraps every route (bottom dock +
 * command palette): identity fields and search briefs only — no post bodies,
 * no case studies, no image payloads.
 */
export async function getChromeData(): Promise<{
  initials: string;
  email: string;
  cvUrl: string | null;
  projectBriefs: ProjectBrief[];
  postBriefs: PostBrief[];
}> {
  const payload = await getPayload({ config });

  const [settings, projects, posts] = await Promise.all([
    payload.findGlobal({ slug: "site-settings", depth: 1 }),
    payload.find({
      collection: "projects",
      sort: "number",
      depth: 1,
      limit: 100,
      where: publishedOnly,
      select: {
        slug: true,
        title: true,
        subtitle: true,
        category: true,
        stack: true,
      },
    }),
    payload.find({
      collection: "posts",
      sort: "-date",
      depth: 1,
      limit: 100,
      where: publishedOnly,
      select: { slug: true, title: true, category: true, readTime: true },
    }),
  ]);

  const profile = mapProfile(settings as unknown as Record<string, unknown>);

  return {
    initials: profile.initials,
    email: profile.email,
    cvUrl: profile.cvUrl,
    projectBriefs: projects.docs.map((p) => ({
      slug: p.slug,
      title: p.title,
      subtitle: p.subtitle,
      category: asCategory(p.category)?.title ?? "Uncategorized",
      stack: asStringArray(p.stack),
    })),
    postBriefs: posts.docs.map((p) => ({
      slug: p.slug,
      title: p.title,
      category: asCategory(p.category)?.title ?? "Uncategorized",
      readTime: p.readTime || null,
    })),
  };
}

/**
 * Dedicated slug lookups for the detail routes. Querying the DB directly
 * (instead of filtering the cached 50-item list in memory) means
 * /articles/[slug] and /projects/[slug] resolve correctly no matter how
 * large the collections grow. Drafts are never returned here.
 */
export async function getPostBySlug(slug: string): Promise<PostVM | null> {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "posts",
    depth: 1,
    limit: 1,
    where: { and: [{ slug: { equals: slug } }, publishedOnly] },
  });
  const doc = result.docs[0];
  return doc ? mapPost(doc) : null;
}

export async function getProjectBySlug(slug: string): Promise<ProjectVM | null> {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "projects",
    depth: 1,
    limit: 1,
    where: { and: [{ slug: { equals: slug } }, publishedOnly] },
  });
  const doc = result.docs[0];
  return doc ? mapProject(doc) : null;
}

/** Everything the article detail page needs, fetched in one parallel round trip. */
export async function getArticlePageData(slug: string): Promise<{
  post: PostVM | null;
  allPosts: PostVM[];
  profile: ProfileVM;
}> {
  const [post, portfolio] = await Promise.all([getPostBySlug(slug), getPortfolioData()]);
  return { post, allPosts: portfolio.posts, profile: portfolio.profile };
}

/** Everything the project detail page needs, fetched in one parallel round trip. */
export async function getProjectPageData(slug: string): Promise<{
  project: ProjectVM | null;
  allProjects: ProjectVM[];
  profile: ProfileVM;
}> {
  const [project, portfolio] = await Promise.all([getProjectBySlug(slug), getPortfolioData()]);
  return { project, allProjects: portfolio.projects, profile: portfolio.profile };
}
