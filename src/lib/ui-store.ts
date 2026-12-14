import { create } from "zustand";

interface UIState {
  /** Command palette (⌘K) visibility. */
  cmdOpen: boolean;
  setCmdOpen: (open: boolean) => void;
  /** Flashes true for ~2s after the visitor copies the email address. */
  emailCopied: boolean;
  copyEmail: (email: string) => void;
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
}));
