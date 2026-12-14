import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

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
    totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0;

  return (
    <div>
      <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
        <Link to="/" className="hover:text-gray-900">
          <ArrowLeft aria-hidden="true" className="mr-1 inline h-4 w-4" />
          На главную
        </Link>
        <span className="tabular-nums">
          Вопрос {currentQuestionIndex + 1} из {totalQuestions}
        </span>
      </div>
      <div className="h-1 bg-gray-100 rounded-full">
        <div
          className="h-full bg-brand-600 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
