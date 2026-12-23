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
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-2xl px-4 py-3 sm:px-6">
        <div className="mb-2.5 flex items-center justify-between gap-3">
          <Link
            to="/"
            aria-label="Выйти на главную"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-surface text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 active:scale-95"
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
              className={`h-3 w-3 rounded-full border-2 transition-colors duration-300 ${
                i < answeredQuestions
                  ? "border-slate-900 bg-slate-900"
                  : i === currentQuestionIndex
                    ? "border-slate-900"
                    : "border-slate-300"
              }`}
            />
          ))}
        </div>
      </div>
    </header>
  );
};
