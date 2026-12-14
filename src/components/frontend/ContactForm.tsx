"use client";

import { useActionState } from "react";
import { type ContactFormState, submitContact } from "@/app/(frontend)/actions";
import { Icon } from "./Icon";

const initialState: ContactFormState = { status: "idle", message: "" };

/**
 * Contact form styled to match the hairline / mono architectural design.
 * Submissions land in the `messages` collection via a server action.
 */
export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContact, initialState);

  return (
    <form action={formAction} className="space-y-5">
      {/* Honeypot — invisible to humans */}
      <input
        aria-hidden="true"
        autoComplete="off"
        className="hidden"
        name="company"
        tabIndex={-1}
        type="text"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#878780]">
            Name
          </span>
          <input
            className="w-full border-b border-black/[0.15] bg-transparent pb-1.5 font-mono text-sm text-[#111110] placeholder-[#A8A8A2] transition focus:border-[#2563EB] focus:outline-none"
            maxLength={120}
            name="name"
            placeholder="Ada Lovelace"
            required
            type="text"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#878780]">
            Email
          </span>
          <input
            className="w-full border-b border-black/[0.15] bg-transparent pb-1.5 font-mono text-sm text-[#111110] placeholder-[#A8A8A2] transition focus:border-[#2563EB] focus:outline-none"
            maxLength={200}
            name="email"
            placeholder="you@company.com"
            required
            type="email"
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#878780]">
          Message
        </span>
        <textarea
          className="w-full resize-none border-b border-black/[0.15] bg-transparent pb-1.5 font-mono text-sm text-[#111110] placeholder-[#A8A8A2] transition focus:border-[#2563EB] focus:outline-none"
          maxLength={5000}
          name="message"
          placeholder="Tell me about the build — platforms, constraints, timeline..."
          required
          rows={4}
        />
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <button
          className="inline-flex items-center gap-2 rounded-[10px] bg-[#111110] px-4 py-2.5 font-mono text-sm text-white transition ease-craft hover:bg-[#2563EB] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          <Icon
            className={pending ? "animate-spin" : ""}
            name={
              pending ? "circle-notch" : state.status === "success" ? "check" : "paper-plane-tilt"
            }
          />
          <span>{pending ? "Sending..." : "Send Message"}</span>
        </button>

        {state.status !== "idle" && (
          <span
            className={`font-mono text-xs ${
              state.status === "success" ? "text-emerald-600" : "text-red-600"
            }`}
            role="status"
          >
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}
