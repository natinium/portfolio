import type { ProfileVM } from "@/lib/types";

interface StackViewProps {
  profile: ProfileVM;
}

/**
 * Stack & Toolkit — the admin-managed stack groups plus guiding principles.
 * Server-rendered; every value comes from the SiteSettings global.
 */
export function StackView({ profile }: StackViewProps) {
  return (
    <div>
      <div className="border-b border-black/[0.08] pb-6">
        <div className="mb-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[#2563EB]">
          {profile.stackEyebrow}
        </div>
        <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111110] sm:text-[1.75rem]">
          {profile.stackTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-pretty text-[#575752]">
          {profile.stackIntro}
        </p>
      </div>

      <div className="divide-y divide-black/[0.08] border-b border-black/[0.08]">
        {profile.stack.map((group, idx) => (
          <div className="space-y-3 py-7" key={group.area}>
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-lg font-medium tracking-[-0.015em] text-[#111110]">
                <span className="mr-2.5 font-mono text-xs text-[#2563EB]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                {group.area}
              </h3>
              <span className="font-mono text-[11px] tabular text-[#878780]">
                {String(group.items.length).padStart(2, "0")} tools
              </span>
            </div>
            {group.description && <p className="text-sm text-[#575752]">{group.description}</p>}
            <div className="pt-1 font-mono text-xs leading-relaxed text-[#111110]">
              {group.items.join(" · ")}
            </div>
          </div>
        ))}
      </div>

      {profile.principles.length > 0 && (
        <div className="space-y-5 pt-8">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#6E6E68]">
            Guiding Principles
          </div>
          <div className="divide-y divide-black/[0.08] border-t border-black/[0.08]">
            {profile.principles.map((p) => (
              <div className="space-y-1 py-4" key={p.title}>
                <div className="text-[15px] font-medium text-[#111110]">{p.title}</div>
                <p className="text-sm leading-relaxed text-pretty text-[#575752]">{p.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
