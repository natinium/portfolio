import type { ReactNode } from "react";
import type { CategoryVM, ProfileVM } from "@/lib/types";
import { LeftSidebar } from "./LeftSidebar";
import { RightSidebar } from "./RightSidebar";

interface ShellProps {
  profile: ProfileVM;
  articleCategories: CategoryVM[];
  projectsCount: number;
  stackCount: number;
  children: ReactNode;
}

/**
 * The three-column index layout shared by the Writing / Projects / Stack /
 * Contact views: sticky profile sidebar (left), the active view (middle),
 * and the sticky search + categories + pages rail (right).
 */
export function Shell({
  profile,
  articleCategories,
  projectsCount,
  stackCount,
  children,
}: ShellProps) {
  return (
    <div className="min-h-screen bg-[#F9F9F8] pb-32 text-[#111110]">
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 px-5 sm:px-8 lg:grid-cols-12">
        <LeftSidebar profile={profile} />

        <main className="min-w-0 scroll-mt-4 pb-12 pt-8 lg:col-span-6 lg:border-x lg:border-black/[0.08] lg:px-9 lg:pt-10">
          <div className="animate-slideUpGentle">{children}</div>
        </main>

        <RightSidebar
          articleCategories={articleCategories}
          postsCount={articleCategories.find((c) => c.slug === "all")?.count ?? 0}
          projectsCount={projectsCount}
          stackCount={stackCount}
        />
      </div>
    </div>
  );
}
