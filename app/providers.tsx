"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Lang } from "@/lib/types";

/** Shape of the language context value exposed to consumers. */
interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "fr",
  setLang: () => {},
  toggleLang: () => {},
});

/**
 * Hook to read the current UI language and functions to change it.
 * @returns The current `lang`, a `setLang` setter and a `toggleLang` toggler.
 */
export function useLanguage() {
  return useContext(LanguageContext);
}

/**
 * Reads the persisted `pulse-lang` value from `localStorage`.
 * @returns The stored language, or `'fr'` (the default) when unset/invalid.
 */
function getStoredLang(): Lang {
  if (typeof window === "undefined") return "fr";
  const stored = localStorage.getItem("pulse-lang");
  return stored === "en" ? "en" : "fr";
}

/**
 * Root client providers — supplies the `LanguageContext` used by the FR/EN
 * toggle, persisting the choice to `localStorage` (key `pulse-lang`, shared
 * across every screen). Defaults to French per the Pulse design.
 * @param children - The app content to render inside the provider.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("fr");

  // Hydrate from localStorage after mount to avoid an SSR/client mismatch.
  useEffect(() => {
    setLangState(getStoredLang());
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  /** Sets the current language and persists the choice. */
  const setLang = (next: Lang) => {
    localStorage.setItem("pulse-lang", next);
    setLangState(next);
  };

  /** Switches the current language between `fr` and `en`. */
  const toggleLang = () => setLang(lang === "fr" ? "en" : "fr");

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}
