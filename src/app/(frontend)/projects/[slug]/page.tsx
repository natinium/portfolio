import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectView } from "@/components/frontend/ProjectView";
import { getProjectPageData } from "@/lib/data";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { project, profile } = await getProjectPageData(slug);
  if (!project) return { title: "Not found" };
  return {
    title: `${project.title} — Case Study · ${profile.name}`,
    description: project.summary,
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const { project, allProjects, profile } = await getProjectPageData(slug);
  if (!project) notFound();

  return <ProjectView allProjects={allProjects} profile={profile} project={project} />;
}
