import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";
import { NOTES_STORAGE_KEY } from "./lib/storage";

async function addNote(user: ReturnType<typeof userEvent.setup>, title: string, content: string) {
  await user.click(screen.getByRole("textbox", { name: "Título de la nota" }));
  if (title) await user.type(screen.getByRole("textbox", { name: "Título de la nota" }), title);
  if (content) await user.type(screen.getByRole("textbox", { name: "Contenido de la nota" }), content);
  await user.click(screen.getByRole("button", { name: /añadir nota/i }));
}

function storedNotes(): Array<{ title: string; content: string; pinned: boolean }> {
  return JSON.parse(window.localStorage.getItem(NOTES_STORAGE_KEY) ?? "[]");
}

describe("<App />", () => {
  it("muestra el estado vacío al iniciar", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "Aún no tienes notas" })).toBeInTheDocument();
  });

  it("crea una nota, la muestra y la persiste", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addNote(user, "Compras", "Leche y pan");

    const card = screen.getByRole("article", { name: "Compras" });
    expect(within(card).getByText("Leche y pan")).toBeInTheDocument();
    expect(storedNotes()).toMatchObject([{ title: "Compras", content: "Leche y pan" }]);
  });

  it("no crea notas vacías", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("textbox", { name: "Título de la nota" }));
    expect(screen.getByRole("button", { name: /añadir nota/i })).toBeDisabled();
  });

  it("restaura las notas guardadas al recargar", () => {
    window.localStorage.setItem(
      NOTES_STORAGE_KEY,
      JSON.stringify([{ id: "1", title: "Guardada", content: "desde antes", createdAt: 1, updatedAt: 1 }]),
    );
    render(<App />);
    expect(screen.getByRole("article", { name: "Guardada" })).toBeInTheDocument();
  });

  it("edita únicamente la nota seleccionada", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addNote(user, "Primera", "uno");
    await addNote(user, "Segunda", "dos");

    await user.click(screen.getByRole("button", { name: "Editar «Primera»" }));
    const dialog = screen.getByRole("dialog", { name: "Editar nota" });
    const title = within(dialog).getByRole("textbox", { name: "Título" });
    await user.clear(title);
    await user.type(title, "Primera editada");
    await user.click(within(dialog).getByRole("button", { name: /^guardar$/i }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("article", { name: "Primera editada" })).toBeInTheDocument();
    expect(screen.getByRole("article", { name: "Segunda" })).toBeInTheDocument();
  });

  it("cierra el modal con Escape sin guardar", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addNote(user, "Nota", "texto");
    await user.click(screen.getByRole("button", { name: "Editar «Nota»" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("elimina una nota y permite deshacer", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addNote(user, "Temporal", "borrar");

    await user.click(screen.getByRole("button", { name: "Eliminar «Temporal»" }));
    expect(screen.queryByRole("article", { name: "Temporal" })).not.toBeInTheDocument();
    expect(storedNotes()).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: "Deshacer" }));
    expect(screen.getByRole("article", { name: "Temporal" })).toBeInTheDocument();
    expect(storedNotes()).toHaveLength(1);
  });

  it("ancla una nota y la agrupa en «Ancladas»", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addNote(user, "Importante", "no olvidar");

    await user.click(screen.getByRole("button", { name: "Anclar «Importante»" }));
    expect(screen.getByRole("heading", { name: "Ancladas" })).toBeInTheDocument();
    expect(storedNotes()[0]?.pinned).toBe(true);
  });

  it("filtra con la búsqueda ignorando acentos", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addNote(user, "Camión", "mudanza");
    await addNote(user, "Receta", "pasta");

    await user.type(screen.getByRole("searchbox", { name: "Buscar notas" }), "camion");
    expect(screen.getByRole("article", { name: "Camión" })).toBeInTheDocument();
    expect(screen.queryByRole("article", { name: "Receta" })).not.toBeInTheDocument();

    await user.clear(screen.getByRole("searchbox", { name: "Buscar notas" }));
    await user.type(screen.getByRole("searchbox", { name: "Buscar notas" }), "zzz");
    expect(screen.getByRole("heading", { name: "Sin resultados" })).toBeInTheDocument();
  });

  it("alterna el tema claro/oscuro y lo recuerda", async () => {
    const user = userEvent.setup();
    render(<App />);
    const initial = document.documentElement.dataset.theme;
    await user.click(screen.getByRole("button", { name: /cambiar a tema/i }));
    expect(document.documentElement.dataset.theme).not.toBe(initial);
    expect(window.localStorage.getItem("keeper:theme")).toBe(document.documentElement.dataset.theme);
  });
});
