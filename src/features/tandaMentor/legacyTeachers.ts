import type { Teacher } from "~entities/crm";
import { mentors } from "./model/data/mentorData";

const DIRECTIONS: Record<string, string> = {
  "kanybekov-m": "dir-pi",
  "sartov-a": "dir-pi",
  "konurbaev-a": "dir-design",
  "karimov-e": "dir-po",
  "kadyrmyshev-a": "dir-po",
  "asanov-k": "dir-asoiu",
};

/** Преподаватели, которые были вписаны в код сайта до появления карточек в админке */
export const legacyTeachers: Omit<Teacher, "org">[] = mentors
  .filter((m) => DIRECTIONS[m.id])
  .map((m) => ({
    id: m.id,
    name: m.name,
    directionId: DIRECTIONS[m.id],
    active: true,
    profile: {
      legacyId: m.id,
      photo: m.image,
      subject: m.teacher,
      position: m.profession,
      experience: m.experience,
      bio: m.bio,
      outcomes: m.learningOutcomes,
      program: m.courseProgram.flatMap((year) =>
        year.semesters.map((s) => `${year.title}. ${s.name}: ${s.topics.join(", ")}`),
      ),
      skills: m.skills,
      education: m.education.map((e) => ({
        title: e.degree,
        place: e.institution,
        years: e.period,
      })),
      schedule: [
        ...m.schedule.lectures.map((l) => `Лекции. ${l}`),
        ...m.schedule.consultations.map((c) => `Консультации. ${c}`),
      ],
    },
  }));
