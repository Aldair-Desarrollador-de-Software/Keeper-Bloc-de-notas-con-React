import { NOTE_COLORS, type Note, type NoteColor } from "../types";
import { createId } from "./id";
import { MAX_CONTENT_LENGTH, MAX_TITLE_LENGTH } from "./notes";

export const NOTES_STORAGE_KEY = "keeper:notes:v1";
const EXPORT_VERSION = 1;

export class ImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImportError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isColor(value: unknown): value is NoteColor {
  return typeof value === "string" && (NOTE_COLORS as readonly string[]).includes(value);
}

function toTimestamp(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : fallback;
}

/** Convierte datos desconocidos en notas válidas, descartando lo que no sirva. */
export function sanitizeNotes(value: unknown, now: number = Date.now()): Note[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: Note[] = [];

  for (const item of value) {
    if (!isRecord(item)) continue;
    const title = typeof item.title === "string" ? item.title.slice(0, MAX_TITLE_LENGTH) : "";
    const content = typeof item.content === "string" ? item.content.slice(0, MAX_CONTENT_LENGTH) : "";
    if (title.trim() === "" && content.trim() === "") continue;

    let id = typeof item.id === "string" && item.id !== "" ? item.id : createId();
    if (seen.has(id)) id = createId();
    seen.add(id);

    const createdAt = toTimestamp(item.createdAt, now);
    result.push({
      id,
      title,
      content,
      color: isColor(item.color) ? item.color : "default",
      pinned: item.pinned === true,
      createdAt,
      updatedAt: toTimestamp(item.updatedAt, createdAt),
    });
  }
  return result;
}

export function loadNotes(): Note[] {
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    return raw ? sanitizeNotes(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

export function saveNotes(notes: Note[]): boolean {
  try {
    window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    return true;
  } catch {
    return false;
  }
}

export function readString<T extends string>(key: string, allowed: readonly T[]): T | null {
  try {
    const value = window.localStorage.getItem(key);
    return value !== null && (allowed as readonly string[]).includes(value) ? (value as T) : null;
  } catch {
    return null;
  }
}

export function writeString(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* almacenamiento no disponible: se ignora */
  }
}

export function serializeExport(notes: Note[], now: Date = new Date()): string {
  return JSON.stringify(
    { app: "keeper", version: EXPORT_VERSION, exportedAt: now.toISOString(), notes },
    null,
    2,
  );
}

export function parseImport(text: string): Note[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ImportError("El archivo no es un JSON válido.");
  }

  const rawNotes = Array.isArray(data) ? data : isRecord(data) ? data.notes : undefined;
  if (!Array.isArray(rawNotes)) {
    throw new ImportError("El archivo no tiene el formato de Keeper.");
  }

  const notes = sanitizeNotes(rawNotes);
  if (rawNotes.length > 0 && notes.length === 0) {
    throw new ImportError("No se encontró ninguna nota válida en el archivo.");
  }
  return notes;
}
