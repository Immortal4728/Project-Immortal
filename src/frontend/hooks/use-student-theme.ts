"use client";

import { useCallback, useEffect, useState } from "react";

export type StudentTheme = "dark" | "light";

const STORAGE_KEY = "student_portal_theme";
const THEME_EVENT = "student-portal-theme-change";

function clearLegacyLocalStorage() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors in private/restricted browsers.
  }
}

function readSessionTheme(): StudentTheme {
  if (typeof window === "undefined") return "dark";
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function resetStudentTheme() {
  if (typeof window === "undefined") return;
  clearLegacyLocalStorage();
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors in private/restricted browsers.
  }
  window.dispatchEvent(new CustomEvent<StudentTheme>(THEME_EVENT, { detail: "dark" }));
}

export function useStudentTheme(options?: { resetOnMount?: boolean }) {
  const resetOnMount = options?.resetOnMount ?? false;
  const [theme, setThemeState] = useState<StudentTheme>("dark");

  useEffect(() => {
    clearLegacyLocalStorage();

    if (resetOnMount) {
      resetStudentTheme();
      setThemeState("dark");
    } else {
      setThemeState(readSessionTheme());
    }

    const handleCustom = (event: Event) => {
      const next = (event as CustomEvent<StudentTheme>).detail;
      if (next === "light" || next === "dark") {
        setThemeState(next);
      }
    };

    window.addEventListener(THEME_EVENT, handleCustom);
    return () => {
      window.removeEventListener(THEME_EVENT, handleCustom);
    };
  }, [resetOnMount]);

  const setTheme = useCallback((next: StudentTheme) => {
    setThemeState(next);
    clearLegacyLocalStorage();
    try {
      if (next === "light") {
        window.sessionStorage.setItem(STORAGE_KEY, "light");
      } else {
        window.sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors in private/restricted browsers.
    }
    window.dispatchEvent(new CustomEvent<StudentTheme>(THEME_EVENT, { detail: next }));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  return {
    theme,
    isLight: theme === "light",
    setTheme,
    toggleTheme,
  };
}
