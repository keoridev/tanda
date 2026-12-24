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
    <div className="sticky bottom-0 z-20 bg-surface pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 pt-3 sm:px-6">
        <button
          type="button"
          onClick={onPrevious}
          className="pop h-13 shrink-0 cursor-pointer bg-white px-5 font-bold text-slate-900"
        >
          {currentQuestionIndex === 0 ? "Сменить выбор" : "Назад"}
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!selectedOption || isSubmitting}
          className="pop h-13 flex-1 cursor-pointer bg-brand-600 px-6 text-base font-bold text-white disabled:cursor-default disabled:bg-slate-200 disabled:text-slate-600 disabled:shadow-none sm:max-w-xs sm:text-lg"
        >
          {isLast ? "Показать результат" : "Далее"}
        </button>
      </div>
    </div>
  );
};
