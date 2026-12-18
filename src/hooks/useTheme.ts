import { useCallback, useEffect } from "react";
import { THEMES, type Theme } from "../types";
import { usePersistentChoice } from "./usePersistentChoice";

const THEME_KEY = "keeper:theme";

function getSystemTheme(): Theme {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function useTheme() {
  const [theme, setTheme] = usePersistentChoice<Theme>(THEME_KEY, THEMES, getSystemTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#14151a" : "#f5b800");
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme(theme === "dark" ? "light" : "dark"), [theme, setTheme]);

  return { theme, toggleTheme };
}
