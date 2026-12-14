import { Link } from "react-router-dom";
import { Logo } from "~shared/ui/logo";

export const HomeHeader = () => {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4">
      <Link to="/" aria-label="TANDA, на главную">
        <Logo />
      </Link>
      <Link
        to="/test"
        className="whitespace-nowrap rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Пройти тест
      </Link>
    </header>
  );
};
