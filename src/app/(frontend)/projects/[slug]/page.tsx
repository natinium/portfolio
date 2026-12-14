import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectView } from "@/components/frontend/ProjectView";
import { getPortfolioData } from "@/lib/data";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { profile, projects } = await getPortfolioData();
  const project = projects.find((p) => p.slug === slug);
  if (!project) return { title: "Not found" };
  return {
    title: `${project.title} — Case Study · ${profile.name}`,
    description: project.summary,
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const { profile, projects, posts } = await getPortfolioData();
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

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
    <ProjectView
      allProjects={projects}
      postBriefs={postBriefs}
      profile={profile}
      project={project}
      projectBriefs={projectBriefs}
    />
  );
}
