import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useQuizLogic } from "~features/tandaQuiz";
import {
  clearStudentOrg,
  readStudentOrg,
  saveStudentOrg,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { OrgPicker } from "./ui/OrgPicker";
import { PreloaderTest } from "~shared/ui/preloader";
import {
  QuizHeader,
  QuestionCard,
  OptionsList,
  QuizNavigation,
} from "~widgets/tandaTestSection";

const QuizInner = ({ onChangeOrg }: { onChangeOrg: () => void }) => {
  const navigate = useNavigate();

  const {
    currentQuestionIndex,
    currentQuestion,
    direction,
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

  // Управление с клавиатуры (1..9, A..Z, стрелки, Enter)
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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [currentQuestionIndex]);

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
      <div className="mx-auto max-w-md px-5 py-20 text-center">
        <p className="mb-4 text-rose-600">{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="h-12 w-full cursor-pointer rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white"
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
      <div className="mx-auto max-w-md px-5 py-20 text-center">
        <p className="mb-4 text-slate-500">В тесте пока нет активных вопросов.</p>
        <Link to="/admin" className="font-semibold text-brand-600 underline">
          Открыть админ-панель
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-surface">
      <QuizHeader
        currentQuestionIndex={currentQuestionIndex}
        answeredQuestions={answeredCount}
        totalQuestions={totalQuestions}
      />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-5 sm:px-6 sm:py-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: direction > 0 ? 28 : -28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -28 : 28 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="rounded-xl border border-slate-300 bg-white p-5 sm:p-8"
          >
            <QuestionCard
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
          </motion.div>
        </AnimatePresence>
      </main>

      <QuizNavigation
        currentQuestionIndex={currentQuestionIndex}
        totalQuestions={totalQuestions}
        selectedOption={selectedOption}
        isSubmitting={isSubmitting}
        onPrevious={currentQuestionIndex === 0 ? onChangeOrg : handlePreviousQuestion}
        onNext={handleNextQuestion}
      />
    </div>
  );
};

/** Ученик сначала выбирает систему (если не пришёл по ссылке преподавателя) */
export const QuizPage = () => {
  const setOrg = useTandaConfigStore((s) => s.setOrg);
  const [org, setChosen] = useState(readStudentOrg);
  const storeOrg = useTandaConfigStore((s) => s.org);

  // админ мог переключить систему в этом же браузере
  useEffect(() => {
    if (org && storeOrg !== org) setOrg(org);
  }, [org, storeOrg, setOrg]);

  if (!org) {
    return (
      <OrgPicker
        onPick={(id) => {
          saveStudentOrg(id);
          sessionStorage.removeItem("tanda_quiz_progress");
          setOrg(id);
          setChosen(id);
        }}
      />
    );
  }
  return storeOrg === org ? (
    <QuizInner
      key={org}
      onChangeOrg={() => {
        clearStudentOrg();
        setChosen(null);
      }}
    />
  ) : null;
};
