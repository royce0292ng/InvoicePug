"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { BREEDS } from "@/types/companion";
import type { CompanionState, CompanionBreed } from "@/types/companion";

const LS_KEY = "invoicepug-companion";

const DEFAULT_STATE: CompanionState = {
  isOpen: false,
  dismissedTips: [],
  breedId: "pug",
};

interface CompanionContextValue {
  state: CompanionState;
  breed: CompanionBreed;
  toggle: () => void;
  open: () => void;
  close: () => void;
  dismissTip: (tipId: string) => void;
}

const CompanionContext = createContext<CompanionContextValue | null>(null);

export function CompanionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CompanionState>(DEFAULT_STATE);

  // Hydrate from localStorage after mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<CompanionState>;
        setState((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // ignore parse errors
    }
  }, []);

  const persist = useCallback((next: CompanionState) => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, []);

  const update = useCallback(
    (updater: (prev: CompanionState) => CompanionState) => {
      setState((prev) => {
        const next = updater(prev);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const toggle = useCallback(
    () => update((prev) => ({ ...prev, isOpen: !prev.isOpen })),
    [update]
  );
  const open = useCallback(
    () => update((prev) => ({ ...prev, isOpen: true })),
    [update]
  );
  const close = useCallback(
    () => update((prev) => ({ ...prev, isOpen: false })),
    [update]
  );
  const dismissTip = useCallback(
    (tipId: string) =>
      update((prev) => ({
        ...prev,
        dismissedTips: prev.dismissedTips.includes(tipId)
          ? prev.dismissedTips
          : [...prev.dismissedTips, tipId],
      })),
    [update]
  );

  const breed = BREEDS.find((b) => b.id === state.breedId) ?? BREEDS[0];

  return (
    <CompanionContext.Provider value={{ state, breed, toggle, open, close, dismissTip }}>
      {children}
    </CompanionContext.Provider>
  );
}

export function useCompanion(): CompanionContextValue {
  const ctx = useContext(CompanionContext);
  if (!ctx) throw new Error("useCompanion must be used inside <CompanionProvider>");
  return ctx;
}
