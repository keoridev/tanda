import { Link } from "react-router-dom";
import { Logo } from "~shared/ui/logo";
import { ThemeToggle } from "~shared/ui/theme-toggle";
import { ORGS, OrgId } from "~entities/tanda-config";

/** Первый экран теста: куда ученик хочет поступить.  */
export const OrgPicker = ({ onPick }: { onPick: (id: OrgId) => void }) => (
  <div className="mx-auto flex min-h-[100dvh] max-w-4xl flex-col px-4 py-6 sm:px-6">
    <div className="flex items-center justify-between">
      <Link to="/" aria-label="TANDA, на главную">
        <Logo />
      </Link>
      <ThemeToggle />
    </div>
    <div className="my-auto py-10">
    <h1 className="font-display text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl">
      Куда вы хотите поступить?
    </h1>
    <div className="mt-8 grid gap-3 sm:grid-cols-2">
      {ORGS.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onPick(o.id)}
          className="cursor-pointer bg-white px-6 py-7 text-left transition-colors hover:bg-sun-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 sm:px-8 sm:py-12 [&:hover_*]:text-ink"
        >
          <span className="block font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {o.kind} {o.name}
          </span>
          <span className="mt-1 block text-slate-600">{o.hint}</span>
        </button>
      ))}
    </div>
    </div>
  </div>
);
