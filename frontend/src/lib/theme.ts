export const THEMES = ["light", "dark", "parchment", "calm"] as const;
export type Theme = (typeof THEMES)[number];

const KEY = "famdash.theme";

export function getStoredTheme(): Theme {
  const v = localStorage.getItem(KEY);
  return (THEMES as readonly string[]).includes(v ?? "") ? (v as Theme) : "light";
}

export function setTheme(theme: Theme): void {
  localStorage.setItem(KEY, theme);
  document.documentElement.dataset.theme = theme;
}

export function applyStoredTheme(): void {
  setTheme(getStoredTheme());
}
