import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg:        "rgb(var(--bg) / <alpha-value>)",
        surface:   "rgb(var(--surface) / <alpha-value>)",
        elev:      "rgb(var(--elev) / <alpha-value>)",
        fg:        "rgb(var(--fg) / <alpha-value>)",
        muted:     "rgb(var(--muted) / <alpha-value>)",
        accent:    "rgb(var(--accent) / <alpha-value>)",
        "accent-fg": "rgb(var(--accent-fg) / <alpha-value>)",
        border:    "rgb(var(--border) / <alpha-value>)",
        danger:    "rgb(var(--danger) / <alpha-value>)",
      },
      borderRadius: {
        card: "1rem",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        serif: ["'EB Garamond'", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
