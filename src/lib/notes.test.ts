import { describe, expect, it } from "vitest";
import type { Note } from "../types";
import {
  countWords,
  createNote,
  filterNotes,
  isDraftEmpty,
  normalizeText,
  notesReducer,
  sortNotes,
  MAX_TITLE_LENGTH,
} from "./notes";

const make = (overrides: Partial<Note> = {}): Note => ({
  id: "1",
  title: "Título",
  content: "Contenido",
  color: "default",
  pinned: false,
  createdAt: 1000,
  updatedAt: 1000,
  ...overrides,
});

describe("createNote", () => {
  it("recorta espacios y limita la longitud del título", () => {
    const note = createNote({ title: `  ${"a".repeat(500)}  `, content: "  hola  ", color: "blue" }, 5);
    expect(note.title).toHaveLength(MAX_TITLE_LENGTH);
    expect(note.content).toBe("hola");
    expect(note).toMatchObject({ color: "blue", pinned: false, createdAt: 5, updatedAt: 5 });
    expect(note.id).toBeTruthy();
  });
});

describe("isDraftEmpty", () => {
  it("detecta borradores vacíos o solo con espacios", () => {
    expect(isDraftEmpty({ title: "  ", content: "\n" })).toBe(true);
    expect(isDraftEmpty({ title: "x", content: "" })).toBe(false);
  });
});

describe("notesReducer", () => {
  it("añade una nota al principio", () => {
    const state = notesReducer([make({ id: "a" })], { type: "add", note: make({ id: "b" }) });
    expect(state.map((n) => n.id)).toEqual(["b", "a"]);
  });

  it("actualiza solo la nota indicada (corrige el bug de índices del proyecto original)", () => {
    const state = [make({ id: "a" }), make({ id: "b", title: "Otra" })];
    const next = notesReducer(state, {
      type: "update",
      id: "b",
      changes: { title: "Nuevo", content: "Texto", color: "green" },
      now: 2000,
    });
    expect(next[0]).toEqual(state[0]);
    expect(next[1]).toMatchObject({ title: "Nuevo", content: "Texto", color: "green", updatedAt: 2000, createdAt: 1000 });
  });

  it("elimina y restaura sin duplicar", () => {
    const note = make({ id: "a" });
    const removed = notesReducer([note], { type: "remove", id: "a" });
    expect(removed).toEqual([]);
    const restored = notesReducer(removed, { type: "restore", note });
    expect(restored).toEqual([note]);
    expect(notesReducer(restored, { type: "restore", note })).toBe(restored);
  });

  it("ancla y desancla", () => {
    const once = notesReducer([make()], { type: "togglePin", id: "1" });
    expect(once[0]?.pinned).toBe(true);
    expect(notesReducer(once, { type: "togglePin", id: "1" })[0]?.pinned).toBe(false);
  });

  it("importa solo las notas con ids nuevos", () => {
    const state = [make({ id: "a" })];
    const next = notesReducer(state, { type: "import", notes: [make({ id: "a" }), make({ id: "b" })] });
    expect(next.map((n) => n.id).sort()).toEqual(["a", "b"]);
    expect(notesReducer(state, { type: "import", notes: [make({ id: "a" })] })).toBe(state);
  });
});

describe("búsqueda y orden", () => {
  const notes = [
    make({ id: "1", title: "Camión de mudanza", content: "Reservar el sábado", createdAt: 1, updatedAt: 30 }),
    make({ id: "2", title: "Compras", content: "Leche y pan", createdAt: 2, updatedAt: 10 }),
    make({ id: "3", title: "Álbum", content: "Fotos del viaje", createdAt: 3, updatedAt: 20 }),
  ];

  it("normaliza acentos y mayúsculas", () => {
    expect(normalizeText("CAMIÓN")).toBe("camion");
  });

  it("ignora acentos al filtrar y exige todos los términos", () => {
    expect(filterNotes(notes, "camion").map((n) => n.id)).toEqual(["1"]);
    expect(filterNotes(notes, "leche pan").map((n) => n.id)).toEqual(["2"]);
    expect(filterNotes(notes, "leche camion")).toEqual([]);
    expect(filterNotes(notes, "   ")).toBe(notes);
  });

  it("ordena por reciente, antigua y título sin mutar el original", () => {
    expect(sortNotes(notes, "recent").map((n) => n.id)).toEqual(["1", "3", "2"]);
    expect(sortNotes(notes, "oldest").map((n) => n.id)).toEqual(["1", "2", "3"]);
    expect(sortNotes(notes, "title").map((n) => n.id)).toEqual(["3", "1", "2"]);
    expect(notes.map((n) => n.id)).toEqual(["1", "2", "3"]);
  });
});

describe("countWords", () => {
  it("cuenta palabras", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("  hola   mundo\ncruel ")).toBe(3);
  });
});
