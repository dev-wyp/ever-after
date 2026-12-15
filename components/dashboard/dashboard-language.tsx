"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type DashboardLanguage = "en" | "my";

type DashboardLanguageContextValue = {
  language: DashboardLanguage;
  setLanguage: (language: DashboardLanguage) => void;
};

const DashboardLanguageContext =
  createContext<DashboardLanguageContextValue | null>(null);

export function DashboardLanguageProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [language, setLanguageState] = useState<DashboardLanguage>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("ever-after-language");
    if (saved === "en" || saved === "my") setLanguageState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (next: DashboardLanguage) => {
    setLanguageState(next);
    window.localStorage.setItem("ever-after-language", next);
  };

  const value = useMemo(() => ({ language, setLanguage }), [language]);
  return (
    <DashboardLanguageContext.Provider value={value}>
      {children}
    </DashboardLanguageContext.Provider>
  );
}

export function useDashboardLanguage(): DashboardLanguageContextValue {
  const context = useContext(DashboardLanguageContext);
  if (!context)
    throw new Error("Dashboard language must be used within its provider.");
  return context;
}
