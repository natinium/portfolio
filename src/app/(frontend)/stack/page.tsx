import type { Metadata } from "next";
import { Shell } from "@/components/frontend/Shell";
import { StackView } from "@/components/frontend/StackView";
import { getPortfolioData } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Stack & Toolkit",
};

export default async function StackPage() {
  const { profile, projects, articleCategories } = await getPortfolioData();

  return (
    <Shell
      articleCategories={articleCategories}
      profile={profile}
      projectsCount={projects.length}
      stackCount={profile.stack.length}
    >
      <StackView profile={profile} />
    </Shell>
  );
}
