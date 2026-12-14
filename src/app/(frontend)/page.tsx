import { HomeView } from "@/components/frontend/HomeView";
import { getPortfolioData } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { profile, projects, posts } = await getPortfolioData();

  return <HomeView posts={posts} profile={profile} projects={projects} />;
}
