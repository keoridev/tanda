import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuizLogic } from "~features/tandaQuiz";
import { PreloaderTest } from "~shared/ui/preloader";
import {
  QuizHeader,
  QuestionCard,
  OptionsList,
  QuizNavigation,
} from "~widgets/tandaTestSection";

export const QuizPage = () => {
  const navigate = useNavigate();

  const {
    currentQuestionIndex,
    currentQuestion,
    answeredCount,
    selectedOption,
    handleOptionSelect,
    handleNextQuestion,
    handlePreviousQuestion,
    results,
    resultsById,
    isTestFinished,
    isSubmitting,
    totalQuestions,
    loading,
    error,
    quizQuestions,
    showLeadForm,
  } = useQuizLogic();

  // Удобное управление с клавиатуры (1..9, A..Z, стрелки, Enter)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        !currentQuestion ||
        isTestFinished ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePreviousQuestion();
        return;
      }
      if (e.key === "ArrowRight" || e.key === "Enter") {
        if (selectedOption) {
          e.preventDefault();
          handleNextQuestion();
        }
        return;
      }

      const num = parseInt(e.key, 10);
      if (!Number.isNaN(num) && num >= 1 && num <= currentQuestion.options.length) {
        e.preventDefault();
        handleOptionSelect(currentQuestion.options[num - 1].value);
        return;
      }

      const upper = e.key.toUpperCase();
      const matchedOpt = currentQuestion.options.find(
        (o) => o.value.toUpperCase() === upper,
      );
      if (matchedOpt) {
        e.preventDefault();
        handleOptionSelect(matchedOpt.value);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    currentQuestion,
    isTestFinished,
    selectedOption,
    handleOptionSelect,
    handleNextQuestion,
    handlePreviousQuestion,
  ]);

  // Новый вопрос всегда виден сверху (важно на телефоне)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentQuestionIndex]);

  // Редирект после завершения
  useEffect(() => {
    if (isTestFinished) {
      const combined = { ...results, ...resultsById };
      if (showLeadForm) {
        navigate("/login", { state: { quizResults: combined } });
      } else {
        navigate("/result", { state: { quizResults: combined } });
      }
    }
  }, [isTestFinished, showLeadForm, results, resultsById, navigate]);

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-20 text-center">
        <p className="text-red-600 mb-4">{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-medium cursor-pointer"
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  if (loading || isTestFinished) {
    return <PreloaderTest />;
  }

  if (quizQuestions.length === 0 || !currentQuestion) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-20 text-center">
        <p className="text-gray-500 mb-4">В тесте пока нет активных вопросов.</p>
        <Link to="/admin" className="text-brand-600 underline">
          Открыть админ-панель
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <QuizHeader
          currentQuestionIndex={currentQuestionIndex}
          answeredQuestions={answeredCount}
          totalQuestions={totalQuestions}
        />
        <QuestionCard
          key={currentQuestion.id}
          question={currentQuestion.text}
          hint={currentQuestion.hint}
        >
          <OptionsList
            options={currentQuestion.options}
            selectedOption={selectedOption}
            isSubmitting={isSubmitting}
            onOptionSelect={handleOptionSelect}
          />
        </QuestionCard>
        <div className="border-t border-slate-100 pt-5">
          <QuizNavigation
            currentQuestionIndex={currentQuestionIndex}
            totalQuestions={totalQuestions}
            selectedOption={selectedOption}
            isSubmitting={isSubmitting}
            onPrevious={handlePreviousQuestion}
            onNext={handleNextQuestion}
          />
        </div>
      </div>
    </div>
  );
};
