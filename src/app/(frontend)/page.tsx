import { HomeView } from "@/components/frontend/HomeView";
import { getPortfolioData } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { profile, projects, posts } = await getPortfolioData();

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
    <HomeView
      postBriefs={postBriefs}
      posts={posts}
      profile={profile}
      projectBriefs={projectBriefs}
      projects={projects}
    />
  );
}
