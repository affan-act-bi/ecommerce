export const THEME_MODE_OPTIONS = [
  {
    label: "Light",
    value: "light",
  },
  {
    label: "Dark",
    value: "dark",
  },
] as const;

export const THEME_MODE_VALUES = THEME_MODE_OPTIONS.map((m) => m.value);

export type ThemeMode = (typeof THEME_MODE_VALUES)[number];

// --- generated:themePresets:start ---

export const THEME_PRESET_OPTIONS = [
  {
    label: "Default",
    value: "default",
    primary: {
      light: "oklch(0.205 0 0)",
      dark: "oklch(0.922 0 0)",
    },
  },
  {
    label: "Compact Blue",
    value: "compact-blue",
    primary: {
      light: "oklch(0.45 0.18 240)",
      dark: "oklch(0.65 0.15 240)",
    },
  },
  {
    label: "Compact Green",
    value: "compact-green",
    primary: {
      light: "oklch(0.42 0.16 140)",
      dark: "oklch(0.62 0.14 140)",
    },
  },
  {
    label: "Corporate",
    value: "corporate",
    primary: {
      light: "#6eb6eb",
      dark: "#6eb6eb",
    },
  },
  {
    label: "Modern",
    value: "modern",
    primary: {
      light: "oklch(0.5 0.15 260)",
      dark: "oklch(0.6 0.15 260)",
    },
  },
  {
    label: "Tangerine",
    value: "tangerine",
    primary: {
      light: "oklch(0.64 0.17 36.44)",
      dark: "oklch(0.64 0.17 36.44)",
    },
  },
] as const;

export const THEME_PRESET_VALUES = THEME_PRESET_OPTIONS.map((p) => p.value);

export type ThemePreset = (typeof THEME_PRESET_OPTIONS)[number]["value"];

// --- generated:themePresets:end ---
