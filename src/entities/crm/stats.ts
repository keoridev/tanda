import type { Application, Teacher } from "./types";

export interface TeacherStats {
  teacher: Teacher;
  classes: number;
  schools: string[];
  students: number;
}

export interface DirectionStats {
  directionId: string;
  teachers: number;
  classes: number;
  students: number;
}

export interface Report {
  totals: {
    teachers: number;
    classes: number;
    students: number;
    schools: number;
    /** Пришли без мастер-класса */
    selfStudents: number;
  };
  teachers: TeacherStats[];
  directions: DirectionStats[];
}

/** «Школа №5» и «школа 5» — одна и та же школа */
export const schoolKey = (school: string) =>
  school.toLowerCase().replace(/ё/g, "е").replace(/[^a-zа-я0-9өүң]/g, "");

/** Дата в часовом поясе компьютера, ГГГГ-ММ-ДД */
export const localDay = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** Один ученик — один номер телефона, даже если тест пройден дважды */
const studentKey = (a: Application) => a.phone.replace(/\D/g, "") || a.id;

export const inPeriod = (
  applications: Application[],
  from: string,
  to: string,
) =>
  applications.filter((a) => {
    const day = localDay(a.createdAt);
    return (!from || day >= from) && (!to || day <= to);
  });

export const buildReport = (
  teachers: Teacher[],
  applications: Application[],
): Report => {
  const perTeacher = teachers.map((teacher) => {
    const own = applications.filter((a) => a.teacherId === teacher.id);
    const schools = new Map<string, string>();
    own.forEach((a) => schools.set(schoolKey(a.school), a.school.trim()));
    return {
      teacher,
      // мастер-класс = преподаватель + школа + день
      classes: new Set(
        own.map((a) => `${schoolKey(a.school)}|${localDay(a.createdAt)}`),
      ).size,
      schools: [...schools.values()],
      students: new Set(own.map(studentKey)).size,
    };
  });

  const directions = [...new Set(teachers.map((t) => t.directionId))].map(
    (directionId) => {
      const rows = perTeacher.filter(
        (r) => r.teacher.directionId === directionId,
      );
      return {
        directionId,
        teachers: rows.length,
        classes: rows.reduce((sum, r) => sum + r.classes, 0),
        students: rows.reduce((sum, r) => sum + r.students, 0),
      };
    },
  );

  const brought = applications.filter((a) => a.teacherId);

  return {
    totals: {
      teachers: perTeacher.filter((r) => r.students > 0).length,
      classes: perTeacher.reduce((sum, r) => sum + r.classes, 0),
      students: new Set(brought.map(studentKey)).size,
      schools: new Set(brought.map((a) => schoolKey(a.school))).size,
      selfStudents: new Set(
        applications.filter((a) => !a.teacherId).map(studentKey),
      ).size,
    },
    teachers: perTeacher.sort(
      (a, b) => b.students - a.students || b.classes - a.classes,
    ),
    directions: directions.sort((a, b) => b.students - a.students),
  };
};

/** CSV для Excel: «;», BOM, защита от формул в тексте, который вводят ученики */
export const toCsv = (rows: (string | number)[][]) =>
  "﻿" +
  rows
    .map((row) =>
      row
        .map((cell) => {
          let text = String(cell);
          if (typeof cell === "string" && /^[=+\-@\t\r]/.test(text)) {
            text = `\t${text}`;
          }
          return `"${text.replace(/"/g, '""')}"`;
        })
        .join(";"),
    )
    .join("\r\n");

/** Школы, откуда пришло больше всего учеников */
export const topSchools = (applications: Application[]): { label: string; value: number }[] => {
  const map = new Map<string, { label: string; value: number }>();
  applications.forEach((a) => {
    const key = schoolKey(a.school);
    const row = map.get(key) ?? { label: a.school.trim(), value: 0 };
    row.value += 1;
    map.set(key, row);
  });
  return [...map.values()].sort((a, b) => b.value - a.value).slice(0, 8);
};
