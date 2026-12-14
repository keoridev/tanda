import { FC, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles,
  Trophy,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { ProfessionCard } from "~features/tandaStrongSides";
import { ResultChartProps } from "~features/tandaResults";
import {
  calculateFacultyMatches,
  useTandaConfigStore,
} from "~entities/tanda-config";

export const StrongSection: FC<ResultChartProps> = ({ results }) => {
  const navigate = useNavigate();
  const faculties = useTandaConfigStore((s) => s.faculties);
  const skills = useTandaConfigStore((s) => s.skills);
  const questions = useTandaConfigStore((s) => s.questions);
  const topCount = useTandaConfigStore((s) => s.settings.topFacultiesCount);

  const [showAll, setShowAll] = useState(false);

  const hasPositiveScore = useMemo(
    () => Object.values(results || {}).some((score) => Number(score) > 0),
    [results],
  );

  const allMatches = useMemo(() => {
    if (!hasPositiveScore) return [];
    return calculateFacultyMatches(faculties, skills, questions, results);
  }, [faculties, skills, questions, results, hasPositiveScore]);

  if (!hasPositiveScore || allMatches.length === 0) {
    return (
      <div className="max-w-7xl mx-auto py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16 px-6 bg-white rounded-3xl shadow-lg border border-gray-100"
        >
          <div className="mb-6 flex justify-center">
            <div className="p-4 bg-gradient-to-br from-orange-400 to-amber-500 rounded-2xl shadow-md inline-flex">
              <AlertCircle className="w-9 h-9 text-white" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3">
            Результаты пока не сформированы
          </h3>
          <p className="text-base sm:text-lg text-gray-500 max-w-lg mx-auto mb-7">
            Пройдите профориентационный тест, чтобы узнать свои сильные навыки и подходящие факультеты
          </p>
          <button
            onClick={() => navigate("/test")}
            className="px-7 py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl shadow-md transition-all cursor-pointer"
          >
            Перейти к тесту
          </button>
        </motion.div>
      </div>
    );
  }

  const visibleMatches = showAll
    ? allMatches
    : allMatches.slice(0, Math.max(1, topCount));
  const hasMore = allMatches.length > Math.max(1, topCount);

  return (
    <section className="py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center bg-teal-50 border border-teal-200/70 px-5 py-2 rounded-full mb-4">
          <Sparkles className="w-4 h-4 text-brand-600 mr-2" />
          <span className="text-brand-600 text-sm font-semibold">
            Персональный рейтинг факультетов
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3 tracking-tight">
          Факультеты и профессии, которые вам подходят
        </h2>
        <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
          Рейтинг рассчитан на основе ваших ответов и того, на какие навыки больше опирается каждый факультет
        </p>
      </motion.div>

      <div className="space-y-10">
        {visibleMatches.map((item, index) => (
          <ProfessionCard
            key={item.faculty.id}
            data={{
              facultyName: item.faculty.name,
              facultyCode: item.faculty.code,
              duration: item.faculty.duration,
              accentColor: item.faculty.accentColor,
              professions: item.faculty.professions,
              image: item.faculty.image,
              reason: item.faculty.reason,
              description: item.faculty.description,
              contributions: item.contributions,
            }}
            score={item.matchPercent}
            index={index}
            skill={item.dominantSkill?.name || "Комплексный профиль"}
          />
        ))}
      </div>

      {hasMore && (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white hover:bg-gray-50 border border-gray-200 text-sm font-semibold text-gray-700 shadow-xs transition-all cursor-pointer"
          >
            {showAll ? (
              <>
                Показать только Топ-{topCount}
                <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                Показать все факультеты ({allMatches.length})
                <ChevronDown className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      )}

      <div className="mt-12 text-center">
        <div className="inline-flex items-center px-5 py-3 bg-white rounded-2xl border border-gray-200/80 shadow-2xs">
          <Trophy className="w-5 h-5 text-amber-500 mr-2.5" />
          <span className="text-sm text-gray-700 font-medium">
            Лидер совместимости:{" "}
            <strong className="text-gray-900">
              {allMatches[0]?.faculty.name} ({allMatches[0]?.matchPercent}%)
            </strong>
          </span>
        </div>
      </div>
    </section>
  );
};
