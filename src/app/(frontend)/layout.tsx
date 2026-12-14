import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import "@phosphor-icons/web/regular";
import "@phosphor-icons/web/bold";
import "@phosphor-icons/web/fill";
import "highlight.js/styles/github-dark.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Natnael Mesele — Full Stack & Mobile Engineer",
  description:
    "Engineering resilient full-stack systems and fluid mobile software. Selected case studies, technical writeups and capabilities.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html className={`${GeistSans.variable} ${GeistMono.variable} h-full`} lang="en">
      <body className="font-sans selection:bg-[#2563EB]/15 selection:text-[#111110]">
        {children}
      </body>
    </html>
  );
}
