import { ArrowLeft } from "lucide-react";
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
    <div className="flex justify-between items-center">
      <button
        type="button"
        onClick={onPrevious}
        disabled={currentQuestionIndex === 0}
        className="py-2 text-sm text-gray-500 hover:text-gray-900 disabled:opacity-30 cursor-pointer disabled:cursor-default"
      >
        <ArrowLeft aria-hidden="true" className="mr-1 inline h-4 w-4" />
          Назад
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={!selectedOption || isSubmitting}
        className="px-5 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-medium cursor-pointer disabled:opacity-30 disabled:cursor-default"
      >
        {isLast ? "Завершить" : "Далее"}
      </button>
    </div>
  );
};
