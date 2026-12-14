import { useMemo, useState, useEffect } from "react";
import { ChartData } from "~entities/result-chart";
import {
  normalizeSkillScoresMap,
  renderSkillIcon,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { Award, TrendingUp, Star, Target } from "lucide-react";

const hexToGradient = (hex: string) =>
  `linear-gradient(135deg, ${hex} 0%, ${hex}cc 100%)`;

export const useResultChart = (results: { [key: string]: number }) => {
  const skills = useTandaConfigStore((s) => s.skills);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 1024 : false,
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const { data, radarData, isEmpty, totalScore, averageScore } = useMemo(() => {
    const { byId } = normalizeSkillScoresMap(skills, results);

    const allItems: ChartData[] = skills.map((skill) => {
      const rawScore = byId[skill.id] || 0;
      const clampedScore = Math.max(0, rawScore);
      return {
        name: skill.name,
        absoluteValue: clampedScore,
        value: 0,
        icon: renderSkillIcon(skill.iconName, 20),
        color: skill.color,
        gradient: hexToGradient(skill.color),
      };
    });

    const total = allItems.reduce((acc, item) => acc + item.absoluteValue, 0);
    const activeCount = allItems.filter((i) => i.absoluteValue > 0).length;
    const average = allItems.length > 0 ? total / allItems.length : 0;

    const withPercentages = allItems.map((item) => ({
      ...item,
      value: total > 0 ? Math.round((item.absoluteValue / total) * 100) : 0,
    }));

    const sortedData = [...withPercentages].sort((a, b) => {
      if (b.value !== a.value) return b.value - a.value;
      return b.absoluteValue - a.absoluteValue;
    });

    return {
      data: sortedData,
      // Keep original skill order for RadarChart so axes remain stable & symmetric
      radarData: withPercentages,
      isEmpty: total === 0 || activeCount === 0,
      totalScore: total,
      averageScore: Number.isFinite(average) ? Math.round(average) : 0,
    };
  }, [results, skills]);

  const getTopSkill = () => data[0];

  const getSkillLevel = (value: number) => {
    if (value >= 25)
      return {
        level: "Экспертный",
        icon: <Award size={16} />,
        color: "#10B981",
      };
    if (value >= 16)
      return {
        level: "Продвинутый",
        icon: <Star size={16} />,
        color: "#0D9488",
      };
    if (value >= 10)
      return {
        level: "Средний",
        icon: <TrendingUp size={16} />,
        color: "#F59E0B",
      };
    return { level: "Базовый", icon: <Target size={16} />, color: "#6B7280" };
  };

  return {
    data,
    radarData,
    isEmpty,
    totalScore,
    averageScore,
    isMobile,
    getTopSkill,
    getSkillLevel,
  };
};
