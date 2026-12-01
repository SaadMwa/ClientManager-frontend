import { createContext } from "react";

export type ThemePreference = "light" | "dark" | "system";

export interface ThemeContextValue {
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  isDark: boolean;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
