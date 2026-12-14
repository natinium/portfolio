export interface SocialVM {
  label: string;
  handle?: string | null;
  icon: string;
  url: string;
}

export interface StackGroupVM {
  area: string;
  description?: string | null;
  items: string[];
}

export interface PrincipleVM {
  title: string;
  detail: string;
}

export interface ExperienceVM {
  role: string;
  company: string;
  period: string;
  summary: string;
}

export interface EducationVM {
  degree?: string | null;
  school?: string | null;
  period?: string | null;
}

export interface ProfileVM {
  name: string;
  initials: string;
  avatar: ImageVM | null;
  role: string;
  bio: string;
  email: string;
  location: string;
  availability: string;
  cvUrl: string | null;
  yearsExperience?: string | null;
  appsShipped?: string | null;
  focus?: string | null;
  writingEyebrow: string;
  writingTitle: string;
  writingSearchPlaceholder: string;
  workEyebrow: string;
  workTitle: string;
  stackEyebrow: string;
  stackTitle: string;
  stackIntro: string;
  contactEyebrow: string;
  contactHeadline: string;
  contactIntro: string;
  socials: SocialVM[];
  stack: StackGroupVM[];
  principles: PrincipleVM[];
  experience: ExperienceVM[];
  education: EducationVM;
}

export interface CategoryVM {
  id: string;
  title: string;
  slug: string;
  icon: string;
  kind: "post" | "project";
  /** Live count of published items in this category ("All" included). */
  count: number;
}

export interface MetricVM {
  label: string;
  value: string;
}

export interface ImageVM {
  url: string;
  alt?: string | null;
}

export interface CodeSnippetVM {
  filename?: string | null;
  lang: string;
  code: string;
}

export interface FigureVM {
  image?: ImageVM | null;
  alt?: string | null;
  caption?: string | null;
}

export interface CaseStudyVM {
  problem?: string | null;
  architecture?: string | null;
  mermaid?: string | null;
  codeSnippet?: CodeSnippetVM | null;
  figure?: FigureVM | null;
  highlights: string[];
  outcome?: string | null;
}

export interface ProjectVM {
  id: string;
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  /** Category title resolved from the Categories collection. */
  category: string;
  categorySlug: string | null;
  year: string;
  role?: string | null;
  timeline?: string | null;
  platform?: string | null;
  repoUrl?: string | null;
  liveUrl?: string | null;
  stack: string[];
  summary: string;
  coverImage: ImageVM | null;
  metrics: MetricVM[];
  caseStudy: CaseStudyVM | null;
}

export type PostBlockVM =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "code"; filename?: string | null; lang: string; code: string }
  | { type: "mermaid"; code: string; caption?: string | null }
  | {
      type: "figure";
      image?: ImageVM | null;
      alt?: string | null;
      caption?: string | null;
    }
  | { type: "callout"; text: string }
  | { type: "table"; headers: string[]; rows: string[][] };

export interface PostVM {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  /** Category title resolved from the Categories collection. */
  category: string;
  categorySlug: string | null;
  date: string;
  readTime?: string | null;
  coverImage: ImageVM | null;
  content: PostBlockVM[];
}

export interface PortfolioData {
  profile: ProfileVM;
  projects: ProjectVM[];
  posts: PostVM[];
  /** Article categories (kind=post) with live counts, "All" first. */
  articleCategories: CategoryVM[];
  /** Project categories (kind=project) with live counts, "All" first. */
  projectCategories: CategoryVM[];
}

/** Brief shapes passed to the client command palette. */
export interface ProjectBrief {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  stack: string[];
}

export interface PostBrief {
  slug: string;
  title: string;
  category: string;
  readTime?: string | null;
}
