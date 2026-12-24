import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap, School } from "lucide-react";
import { Logo } from "~shared/ui/logo";
import { ThemeToggle } from "~shared/ui/theme-toggle";
import { ORGS, OrgId } from "~entities/tanda-config";

/** Первый экран теста: две большие цветные кнопки */
export const OrgPicker = ({ onPick }: { onPick: (id: OrgId) => void }) => (
  <div className="mx-auto flex min-h-[100dvh] w-full max-w-5xl flex-col px-4 pb-6 pt-4 sm:px-6">
    <div className="flex items-center justify-between">
      <Link to="/" viewTransition aria-label="TANDA, на главную">
        <Logo />
      </Link>
      <ThemeToggle />
    </div>
    <div className="flex flex-1 flex-col justify-center py-6">
      <h1 className="font-display text-[1.75rem] font-extrabold leading-tight text-slate-900 sm:text-5xl">
        Куда вы хотите поступить?
      </h1>
      <div className="mt-6 grid gap-5 sm:mt-10 sm:grid-cols-2 sm:gap-7">
        {ORGS.map((o, i) => {
          const Icon = i === 0 ? School : GraduationCap;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => onPick(o.id)}
              className={`box group flex cursor-pointer flex-col items-start p-5 text-left text-night transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600 active:translate-y-0.5 motion-reduce:transform-none sm:min-h-80 sm:p-8 ${
                i === 0 ? "bg-lemon" : "bg-mint"
              }`}
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-[3px] border-night bg-[#fff] sm:h-20 sm:w-20">
                <Icon aria-hidden="true" className="h-7 w-7 sm:h-10 sm:w-10" />
              </span>
              <span className="mt-4 block font-bold sm:mt-auto sm:pt-8 sm:text-lg">{o.kind}</span>
              <span className="block font-display text-3xl font-extrabold leading-tight sm:text-5xl">
                {o.name}
              </span>
              <span className="mt-3 flex w-full items-end justify-between gap-3 sm:text-lg">
                {o.hint}
                <ArrowRight aria-hidden="true" className="h-7 w-7 shrink-0" />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  </div>
);
