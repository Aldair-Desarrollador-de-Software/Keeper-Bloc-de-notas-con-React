export const NOTE_COLORS = ["default", "yellow", "green", "blue", "pink", "purple"] as const;
export type NoteColor = (typeof NOTE_COLORS)[number];

export const COLOR_LABELS: Record<NoteColor, string> = {
  default: "Predeterminado",
  yellow: "Amarillo",
  green: "Verde",
  blue: "Azul",
  pink: "Rosa",
  purple: "Morado",
};

export const SORT_MODES = ["recent", "oldest", "title"] as const;
export type SortMode = (typeof SORT_MODES)[number];

export const SORT_LABELS: Record<SortMode, string> = {
  recent: "Más recientes",
  oldest: "Más antiguas",
  title: "Título (A-Z)",
};

export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export interface Note {
  id: string;
  title: string;
  content: string;
  color: NoteColor;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface NoteDraft {
  title: string;
  content: string;
  color: NoteColor;
}
