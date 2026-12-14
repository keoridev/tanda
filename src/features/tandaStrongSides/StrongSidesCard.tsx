import { FC, useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Star,
  CheckCircle2,
  GraduationCap,
  Briefcase,
  Rocket,
  ChevronDown,
  ChevronUp,
  Layers,
} from "lucide-react";
import { SkillContribution } from "~entities/tanda-config";

export interface FacultyCardData {
  facultyName?: string;
  facultyCode?: string;
  duration?: string;
  accentColor?: string;
  testLink?: string;
  professions?: string[] | { profession: string }[];
  groups?: string[];
  image?: string;
  backgroundColor?: string;
  reason?: string;
  description?: string;
  contributions?: SkillContribution[];
}

const AnimatedScore: FC<{ score: number }> = ({ score }) => {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const duration = 950;
    let frameId: number;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(score * easedProgress));

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    const timer = setTimeout(() => {
      frameId = requestAnimationFrame(animate);
    }, 200);

    return () => {
      clearTimeout(timer);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [score]);

  return (
    <span className="font-extrabold text-2xl sm:text-3xl bg-gradient-to-r from-amber-300 to-yellow-400 bg-clip-text text-transparent">
      {displayScore}%
    </span>
  );
};

const ExpandableBlock: FC<{
  title: string;
  content: string;
  icon: React.ReactNode;
}> = ({ title, content, icon }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isLong = (content?.length || 0) > 220;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gradient-to-br from-brand-600 to-teal-500 rounded-xl shadow-xs text-white">
          {icon}
        </div>
        <h4 className="text-lg font-bold text-gray-900">{title}</h4>
      </div>
      <div className="p-5 bg-gray-50/90 rounded-2xl border border-gray-100">
        <p
          className={`text-sm sm:text-base text-gray-700 leading-relaxed ${
            isLong && !isExpanded ? "max-lg:line-clamp-4" : ""
          }`}
        >
          {content || "Описание настраивается в админ-панели."}
        </p>
        {isLong && (
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="lg:hidden inline-flex items-center gap-1 mt-2.5 text-xs font-semibold text-brand-600 cursor-pointer"
          >
            {isExpanded ? (
              <>
                Свернуть <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                Читать полностью <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export const ProfessionCard: FC<{
  data: FacultyCardData;
  score: number;
  index: number;
  skill: string;
}> = ({ data, score, index, skill }) => {
  const professionsList = Array.isArray(data.professions)
    ? data.professions.map((p) =>
        typeof p === "string" ? p : p.profession || String(p),
      )
    : [];

  const accent = data.accentColor || "#0D9488";
  const rankBadges = [
    "№1 · Лучшее совпадение",
    "№2 · Отличная альтернатива",
    "№3 · Перспективное направление",
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        delay: Math.min(index * 0.08, 0.3),
        duration: 0.55,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -4 }}
      className="group relative"
    >
      <div className="flex flex-col lg:flex-row bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden">
        {/* Левая цветная витрина факультета */}
        <div
          className="lg:w-[420px] xl:w-[460px] flex-shrink-0 relative overflow-hidden p-7 sm:p-8 flex flex-col justify-between text-white"
          style={{
            background: `linear-gradient(145deg, ${accent} 0%, ${accent}dd 55%, #0f172a 140%)`,
          }}
        >
          <div className="absolute -top-20 -right-20 w-56 h-56 bg-white/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 space-y-5">
            {/* Верхние бейджи рейтинга и совместимости */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-xs font-bold tracking-wide">
                {rankBadges[index] || `№${index + 1} в рейтинге`}
              </span>

              <div className="flex items-center bg-gray-950/75 backdrop-blur-md px-4 py-2 rounded-full shadow-lg border border-white/15">
                <Star className="w-5 h-5 text-yellow-400 fill-current mr-2" />
                <AnimatedScore score={score} />
              </div>
            </div>

            {/* Код и название факультета */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                {data.facultyCode && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white text-gray-900 font-extrabold text-xs">
                    <GraduationCap className="w-3.5 h-3.5" />
                    {data.facultyCode}
                  </span>
                )}
                {data.duration && (
                  <span className="text-xs text-white/80 font-medium">
                    {data.duration}
                  </span>
                )}
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                {data.facultyName || skill}
              </h3>
            </div>

            {/* Кем работать: профессии */}
            {professionsList.length > 0 && (
              <div>
                <div className="text-[11px] uppercase tracking-wider text-white/75 font-semibold mb-2">
                  Кем работают выпускники:
                </div>
                <div className="flex flex-wrap gap-2">
                  {professionsList.map((prof, idx) => (
                    <span
                      key={idx}
                      className="px-3.5 py-1.5 rounded-xl bg-white/95 text-gray-900 font-semibold text-xs sm:text-sm shadow-sm"
                    >
                      {prof}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Изображение */}
          {data.image && (
            <div className="relative z-10 mt-6 flex justify-center">
              <img
                src={data.image}
                alt={data.facultyName || skill}
                className="max-h-56 w-auto object-contain drop-shadow-xl transform group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          )}
        </div>

        {/* Правая аналитическая часть */}
        <div className="flex-1 p-6 sm:p-8 space-y-6 bg-white flex flex-col justify-between">
          <div className="space-y-6">
            {/* За счёт каких навыков подошёл факультет */}
            {data.contributions && data.contributions.length > 0 && (
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-600 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-brand-600" />
                    Профиль навыков факультета и ваш вклад
                  </span>
                  <span className="text-xs text-gray-500">
                    Главный упор: <strong className="text-gray-800">{skill}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.contributions.slice(0, 4).map((c) => (
                    <div key={c.skillId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-800 truncate pr-2">
                          {c.skillName}
                        </span>
                        <span className="text-gray-500 whitespace-nowrap">
                          вес <strong className="text-gray-700">{c.weightSharePercent}%</strong> · вы{" "}
                          <strong style={{ color: c.color }}>
                            {c.userSkillPercent}%
                          </strong>
                        </span>
                      </div>
                      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${c.userSkillPercent}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.7, ease: "easeOut" }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: c.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <ExpandableBlock
              title="Почему этот факультет вам подходит"
              content={data.reason || ""}
              icon={<CheckCircle2 className="w-5 h-5" />}
            />

            <ExpandableBlock
              title="О факультете и программе обучения"
              content={data.description || ""}
              icon={<Briefcase className="w-5 h-5" />}
            />
          </div>

          <div className="pt-2 flex items-center justify-between text-xs text-gray-400 border-t border-gray-100">
            <span>Рассчитано по матрице весов факультета</span>
            <span className="inline-flex items-center text-brand-600 font-semibold">
              <Rocket className="w-4 h-4 mr-1.5" />
              Высокий потенциал роста
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
