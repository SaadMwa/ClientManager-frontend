import { useEffect, useLayoutEffect, useState } from "react";
import { ThemeContext, type ThemePreference } from "./themeCore";

const getStoredTheme = (): ThemePreference => {
  const stored = window.localStorage.getItem("theme");
  return stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
};

const getSystemDark = () => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setTheme] = useState<ThemePreference>(getStoredTheme);
  const [systemDark, setSystemDark] = useState(getSystemDark);
  const isDark = theme === "dark" || (theme === "system" && systemDark);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    window.localStorage.setItem("theme", theme);
  }, [isDark, theme]);

  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!media) return;

    const updateSystemTheme = () => setSystemDark(media.matches);
    updateSystemTheme();
    media.addEventListener("change", updateSystemTheme);
    return () => media.removeEventListener("change", updateSystemTheme);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
};
