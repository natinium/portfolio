"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { PostVM, ProfileVM, ProjectVM } from "@/lib/types";
import { useUIStore } from "@/lib/ui-store";
import { ContactForm } from "./ContactForm";
import { Icon } from "./Icon";
import { PortfolioImage } from "./PortfolioImage";

interface HomeViewProps {
  profile: ProfileVM;
  projects: ProjectVM[];
  posts: PostVM[];
}

export function HomeView({ profile, projects, posts }: HomeViewProps) {
  const [projectCategory, setProjectCategory] = useState("All");
  const [blogTag, setBlogTag] = useState("All");
  const [blogQuery, setBlogQuery] = useState("");
  const [now, setNow] = useState<Date | null>(null);

  const emailCopied = useUIStore((s) => s.emailCopied);
  const copyEmail = useUIStore((s) => s.copyEmail);

  // Masthead clock — rendered only after mount to avoid hydration mismatch
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  // Jump to the section targeted by an incoming /#section hash
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  }, []);

  const categories = useMemo(() => {
    const unique = [...new Set(projects.map((p) => p.category))];
    return ["All", ...unique];
  }, [projects]);

  const tags = useMemo(() => {
    const unique = [...new Set(posts.map((p) => p.tag))];
    return ["All", ...unique];
  }, [posts]);

  const filteredProjects =
    projectCategory === "All" ? projects : projects.filter((p) => p.category === projectCategory);

  const filteredPosts = posts.filter((p) => {
    const matchesTag = blogTag === "All" || p.tag === blogTag;
    const q = blogQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.excerpt.toLowerCase().includes(q) ||
      p.tag.toLowerCase().includes(q);
    return matchesTag && matchesSearch;
  });

  const handleCopyEmail = () => copyEmail(profile.email);

  return (
    <div className="min-h-screen bg-[#F9F9F8] pb-32 text-[#111110] animate-enter">
      {/* Minimal Architectural Masthead */}
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 border-b border-black/[0.08] px-5 pb-5 pt-7 sm:px-8">
        <div className="flex items-center gap-2.5 font-mono text-xs">
          <span className="font-semibold tracking-tight text-[#111110]">{profile.name}</span>
          <span className="text-neutral-300">/</span>
          <span className="hidden text-[#6E6E68] sm:inline">{profile.role}</span>
        </div>

        <div className="flex items-center gap-4 font-mono text-xs tabular text-[#6E6E68]">
          <span className="hidden sm:inline">
            {now ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
          </span>
          <span className="flex items-center gap-2 text-[#111110]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>{profile.availability}</span>
          </span>
        </div>
      </header>

      {/* SECTION 1: OVERVIEW / HERO */}
      <section
        className="mx-auto max-w-5xl border-b border-black/[0.08] px-5 pb-16 pt-14 sm:px-8 sm:pt-20"
        id="overview"
      >
        <h1 className="max-w-4xl text-balance text-[2.25rem] font-medium leading-[1.06] tracking-[-0.035em] text-[#111110] sm:text-[3.5rem]">
          {profile.heroTitlePlain} <span className="text-[#71716B]">{profile.heroTitleAccent}</span>{" "}
          {profile.heroTitleRest}
        </h1>

        <div className="mt-12 grid gap-10 border-t border-black/[0.08] pt-9 md:grid-cols-12">
          <div className="space-y-6 md:col-span-7">
            <p className="max-w-xl text-pretty text-base leading-[1.65] text-[#454540] sm:text-[17px]">
              {profile.bio}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#111110] px-4 py-2.5 text-sm font-medium text-white transition ease-craft hover:bg-[#2563EB] active:scale-[0.98]"
                href="#work"
              >
                <span>{profile.heroCtaLabel}</span>
                <Icon className="text-sm" name="arrow-right" />
              </a>

              <button
                className="inline-flex items-center gap-2 rounded-[10px] border border-black/[0.12] bg-white px-4 py-2.5 font-mono text-sm text-[#111110] transition ease-craft hover:border-black/35 active:scale-[0.98]"
                onClick={handleCopyEmail}
                type="button"
              >
                <Icon className="text-[#6E6E68]" name={emailCopied ? "check" : "copy"} />
                <span>{emailCopied ? "Copied to clipboard" : profile.email}</span>
              </button>
            </div>
          </div>

          {/* Open Hairline-Ruled Ledger */}
          <div className="divide-y divide-black/[0.08] border-t border-black/[0.08] font-mono text-xs tabular md:col-span-5 md:border-t-0 md:pl-6">
            <div className="flex justify-between py-2.5 md:pt-0">
              <span className="text-[#878780]">Focus</span>
              <span className="text-right font-medium text-[#111110]">{profile.focus}</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-[#878780]">Track Record</span>
              <span className="font-medium text-[#111110]">
                {profile.yearsExperience} · {profile.appsShipped}
              </span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-[#878780]">Craft</span>
              <span className="text-right font-medium text-[#111110]">{profile.craft}</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-[#878780]">Location</span>
              <span className="font-medium text-[#111110]">{profile.location}</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: CASE STUDIES */}
      <section
        className="mx-auto max-w-5xl border-b border-black/[0.08] px-5 py-16 sm:px-8 sm:py-20"
        id="work"
      >
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-[#6E6E68]">
              {profile.workEyebrow}
            </div>
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111110] sm:text-3xl">
              {profile.workTitle}
            </h2>
          </div>

          <div className="flex flex-wrap gap-5 border-b border-black/[0.08]">
            {categories.map((cat) => {
              const active = projectCategory === cat;
              return (
                <button
                  className={`relative pb-2 font-mono text-xs transition ${
                    active ? "font-medium text-[#111110]" : "text-[#878780] hover:text-[#111110]"
                  }`}
                  key={cat}
                  onClick={() => setProjectCategory(cat)}
                  type="button"
                >
                  {cat}
                  {active && (
                    <span className="absolute -bottom-px left-0 right-0 h-[2px] bg-[#2563EB]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-14">
          {filteredProjects.map((project, index) => (
            <article
              className="group grid cursor-pointer grid-cols-1 items-center gap-7 border-b border-black/[0.08] pb-14 last:border-b-0 last:pb-0 sm:gap-10 md:grid-cols-12"
              key={project.slug}
            >
              <div
                className={`rounded-[20px] bg-[#EFEFEA] p-5 ring-1 ring-inset ring-black/[0.06] transition duration-300 ease-craft group-hover:bg-[#E8E8E2] md:col-span-5 ${
                  index % 2 === 1 ? "md:order-2" : ""
                }`}
              >
                {project.coverImage?.url ? (
                  <PortfolioImage
                    className="w-full rounded-[12px] object-cover"
                    fallbackAlt={project.title}
                    image={project.coverImage}
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full items-center justify-center rounded-[12px] bg-[#E7E7E1]">
                    <span className="font-mono text-xs uppercase tracking-widest text-[#878780]">
                      {project.number || "—"}
                    </span>
                  </div>
                )}
              </div>

              <div className={`space-y-4 md:col-span-7 ${index % 2 === 1 ? "md:order-1" : ""}`}>
                <div className="flex items-center gap-2.5 font-mono text-xs tabular text-[#878780]">
                  <span className="font-medium text-[#2563EB]">{project.number}</span>
                  <span>·</span>
                  <span>{project.category}</span>
                  <span>·</span>
                  <span>{project.year}</span>
                </div>

                <h3 className="text-2xl font-semibold leading-tight tracking-[-0.025em] text-[#111110] transition ease-craft group-hover:text-[#2563EB] sm:text-[1.75rem]">
                  <Link className="block" href={`/projects/${project.slug}`}>
                    {project.title}{" "}
                    <span className="font-normal text-[#6E6E68] transition group-hover:text-[#2563EB]/75">
                      — {project.subtitle}
                    </span>
                  </Link>
                </h3>

                <p className="text-pretty text-[15px] leading-relaxed text-[#454540]">
                  {project.summary}
                </p>

                <div className="flex flex-wrap gap-6 pt-1">
                  {project.metrics.map((m, idx) => (
                    <div
                      className={idx > 0 ? "border-l border-black/[0.08] pl-6" : ""}
                      key={m.label}
                    >
                      <div className="font-mono text-sm font-semibold tabular text-[#111110]">
                        {m.value}
                      </div>
                      <div className="text-[11px] text-[#878780]">{m.label}</div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="font-mono text-xs text-[#6E6E68]">
                    {project.stack.join(" · ")}
                  </div>

                  <Link
                    className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#111110] transition group-hover:text-[#2563EB]"
                    href={`/projects/${project.slug}`}
                  >
                    <span>Open Case Study</span>
                    <Icon
                      className="text-sm transition-transform ease-craft group-hover:translate-x-1"
                      name="arrow-right"
                    />
                  </Link>
                </div>
              </div>
            </article>
          ))}

          {filteredProjects.length === 0 && (
            <div className="rounded-[16px] border border-dashed border-black/[0.14] bg-white/60 py-14 text-center">
              <div className="font-mono text-xs uppercase tracking-wider text-[#878780]">
                No case studies published yet
              </div>
              <div className="mt-2 text-sm text-[#6E6E68]">
                New work is being prepared — check back soon.
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3: TECHNICAL WRITEUPS LEDGER */}
      <section
        className="mx-auto max-w-5xl border-b border-black/[0.08] px-5 py-16 sm:px-8 sm:py-20"
        id="writing"
      >
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-[#6E6E68]">
              {profile.writingEyebrow}
            </div>
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111110] sm:text-3xl">
              {profile.writingTitle}
            </h2>
          </div>

          <div className="relative w-full sm:w-64">
            <Icon
              className="absolute left-0 top-1/2 -translate-y-1/2 text-sm text-[#878780]"
              name="magnifying-glass"
            />
            <input
              className="w-full border-b border-black/[0.15] bg-transparent py-1.5 pl-6 pr-6 font-mono text-base text-[#111110] transition placeholder-[#878780] focus:border-[#2563EB] focus:outline-none sm:text-xs"
              onChange={(e) => setBlogQuery(e.target.value)}
              placeholder={profile.writingSearchPlaceholder}
              type="text"
              value={blogQuery}
            />
            {blogQuery && (
              <button
                aria-label="Clear search"
                className="absolute right-0 top-1/2 -translate-y-1/2 text-[#878780] hover:text-[#111110]"
                onClick={() => setBlogQuery("")}
                type="button"
              >
                <Icon className="text-xs" name="x" />
              </button>
            )}
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-5 border-b border-black/[0.08]">
          {tags.map((tag) => {
            const active = blogTag === tag;
            return (
              <button
                className={`relative pb-2 font-mono text-xs transition ${
                  active ? "font-medium text-[#111110]" : "text-[#878780] hover:text-[#111110]"
                }`}
                key={tag}
                onClick={() => setBlogTag(tag)}
                type="button"
              >
                {tag}
                {active && (
                  <span className="absolute -bottom-px left-0 right-0 h-[2px] bg-[#2563EB]" />
                )}
              </button>
            );
          })}
        </div>

        <div className="group/list divide-y divide-black/[0.08] border-b border-black/[0.08]">
          {filteredPosts.map((post) => (
            <article
              className="group/row grid cursor-pointer grid-cols-1 items-start gap-2 py-5 transition-opacity duration-200 ease-craft group-hover/list:opacity-45 hover:!opacity-100 sm:grid-cols-12 sm:items-center sm:gap-6"
              key={post.slug}
            >
              <div className="flex gap-2.5 font-mono text-xs tabular text-[#878780] sm:col-span-3 sm:flex-col sm:gap-1">
                <span>
                  {post.date
                    ? new Date(post.date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })
                    : ""}
                </span>
                <span className="text-[#2563EB]">{post.tag}</span>
              </div>

              <div className="w-full max-w-[180px] sm:col-span-2">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[10px] bg-[#EFEFEA] ring-1 ring-inset ring-black/[0.06]">
                  {post.coverImage?.url ? (
                    <PortfolioImage
                      className="h-full w-full object-cover transition duration-300 ease-craft group-hover/row:scale-[1.03]"
                      fallbackAlt={post.title}
                      image={post.coverImage}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Icon className="text-xl text-[#B3B3AC]" name="article" />
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1 sm:col-span-5">
                <h3 className="text-lg font-medium tracking-[-0.015em] text-[#111110] transition group-hover/row:text-[#2563EB]">
                  <Link href={`/articles/${post.slug}`}>{post.title}</Link>
                </h3>
                <p className="text-pretty text-sm leading-relaxed text-[#575752]">{post.excerpt}</p>
              </div>

              <div className="flex items-center gap-1.5 font-mono text-xs tabular text-[#878780] sm:col-span-2 sm:justify-end">
                <span>{post.readTime}</span>
                <Icon
                  className="-translate-x-1 text-[#2563EB] opacity-0 transition ease-craft group-hover/row:translate-x-0 group-hover/row:opacity-100"
                  name="arrow-right"
                />
              </div>
            </article>
          ))}

          {posts.length === 0 && (
            <div className="py-10 text-center font-mono text-xs text-[#878780]">
              No writeups published yet — new articles are on the way.
            </div>
          )}

          {posts.length > 0 && filteredPosts.length === 0 && (
            <div className="py-10 text-center font-mono text-xs text-[#878780]">
              No writeups match “{blogQuery}”.
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: CAPABILITIES */}
      <section
        className="mx-auto max-w-5xl border-b border-black/[0.08] px-5 py-16 sm:px-8 sm:py-20"
        id="about"
      >
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-2 md:col-span-4">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#6E6E68]">
              {profile.capabilitiesEyebrow}
            </div>
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111110] sm:text-3xl">
              {profile.capabilitiesTitle}
            </h2>
            <p className="pt-1 text-pretty text-sm leading-relaxed text-[#575752]">
              {profile.capabilitiesIntro}
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-black/[0.08] md:col-span-8">
            {profile.stack.map((group, idx) => (
              <div
                className={`${idx > 0 ? "sm:pl-7" : ""} ${idx < 2 ? "sm:pr-7" : ""} space-y-3`}
                key={group.area}
              >
                <h3 className="border-b border-black/[0.08] pb-2 font-mono text-xs font-medium uppercase tracking-wider text-[#111110]">
                  {group.area}
                </h3>
                <ul className="space-y-2 text-sm text-[#454540]">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: ARCHITECTURAL CLOSING BAND */}
      <footer className="mx-auto max-w-5xl px-5 pb-10 pt-16 sm:px-8" id="contact">
        <div className="grid items-end gap-8 border-b border-black/[0.08] pb-12 md:grid-cols-12">
          <div className="space-y-3 md:col-span-7">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#6E6E68]">
              {profile.contactEyebrow}
            </div>
            <h2 className="text-balance text-3xl font-medium leading-tight tracking-[-0.03em] sm:text-4xl">
              {profile.contactHeadline}
            </h2>
          </div>

          <div className="space-y-4 md:col-span-5 md:text-right">
            <div>
              <button
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#111110] px-4 py-2.5 font-mono text-sm text-white transition ease-craft hover:bg-[#2563EB] active:scale-[0.98]"
                onClick={handleCopyEmail}
                type="button"
              >
                <Icon name={emailCopied ? "check" : "copy"} />
                <span>{emailCopied ? "Email copied" : profile.email}</span>
              </button>
            </div>

            <div className="flex items-center gap-5 font-mono text-xs text-[#575752] md:justify-end">
              {profile.socials.map((s) => (
                <a
                  className="inline-flex items-center gap-1.5 transition hover:text-[#111110]"
                  href={s.url}
                  key={s.label}
                  rel="noreferrer"
                  target={s.url.startsWith("http") ? "_blank" : undefined}
                  title={s.handle ?? s.label}
                >
                  <Icon className="text-sm" name={s.icon} />
                  <span>{s.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-10">
          <ContactForm />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-8 font-mono text-xs tabular text-[#878780]">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <span>
            {profile.footerNote} · {profile.location}
          </span>
        </div>
      </footer>
    </div>
  );
}
