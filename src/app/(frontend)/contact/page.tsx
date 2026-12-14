import type { Metadata } from "next";
import { ContactView } from "@/components/frontend/ContactView";
import { Shell } from "@/components/frontend/Shell";
import { getPortfolioData } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
};

export default async function ContactPage() {
  const { profile, projects, articleCategories } = await getPortfolioData();

  return (
    <Shell
      articleCategories={articleCategories}
      profile={profile}
      projectsCount={projects.length}
      stackCount={profile.stack.length}
    >
      <ContactView profile={profile} />
    </Shell>
  );
}
