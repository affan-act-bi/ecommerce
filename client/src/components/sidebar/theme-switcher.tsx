"use client";

import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";

import { updateThemeMode } from "@/lib/theme-utils";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

export function ThemeSwitcher() {
  const themeMode = usePreferencesStore((s) => s.themeMode);
  const setThemeMode = usePreferencesStore((s) => s.setThemeMode);

  const handleValueChange = () => {
    const newTheme = themeMode === "dark" ? "light" : "dark";
    updateThemeMode(newTheme);
    setThemeMode(newTheme);
    // Store in localStorage for persistence
    if (typeof window !== "undefined") {
      localStorage.setItem("theme_mode", newTheme);
    }
  };

  return (
    <Button size="icon" variant="ghost" onClick={handleValueChange}>
      {themeMode === "dark" ? <Sun /> : <Moon />}
    </Button>
  );
}
