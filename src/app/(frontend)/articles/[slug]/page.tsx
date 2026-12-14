import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/frontend/ArticleView";
import { getPortfolioData } from "@/lib/data";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { profile, posts } = await getPortfolioData();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return { title: "Not found" };
  return {
    title: `${post.title} · ${profile.name}`,
    description: post.excerpt,
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const { profile, projects, posts } = await getPortfolioData();
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const projectBriefs = projects.map((p) => ({
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle,
    category: p.category,
    stack: p.stack,
  }));
  const postBriefs = posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    tag: p.tag,
    readTime: p.readTime,
  }));

  return (
    <ArticleView
      allPosts={posts}
      post={post}
      postBriefs={postBriefs}
      profile={profile}
      projectBriefs={projectBriefs}
    />
  );
}
