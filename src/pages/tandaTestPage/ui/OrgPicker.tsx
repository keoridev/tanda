import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, GraduationCap } from "lucide-react";
import { Logo } from "~shared/ui/logo";
import { ORGS, OrgId } from "~entities/tanda-config";

const ICONS: Record<OrgId, typeof BookOpen> = {
  comtehno: BookOpen,
  muit: GraduationCap,
};

/** Первый экран теста: куда ученик хочет поступить. Две большие кнопки, ничего лишнего. */
export const OrgPicker = ({ onPick }: { onPick: (id: OrgId) => void }) => (
  <div className="mx-auto flex min-h-[100dvh] max-w-4xl flex-col px-4 py-6 sm:px-6">
    <Link to="/" aria-label="TANDA, на главную" className="self-start">
      <Logo />
    </Link>
    <div className="my-auto py-10">
    <h1 className="font-display text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl">
      Куда вы хотите поступить?
    </h1>
    <p className="mt-3 text-lg text-slate-600">
      Выберите одно, и мы зададим вопросы именно для него.
    </p>
    <div className="mt-8 grid gap-4 sm:grid-cols-2">
      {ORGS.map((o) => {
        const Icon = ICONS[o.id];
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onPick(o.id)}
            className="group flex min-h-56 cursor-pointer flex-col items-start justify-between gap-8 rounded-xl border border-slate-300 bg-white p-6 text-left transition-[border-color,box-shadow] hover:border-ink hover:shadow-[6px_6px_0_0_var(--color-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-ink text-white">
              <Icon className="h-6 w-6" />
            </span>
            <span>
              <span className="block font-display text-2xl font-bold text-slate-900">
                {o.kind} {o.name}
              </span>
              <span className="mt-1 block text-sm text-slate-600">{o.hint}</span>
            </span>
            <span className="flex items-center gap-2 text-sm font-semibold text-brand-700">
              Начать тест
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        );
      })}
    </div>
    </div>
  </div>
);
