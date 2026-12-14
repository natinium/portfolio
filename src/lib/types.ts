export interface SocialVM {
  label: string;
  handle?: string | null;
  icon: string;
  url: string;
}

export interface StackGroupVM {
  area: string;
  items: string[];
}

export interface ProfileVM {
  name: string;
  initials: string;
  role: string;
  bio: string;
  email: string;
  location: string;
  availability: string;
  heroTitlePlain: string;
  heroTitleAccent: string;
  heroTitleRest: string;
  contactHeadline: string;
  heroCtaLabel: string;
  workEyebrow: string;
  workTitle: string;
  writingEyebrow: string;
  writingTitle: string;
  writingSearchPlaceholder: string;
  capabilitiesEyebrow: string;
  capabilitiesTitle: string;
  capabilitiesIntro: string;
  contactEyebrow: string;
  footerNote: string;
  yearsExperience?: string | null;
  appsShipped?: string | null;
  focus?: string | null;
  craft?: string | null;
  socials: SocialVM[];
  stack: StackGroupVM[];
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
  category: string;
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
  tag: string;
  date: string;
  readTime?: string | null;
  coverImage: ImageVM | null;
  content: PostBlockVM[];
}

export interface PortfolioData {
  profile: ProfileVM;
  projects: ProjectVM[];
  posts: PostVM[];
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
  tag: string;
  readTime?: string | null;
}
