import { X } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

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
  const progress =
    totalQuestions > 0
      ? Math.max(4, Math.round((answeredQuestions / totalQuestions) * 100))
      : 0;

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-2xl px-4 py-3 sm:px-6">
        <div className="mb-2.5 flex items-center justify-between gap-3">
          <Link
            to="/"
            aria-label="Выйти на главную"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-surface text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 active:scale-95"
          >
            <X className="h-5 w-5" />
          </Link>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-brand-50 px-3 py-1 font-display text-xs font-bold text-brand-700">
              Вопрос {currentQuestionIndex + 1} из {totalQuestions}
            </span>
          </div>

          <span className="w-10 text-right font-display text-xs font-semibold text-slate-500 tabular-nums">
            {Math.round((answeredQuestions / Math.max(1, totalQuestions)) * 100)}%
          </span>
        </div>

        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
          <motion.div
            className="h-full rounded-full bg-brand-600"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 220, damping: 28 }}
          />
        </div>
      </div>
    </header>
  );
};
