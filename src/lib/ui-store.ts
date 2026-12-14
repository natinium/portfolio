import { create } from "zustand";

interface UIState {
  /** Command palette (⌘K) visibility. */
  cmdOpen: boolean;
  setCmdOpen: (open: boolean) => void;
  /** Flashes true for ~2s after the visitor copies the email address. */
  emailCopied: boolean;
  copyEmail: (email: string) => void;
  /**
   * Active article category filter (category slug or "all"). Lives in the
   * store so the right-sidebar filter, the mobile chips and the Writing view
   * share one source of truth across routes.
   */
  blogTag: string;
  setBlogTag: (tag: string) => void;
  /** Free-text writeup search, shared by the right sidebar + Writing view. */
  blogQuery: string;
  setBlogQuery: (query: string) => void;
  /** Reset both writeup filters back to their defaults. */
  resetWriteupFilters: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  cmdOpen: false,
  setCmdOpen: (open) => set({ cmdOpen: open }),
  emailCopied: false,
  copyEmail: (email) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(email).catch(() => {});
    }
    set({ emailCopied: true });
    setTimeout(() => set({ emailCopied: false }), 2000);
  },
  blogTag: "all",
  setBlogTag: (tag) => set({ blogTag: tag }),
  blogQuery: "",
  setBlogQuery: (query) => set({ blogQuery: query }),
  resetWriteupFilters: () => set({ blogTag: "all", blogQuery: "" }),
}));
