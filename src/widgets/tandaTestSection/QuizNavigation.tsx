import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

interface QuizNavigationProps {
  currentQuestionIndex: number;
  totalQuestions: number;
  selectedOption: string | null;
  isSubmitting: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

export const QuizNavigation = ({
  currentQuestionIndex,
  totalQuestions,
  selectedOption,
  isSubmitting,
  onPrevious,
  onNext,
}: QuizNavigationProps) => {
  const isLast = currentQuestionIndex === totalQuestions - 1;

  return (
    <div className="sticky bottom-0 z-20 border-t border-slate-200/90 bg-white/95 backdrop-blur-md pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 pt-3 sm:px-6">
        <button
          type="button"
          onClick={onPrevious}
          disabled={currentQuestionIndex === 0}
          className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 active:scale-95 disabled:cursor-default disabled:opacity-35"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Назад</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={!selectedOption || isSubmitting}
          className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-base font-bold text-white shadow-xs transition-all hover:bg-brand-700 active:scale-[0.985] disabled:cursor-default disabled:bg-slate-200 disabled:text-slate-400"
        >
          <span>{isLast ? "Показать результат" : "Далее"}</span>
          {isLast ? (
            <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
          ) : (
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          )}
        </button>
      </div>
    </div>
  );
};
