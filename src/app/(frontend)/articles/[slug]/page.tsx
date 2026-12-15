import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/frontend/ArticleView";
import { getArticlePageData } from "@/lib/data";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { post, profile } = await getArticlePageData(slug);
  if (!post) return { title: "Not found" };
  return {
    title: `${post.title} · ${profile.name}`,
    description: post.excerpt,
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const { post, allPosts, profile } = await getArticlePageData(slug);
  if (!post) notFound();

  return <ArticleView allPosts={allPosts} post={post} profile={profile} />;
}
