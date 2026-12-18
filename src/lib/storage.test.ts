import { describe, expect, it } from "vitest";
import { ImportError, NOTES_STORAGE_KEY, loadNotes, parseImport, sanitizeNotes, saveNotes, serializeExport } from "./storage";
import type { Note } from "../types";

const note: Note = {
  id: "n1",
  title: "Hola",
  content: "Mundo",
  color: "pink",
  pinned: true,
  createdAt: 10,
  updatedAt: 20,
};

describe("sanitizeNotes", () => {
  it("descarta entradas inválidas y corrige campos", () => {
    const result = sanitizeNotes(
      [null, 42, { title: "", content: "  " }, { id: "x", title: "ok", color: "naranja", pinned: "sí", createdAt: "ayer" }],
      999,
    );
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ id: "x", title: "ok", color: "default", pinned: false, createdAt: 999, updatedAt: 999 });
  });

  it("evita ids duplicados", () => {
    const result = sanitizeNotes([
      { id: "a", title: "1" },
      { id: "a", title: "2" },
    ]);
    expect(new Set(result.map((n) => n.id)).size).toBe(2);
  });

  it("devuelve [] si no es un arreglo", () => {
    expect(sanitizeNotes({})).toEqual([]);
  });
});

describe("persistencia", () => {
  it("guarda y carga notas", () => {
    expect(saveNotes([note])).toBe(true);
    expect(loadNotes()).toEqual([note]);
  });

  it("tolera JSON corrupto en localStorage", () => {
    window.localStorage.setItem(NOTES_STORAGE_KEY, "{no es json");
    expect(loadNotes()).toEqual([]);
  });
});

describe("exportar e importar", () => {
  it("hace un viaje de ida y vuelta", () => {
    const json = serializeExport([note], new Date("2026-01-02T03:04:05Z"));
    expect(JSON.parse(json)).toMatchObject({ app: "keeper", version: 1, exportedAt: "2026-01-02T03:04:05.000Z" });
    expect(parseImport(json)).toEqual([note]);
  });

  it("acepta un arreglo simple de notas", () => {
    expect(parseImport(JSON.stringify([note]))).toEqual([note]);
  });

  it("rechaza archivos inválidos con mensajes claros", () => {
    expect(() => parseImport("esto no es json")).toThrow(ImportError);
    expect(() => parseImport('{"foo":1}')).toThrow("formato de Keeper");
    expect(() => parseImport('{"notes":[{"x":1}]}')).toThrow("ninguna nota válida");
  });

  it("acepta un archivo con cero notas", () => {
    expect(parseImport('{"notes":[]}')).toEqual([]);
  });
});
