import type { Note, NoteColor, NoteDraft, SortMode } from "../types";
import { createId } from "./id";

export const MAX_TITLE_LENGTH = 120;
export const MAX_CONTENT_LENGTH = 5000;

export function isDraftEmpty(draft: Pick<NoteDraft, "title" | "content">): boolean {
  return draft.title.trim() === "" && draft.content.trim() === "";
}

export function createNote(draft: NoteDraft, now: number = Date.now()): Note {
  return {
    id: createId(),
    title: draft.title.trim().slice(0, MAX_TITLE_LENGTH),
    content: draft.content.trim().slice(0, MAX_CONTENT_LENGTH),
    color: draft.color,
    pinned: false,
    createdAt: now,
    updatedAt: now,
  };
}

export type NotesAction =
  | { type: "add"; note: Note }
  | { type: "update"; id: string; changes: NoteDraft; now: number }
  | { type: "remove"; id: string }
  | { type: "restore"; note: Note }
  | { type: "togglePin"; id: string }
  | { type: "setColor"; id: string; color: NoteColor }
  | { type: "import"; notes: Note[] }
  | { type: "replace"; notes: Note[] };

export function notesReducer(state: Note[], action: NotesAction): Note[] {
  switch (action.type) {
    case "add":
      return [action.note, ...state];

    case "update":
      return state.map((note) =>
        note.id === action.id
          ? {
              ...note,
              title: action.changes.title.trim().slice(0, MAX_TITLE_LENGTH),
              content: action.changes.content.trim().slice(0, MAX_CONTENT_LENGTH),
              color: action.changes.color,
              updatedAt: action.now,
            }
          : note,
      );

    case "remove":
      return state.filter((note) => note.id !== action.id);

    case "restore":
      return state.some((note) => note.id === action.note.id) ? state : [action.note, ...state];

    case "togglePin":
      return state.map((note) => (note.id === action.id ? { ...note, pinned: !note.pinned } : note));

    case "setColor":
      return state.map((note) => (note.id === action.id ? { ...note, color: action.color } : note));

    case "import": {
      const existing = new Set(state.map((note) => note.id));
      const fresh = action.notes.filter((note) => !existing.has(note.id));
      return fresh.length === 0 ? state : [...fresh, ...state];
    }

    case "replace":
      return action.notes;

    default:
      return state;
  }
}

/** Minúsculas y sin acentos, para que «camion» encuentre «Camión». */
export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function filterNotes(notes: Note[], query: string): Note[] {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return notes;
  return notes.filter((note) => {
    const haystack = normalizeText(`${note.title} ${note.content}`);
    return terms.every((term) => haystack.includes(term));
  });
}

export function sortNotes(notes: Note[], mode: SortMode): Note[] {
  const copy = [...notes];
  switch (mode) {
    case "oldest":
      return copy.sort((a, b) => a.createdAt - b.createdAt);
    case "title":
      return copy.sort((a, b) =>
        (a.title || a.content).localeCompare(b.title || b.content, "es", { sensitivity: "base" }),
      );
    case "recent":
    default:
      return copy.sort((a, b) => b.updatedAt - a.updatedAt);
  }
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}
