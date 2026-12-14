import { Shell } from "@/components/frontend/Shell";
import { WritingView } from "@/components/frontend/WritingView";
import { getPortfolioData } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function WritingPage() {
  const { profile, projects, posts, articleCategories } = await getPortfolioData();

  return (
    <Shell
      articleCategories={articleCategories}
      profile={profile}
      projectsCount={projects.length}
      stackCount={profile.stack.length}
    >
      <WritingView
        articleCategories={articleCategories}
        posts={posts}
        profile={profile}
        projectsCount={projects.length}
      />
    </Shell>
  );
}
