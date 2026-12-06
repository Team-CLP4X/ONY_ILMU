import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import { AppLanguage, TranslationDictionary, getTranslation, getPseudoLocaleDictionary } from "./translations";

interface LanguageContextType {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: TranslationDictionary;
  trans: (key: keyof TranslationDictionary) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "English",
  setLanguage: () => {},
  t: getTranslation("English"),
  trans: (key) => getTranslation("English")[key] || String(key),
});

const STORAGE_KEY = "ony_preferred_language";

export function LanguageProvider({
  children,
  initialLanguage = "English",
  onLanguageChange,
}: {
  children: React.ReactNode;
  initialLanguage?: string;
  onLanguageChange?: (lang: AppLanguage) => void;
}) {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "Bahasa Melayu" || stored === "中文" || stored === "English") {
        return stored;
      }
      if (initialLanguage === "Bahasa Melayu" || initialLanguage === "中文" || initialLanguage === "English") {
        return initialLanguage;
      }
    } catch {
      // fallback
    }
    // STEP 5: first launch defaults from the browser/device language
    // (ms -> Bahasa Melayu, zh -> 中文, anything else -> English).
    try {
      const nav = (navigator.language || "").toLowerCase();
      if (nav.startsWith("ms")) return "Bahasa Melayu";
      if (nav.startsWith("zh")) return "中文";
    } catch {
      // SSR or restricted navigator
    }
    return "English";
  });

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore
    }
    if (onLanguageChange) {
      onLanguageChange(lang);
    }
  };

  // Set lang on <html> (zh-CN for Chinese, ms for Malay, en otherwise) so
  // screen readers, IMEs and font fallback pick the right language.
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = language === "中文" ? "zh-CN" : language === "Bahasa Melayu" ? "ms" : "en";
  }, [language]);

  // Dev-only pseudo-locale: ?pseudo=1 renders the English dictionary with
  // accented vowels and ~40% padding to expose untranslated keys and layout
  // overflow. Never active in production builds.
  const pseudoLocale =
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("pseudo") === "1";

  const t = useMemo(
    () => (pseudoLocale ? getPseudoLocaleDictionary() : getTranslation(language)),
    [language, pseudoLocale]
  );

  const trans = useMemo(
    () => (key: keyof TranslationDictionary) => t[key] || String(key),
    [t]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, trans }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
