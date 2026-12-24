import { useQuery } from "@tanstack/react-query";
import { listTeacherCards, Teacher } from "~entities/crm";
import type { OrgId } from "~entities/tanda-config";
import { legacyTeachers } from "./legacyTeachers";

/**
 * Преподаватели, которых видят ученики. Пока в админке нет ни одной карточки,
 * показываем вписанных в код; с первой карточки — только тех, кто в админке.
 */
export const useTeacherCards = (org: OrgId): Teacher[] => {
  const { data } = useQuery({
    queryKey: ["teacher-cards"],
    queryFn: listTeacherCards,
    // админ сохранил карточку и сразу открыл сайт
    refetchOnMount: "always",
  });
  if (!data) return [];
  const own = data.filter((t) => t.org === org);
  return own.length ? own : legacyTeachers.map((t) => ({ ...t, org }));
};
