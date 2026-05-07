import { useState } from "react";
import { Palette } from "lucide-react";
import { THEMES, getStoredTheme, setTheme, type Theme } from "@/lib/theme";

const LABEL: Record<Theme, string> = {
  light: "Light",
  dark: "Dark",
  parchment: "Parchment",
  calm: "Calm",
};

export function ThemePicker() {
  const [current, setCurrent] = useState<Theme>(getStoredTheme());
  return (
    <label className="btn cursor-pointer">
      <Palette className="h-4 w-4" aria-hidden />
      <select
        className="bg-transparent outline-none"
        value={current}
        onChange={(e) => {
          const t = e.target.value as Theme;
          setTheme(t);
          setCurrent(t);
        }}
      >
        {THEMES.map((t) => (
          <option key={t} value={t}>
            {LABEL[t]}
          </option>
        ))}
      </select>
    </label>
  );
}
