import { Link } from "react-router-dom";
import { Logo } from "~shared/ui/logo";
import { ThemeToggle } from "~shared/ui/theme-toggle";
import { ORGS, OrgId } from "~entities/tanda-config";

/** Первый экран теста: две половины экрана, выбранная заливается жёлтым */
export const OrgPicker = ({ onPick }: { onPick: (id: OrgId) => void }) => (
  <div className="flex min-h-[100dvh] flex-col">
    <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-4 sm:px-6">
      <Link to="/" viewTransition aria-label="TANDA, на главную">
        <Logo />
      </Link>
      <ThemeToggle />
    </div>
    <h1 className="mx-auto w-full max-w-6xl px-4 py-8 font-display text-4xl font-extrabold leading-none tracking-tight text-slate-900 sm:px-6 sm:py-14 sm:text-7xl">
      Куда вы хотите поступить?
    </h1>
    <div className="grid flex-1 sm:grid-cols-2">
      {ORGS.map((o, i) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onPick(o.id)}
          className={`group relative flex cursor-pointer flex-col justify-end overflow-hidden px-4 py-7 text-left sm:py-12 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-sun-400 ${
            i === 0
              ? "bg-ink text-white sm:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]"
              : "bg-white text-slate-900 sm:px-10"
          }`}
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 origin-bottom scale-y-0 bg-sun-400 transition-transform duration-300 ease-out group-hover:scale-y-100 group-active:scale-y-100 motion-reduce:transition-none"
          />
          <span className="relative transition-colors duration-200 group-hover:text-[#0c3524] group-active:text-[#0c3524]">
            <span className="block text-lg">{o.kind}</span>
            <span className="block font-display text-5xl font-extrabold leading-none tracking-tight sm:text-7xl">
              {o.name}
            </span>
            <span className="mt-4 block text-lg">{o.hint}</span>
          </span>
        </button>
      ))}
    </div>
  </div>
);
