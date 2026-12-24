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
}: QuizHeaderProps) => (
  <header className="sticky top-0 z-20 border-b-[3px] border-[var(--line)] bg-white">
    <div className="mx-auto max-w-5xl px-4 py-2.5 sm:px-6 sm:py-4">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <Link
          to="/"
          aria-label="Выйти на главную"
          className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-[var(--line)] px-2.5 font-bold text-slate-900 sm:px-4"
        >
          <X aria-hidden="true" className="h-5 w-5" />
          <span className="hidden sm:inline">Выйти</span>
        </Link>
        <span className="font-display text-sm font-bold text-slate-900 sm:text-base">
          Вопрос {currentQuestionIndex + 1} из {totalQuestions}
        </span>
        <ThemeToggle />
      </div>

      <div
        role="progressbar"
        aria-label="Прогресс теста"
        aria-valuemin={0}
        aria-valuemax={totalQuestions}
        aria-valuenow={answeredQuestions}
        className="flex gap-[3px] sm:gap-1.5"
      >
        {Array.from({ length: totalQuestions }, (_, i) => (
          <span
            key={i}
            className={`h-3 flex-1 rounded border-2 border-[var(--line)] transition-colors duration-300 sm:h-4 sm:rounded-md ${
              i < answeredQuestions ? "bg-violet" : i === currentQuestionIndex ? "bg-lemon" : "bg-white"
            }`}
          />
        ))}
      </div>
    </div>
  </header>
);
