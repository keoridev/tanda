import { ArrowRight, BookOpen, GraduationCap } from "lucide-react";
import { ORGS, OrgId } from "~entities/tanda-config";

const ICONS: Record<OrgId, typeof BookOpen> = {
  comtehno: BookOpen,
  muit: GraduationCap,
};

/** Первый экран теста: куда ученик хочет поступить. Две большие кнопки, ничего лишнего. */
export const OrgPicker = ({ onPick }: { onPick: (id: OrgId) => void }) => (
  <div className="mx-auto flex min-h-[70dvh] max-w-3xl flex-col justify-center px-4 py-10">
    <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
      Куда вы хотите поступить?
    </h1>
    <p className="mt-2 text-slate-600">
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
            className="group flex min-h-40 cursor-pointer flex-col items-start justify-between gap-6 rounded-3xl border-2 border-slate-200 bg-white p-6 text-left transition-colors hover:border-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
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
);
