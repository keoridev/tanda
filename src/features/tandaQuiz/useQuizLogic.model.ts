import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import {
  calculateSkillScoresFromAnswers,
  QuizQuestionConfig,
  saveResultOrg,
  useTandaConfigStore,
} from "~entities/tanda-config";

const PROGRESS_KEY = "tanda_quiz_progress";
const ADVANCE_MS = 220;

const readProgress = (): { index: number; answers: Record<string, string> } => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(PROGRESS_KEY) || "null");
    if (saved?.answers) return saved;
  } catch {
    // повреждённые данные: начинаем заново
  }
  return { index: 0, answers: {} };
};

export const useQuizLogic = () => {
  const allQuestions = useTandaConfigStore((s) => s.questions);
  const skills = useTandaConfigStore((s) => s.skills);
  const settings = useTandaConfigStore((s) => s.settings);
  const org = useTandaConfigStore((s) => s.org);

  const quizQuestions: QuizQuestionConfig[] = useMemo(
    () => allQuestions.filter((q) => q.enabled),
    [allQuestions],
  );

  const [saved] = useState(readProgress);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(saved.index);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [answers, setAnswers] = useState<Record<string, string>>(saved.answers);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isTestFinished, setIsTestFinished] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(settings.autoAdvanceDefault);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (isTestFinished) {
      sessionStorage.removeItem(PROGRESS_KEY);
    } else {
      sessionStorage.setItem(
        PROGRESS_KEY,
        JSON.stringify({ index: currentQuestionIndex, answers }),
      );
    }
  }, [currentQuestionIndex, answers, isTestFinished]);

  // Clamp index if questions count changed
  useEffect(() => {
    if (
      quizQuestions.length > 0 &&
      currentQuestionIndex >= quizQuestions.length
    ) {
      setCurrentQuestionIndex(quizQuestions.length - 1);
    }
  }, [quizQuestions.length, currentQuestionIndex]);

  const currentQuestion = quizQuestions[currentQuestionIndex] || null;
  const selectedOption = currentQuestion
    ? answers[currentQuestion.id] || null
    : null;

  const { byId: resultsById, byName: results } = useMemo(
    () => calculateSkillScoresFromAnswers(quizQuestions, skills, answers),
    [quizQuestions, skills, answers],
  );

  const answeredCount = useMemo(
    () => quizQuestions.filter((q) => Boolean(answers[q.id])).length,
    [quizQuestions, answers],
  );

  const finalizeQuiz = useCallback(
    (finalAnswers: Record<string, string>) => {
      const computed = calculateSkillScoresFromAnswers(
        quizQuestions,
        skills,
        finalAnswers,
      );
      // Save both name-keyed (for legacy compatibility) and id-keyed scores
      const combinedPayload: Record<string, number> = {
        ...computed.byName,
        ...computed.byId,
      };
      localStorage.setItem("quizResults", JSON.stringify(combinedPayload));
      localStorage.setItem("quizResultsByName", JSON.stringify(computed.byName));
      localStorage.setItem("quizResultsById", JSON.stringify(computed.byId));

      saveResultOrg(org);

      setIsTestFinished(true);
    },
    [quizQuestions, skills, org],
  );

  const advanceOrFinish = useCallback(
    (nextAnswers: Record<string, string>) => {
      if (currentQuestionIndex < quizQuestions.length - 1) {
        setDirection(1);
        setCurrentQuestionIndex((prev) => prev + 1);
      } else {
        finalizeQuiz(nextAnswers);
      }
      setIsTransitioning(false);
    },
    [currentQuestionIndex, quizQuestions.length, finalizeQuiz],
  );

  const handleOptionSelect = useCallback(
    (value: string) => {
      if (!currentQuestion || isTransitioning) return;

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      const nextAnswers = {
        ...answers,
        [currentQuestion.id]: value,
      };
      setAnswers(nextAnswers);

      if (autoAdvance) {
        setIsTransitioning(true);
        timerRef.current = setTimeout(() => {
          advanceOrFinish(nextAnswers);
        }, Math.min(settings.autoAdvanceDelayMs || ADVANCE_MS, ADVANCE_MS));
      }
    },
    [
      currentQuestion,
      isTransitioning,
      answers,
      autoAdvance,
      advanceOrFinish,
      settings.autoAdvanceDelayMs,
    ],
  );

  const handleNextQuestion = useCallback(() => {
    if (!currentQuestion || !answers[currentQuestion.id] || isTransitioning) {
      return;
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    advanceOrFinish(answers);
  }, [currentQuestion, answers, isTransitioning, advanceOrFinish]);

  const handlePreviousQuestion = useCallback(() => {
    if (currentQuestionIndex > 0) {
      if (timerRef.current) clearTimeout(timerRef.current);
      setIsTransitioning(false);
      setDirection(-1);
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  }, [currentQuestionIndex]);

  const goToQuestion = useCallback(
    (targetIndex: number) => {
      if (
        targetIndex < 0 ||
        targetIndex >= quizQuestions.length ||
        targetIndex === currentQuestionIndex
      ) {
        return;
      }
      // Allow jumping to any already answered question or the immediate next unanswered one
      const targetQuestion = quizQuestions[targetIndex];
      const previousQuestion =
        targetIndex > 0 ? quizQuestions[targetIndex - 1] : null;
      const canJump =
        targetIndex < currentQuestionIndex ||
        Boolean(answers[targetQuestion.id]) ||
        (previousQuestion ? Boolean(answers[previousQuestion.id]) : true);

      if (!canJump) return;

      if (timerRef.current) clearTimeout(timerRef.current);
      setIsTransitioning(false);
      setDirection(targetIndex > currentQuestionIndex ? 1 : -1);
      setCurrentQuestionIndex(targetIndex);
    },
    [quizQuestions, currentQuestionIndex, answers],
  );

  return {
    currentQuestionIndex,
    currentQuestion,
    direction,
    answers,
    answeredCount,
    selectedOption,
    handleOptionSelect,
    handleNextQuestion,
    handlePreviousQuestion,
    goToQuestion,
    autoAdvance,
    setAutoAdvance,
    results,
    resultsById,
    isTestFinished,
    isSubmitting: isTransitioning,
    totalQuestions: quizQuestions.length,
    loading: false,
    error: null as string | null,
    quizQuestions,
    showLeadForm: settings.showLeadForm,
  };
};
