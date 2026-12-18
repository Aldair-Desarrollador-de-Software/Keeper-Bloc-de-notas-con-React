import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EmptyState } from "./components/EmptyState";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { NoteForm } from "./components/NoteForm";
import { NoteGrid } from "./components/NoteGrid";
import { NoteModal } from "./components/NoteModal";
import { Toast, type ToastData } from "./components/Toast";
import { Toolbar } from "./components/Toolbar";
import { usePersistentChoice } from "./hooks/usePersistentChoice";
import { useNotes } from "./hooks/useNotes";
import { useTheme } from "./hooks/useTheme";
import { downloadTextFile } from "./lib/download";
import { createNote, filterNotes, sortNotes } from "./lib/notes";
import { ImportError, parseImport, serializeExport } from "./lib/storage";
import { SORT_MODES, type Note, type NoteDraft, type SortMode } from "./types";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

export default function App() {
  const { notes, dispatch } = useNotes();
  const { theme, toggleTheme } = useTheme();
  const [sort, setSort] = usePersistentChoice<SortMode>("keeper:sort", SORT_MODES, () => "recent");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Note | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);

  const searchRef = useRef<HTMLInputElement>(null);
  const newNoteRef = useRef<HTMLInputElement>(null);
  const toastId = useRef(0);

  const showToast = useCallback((message: string, action?: { label: string; run: () => void }) => {
    toastId.current += 1;
    setToast({ id: toastId.current, message, actionLabel: action?.label, onAction: action?.run });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  const visibleNotes = useMemo(() => sortNotes(filterNotes(notes, query), sort), [notes, query, sort]);
  const pinnedCount = useMemo(() => notes.filter((note) => note.pinned).length, [notes]);

  const handleAdd = useCallback(
    (draft: NoteDraft) => {
      dispatch({ type: "add", note: createNote(draft) });
      showToast("Nota añadida");
    },
    [dispatch, showToast],
  );

  const handleDelete = useCallback(
    (note: Note) => {
      dispatch({ type: "remove", id: note.id });
      showToast("Nota eliminada", { label: "Deshacer", run: () => dispatch({ type: "restore", note }) });
    },
    [dispatch, showToast],
  );

  const handleTogglePin = useCallback((id: string) => dispatch({ type: "togglePin", id }), [dispatch]);
  const handleEdit = useCallback((note: Note) => setEditing(note), []);

  const handleSave = useCallback(
    (id: string, changes: NoteDraft) => {
      dispatch({ type: "update", id, changes, now: Date.now() });
      setEditing(null);
      showToast("Cambios guardados");
    },
    [dispatch, showToast],
  );

  const handleCopy = useCallback(
    async (note: Note) => {
      const text = [note.title, note.content].filter(Boolean).join("\n\n");
      try {
        await navigator.clipboard.writeText(text);
        showToast("Nota copiada al portapapeles");
      } catch {
        showToast("No se pudo copiar la nota");
      }
    },
    [showToast],
  );

  const handleExport = useCallback(() => {
    const date = new Date().toISOString().slice(0, 10);
    downloadTextFile(`keeper-notas-${date}.json`, serializeExport(notes));
    showToast(`Se exportaron ${notes.length} ${notes.length === 1 ? "nota" : "notas"}`);
  }, [notes, showToast]);

  const handleImport = useCallback(
    async (file: File) => {
      try {
        const imported = parseImport(await file.text());
        const known = new Set(notes.map((note) => note.id));
        const added = imported.filter((note) => !known.has(note.id)).length;
        dispatch({ type: "import", notes: imported });
        showToast(
          added === 0
            ? "No había notas nuevas que importar"
            : `Se importaron ${added} ${added === 1 ? "nota" : "notas"}`,
        );
      } catch (error) {
        showToast(error instanceof ImportError ? error.message : "No se pudo leer el archivo");
      }
    },
    [notes, dispatch, showToast],
  );

  // Atajos de teclado: «/» para buscar y «n» para crear una nota.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (editing || event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target)) return;
      if (event.key === "/") {
        event.preventDefault();
        searchRef.current?.focus();
      } else if (event.key === "n" || event.key === "N") {
        event.preventDefault();
        newNoteRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [editing]);

  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <Header theme={theme} onToggleTheme={toggleTheme} />

      <main id="contenido" className="app-main">
        <NoteForm onAdd={handleAdd} titleRef={newNoteRef} />

        <Toolbar
          query={query}
          onQueryChange={setQuery}
          sort={sort}
          onSortChange={setSort}
          onExport={handleExport}
          onImport={handleImport}
          searchRef={searchRef}
          total={notes.length}
          visible={visibleNotes.length}
          pinned={pinnedCount}
        />

        {visibleNotes.length === 0 ? (
          <EmptyState hasNotes={notes.length > 0} query={query} />
        ) : (
          <NoteGrid
            notes={visibleNotes}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onTogglePin={handleTogglePin}
            onCopy={handleCopy}
          />
        )}
      </main>

      <Footer />

      {editing && <NoteModal note={editing} onSave={handleSave} onClose={() => setEditing(null)} />}
      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
