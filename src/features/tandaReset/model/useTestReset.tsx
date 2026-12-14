import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

export const useTestReset = () => {
  const navigate = useNavigate();

  const resetTest = useCallback(() => {
    localStorage.removeItem("quizResults");
    localStorage.removeItem("quizResultsById");
    localStorage.removeItem("quizResultsByName");
    navigate("/test");
  }, [navigate]);

  return { resetTest };
};
