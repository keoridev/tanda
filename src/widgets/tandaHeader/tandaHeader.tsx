import { Link } from "react-router-dom";
import { Logo } from "~shared/ui/logo";
import { ThemeToggle } from "~shared/ui/theme-toggle";

export const HomeHeader = () => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <Link to="/" aria-label="TANDA, на главную" className="shrink-0">
          <Logo compact />
        </Link>
        <div className="flex items-center gap-2">
        <ThemeToggle />
        <Link
          to="/test"
          className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700 active:scale-[0.98]"
        >
          Пройти тест
        </Link>
        </div>
      </div>
    </header>
  );
};
