import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const KEY = "tanda_theme";
type Theme = "light" | "dark";

/** Тема по умолчанию берётся из настроек системы; выбор ученика запоминается. */
const readTheme = (): Theme => {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    /* хранилище недоступно, берём системную тему */
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const apply = (theme: Theme) =>
  document.documentElement.classList.toggle("dark", theme === "dark");

export const ThemeToggle = ({ className = "" }: { className?: string }) => {
  const [theme, setTheme] = useState<Theme>(readTheme);

  useEffect(() => {
    apply(theme);
  }, [theme]);

  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => {
        try {
          localStorage.setItem(KEY, next);
        } catch {
          /* не страшно: тема просто не запомнится */
        }
        setTheme(next);
      }}
      aria-label={theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
      title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
      className={`inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:border-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${className}`}
    >
      {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
};
