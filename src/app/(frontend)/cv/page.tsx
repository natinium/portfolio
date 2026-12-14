import type { Metadata } from "next";
import { CVView } from "@/components/frontend/CVView";
import { getPortfolioData } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CV / Resume",
};

export default async function CVPage() {
  const { profile, projects } = await getPortfolioData();

  return <CVView profile={profile} projects={projects} />;
}
