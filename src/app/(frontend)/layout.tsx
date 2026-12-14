import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import { SiteChrome } from "@/components/frontend/SiteChrome";
import { getChromeData } from "@/lib/data";
import "@phosphor-icons/web/regular";
import "@phosphor-icons/web/bold";
import "@phosphor-icons/web/fill";
import "highlight.js/styles/github-dark.css";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Natnael Mesele — Full Stack & Mobile Engineer",
  description:
    "Engineering resilient full-stack systems and fluid mobile software. Selected case studies, technical writeups and capabilities.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // The dock + command palette wrap every page, so they are rendered here —
  // outside any page wrapper — and can never be un-docked by page-level CSS.
  const { email, initials, postBriefs, projectBriefs } = await getChromeData();

  return (
    <html className={`${GeistSans.variable} ${GeistMono.variable} h-full`} lang="en">
      <body className="font-sans selection:bg-[#2563EB]/15 selection:text-[#111110]">
        {children}
        <SiteChrome email={email} initials={initials} posts={postBriefs} projects={projectBriefs} />
      </body>
    </html>
  );
}
