import type { Metadata } from "next";
import { ProjectsListView } from "@/components/frontend/ProjectsListView";
import { Shell } from "@/components/frontend/Shell";
import { getPortfolioData } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects & Showcases",
};

export default async function ProjectsPage() {
  const { profile, projects, articleCategories, projectCategories } = await getPortfolioData();

  return (
    <Shell
      articleCategories={articleCategories}
      profile={profile}
      projectsCount={projects.length}
      stackCount={profile.stack.length}
    >
      <ProjectsListView projectCategories={projectCategories} projects={projects} />
    </Shell>
  );
}
