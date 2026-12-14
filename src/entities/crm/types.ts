export interface Teacher {
  id: string;
  name: string;
  directionId: string;
  active: boolean;
}

export interface NewApplication {
  name: string;
  phone: string;
  school: string;
  /** null — ученик не был на мастер-классе */
  teacherId: string | null;
  /** Направление, которое показал тест */
  directionId: string;
  matchPercent: number;
}

export interface Application extends NewApplication {
  id: string;
  createdAt: string;
}
