import { X } from "lucide-react";
import { Link } from "react-router-dom";
import { ThemeToggle } from "~shared/ui/theme-toggle";

interface QuizHeaderProps {
  currentQuestionIndex: number;
  answeredQuestions: number;
  totalQuestions: number;
}

export const QuizHeader = ({
  currentQuestionIndex,
  answeredQuestions,
  totalQuestions,
}: QuizHeaderProps) => {
  return (
    <header className="sticky top-0 z-20 bg-surface">
      <div className="mx-auto max-w-3xl px-4 py-3 sm:px-6">
        <div className="mb-2.5 flex items-center justify-between gap-3">
          <Link
            to="/"
            aria-label="Выйти на главную"
            className="inline-flex h-10 w-10 items-center justify-center -ml-2.5 rounded-full text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900 active:scale-95"
          >
            <X className="h-5 w-5" />
          </Link>

          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-semibold text-slate-900">
              Вопрос {currentQuestionIndex + 1} из {totalQuestions}
            </span>
          </div>

          <ThemeToggle />
        </div>

        <div
          role="progressbar"
          aria-label="Прогресс теста"
          aria-valuemin={0}
          aria-valuemax={totalQuestions}
          aria-valuenow={answeredQuestions}
          className="flex justify-between"
        >
          {Array.from({ length: totalQuestions }, (_, i) => (
            <span
              key={i}
              className={`relative h-3.5 w-3.5 rounded-full border-2 transition-colors duration-300 sm:h-4 sm:w-4 ${
                i <= currentQuestionIndex ? "border-slate-900" : "border-slate-400"
              }`}
            >
              <span
                className={`absolute -inset-[2.5px] rounded-full bg-slate-900 transition-transform duration-300 ease-out motion-reduce:transition-none ${
                  i < answeredQuestions ? "scale-100" : "scale-0"
                }`}
              />
            </span>
          ))}
        </div>
      </div>
    </header>
  );
};
