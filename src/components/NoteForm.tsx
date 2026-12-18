import { useCallback, useRef, useState, type FormEvent, type KeyboardEvent, type RefObject } from "react";
import { useClickOutside } from "../hooks/useClickOutside";
import { MAX_CONTENT_LENGTH, MAX_TITLE_LENGTH, isDraftEmpty } from "../lib/notes";
import type { NoteDraft } from "../types";
import { ColorPicker } from "./ColorPicker";
import { PlusIcon } from "./Icons";

const EMPTY_DRAFT: NoteDraft = { title: "", content: "", color: "default" };

interface NoteFormProps {
  onAdd: (draft: NoteDraft) => void;
  titleRef: RefObject<HTMLInputElement>;
}

export function NoteForm({ onAdd, titleRef }: NoteFormProps) {
  const [draft, setDraft] = useState<NoteDraft>(EMPTY_DRAFT);
  const [expanded, setExpanded] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const collapseIfEmpty = useCallback(() => {
    setExpanded((current) => (current && isDraftEmpty(draft) ? false : current));
  }, [draft]);
  useClickOutside(formRef, collapseIfEmpty, expanded);

  function submit() {
    if (isDraftEmpty(draft)) return;
    onAdd(draft);
    setDraft(EMPTY_DRAFT);
    setExpanded(false);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    submit();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      submit();
    } else if (event.key === "Escape") {
      setExpanded(false);
    }
  }

  function close() {
    setDraft(EMPTY_DRAFT);
    setExpanded(false);
  }

  const canSubmit = !isDraftEmpty(draft);

  return (
    <form
      ref={formRef}
      className={`note-form note--${draft.color}${expanded ? " is-expanded" : ""}`}
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      aria-label="Crear una nota"
    >
      <label className="visually-hidden" htmlFor="new-note-title">
        Título de la nota
      </label>
      <input
        ref={titleRef}
        id="new-note-title"
        className="note-form__title"
        name="title"
        autoComplete="off"
        maxLength={MAX_TITLE_LENGTH}
        placeholder={expanded ? "Título" : "Crea una nota…"}
        value={draft.title}
        onFocus={() => setExpanded(true)}
        onChange={(event) => setDraft((prev) => ({ ...prev, title: event.target.value }))}
      />

      {expanded && (
        <>
          <label className="visually-hidden" htmlFor="new-note-content">
            Contenido de la nota
          </label>
          <textarea
            id="new-note-content"
            className="note-form__content"
            name="content"
            rows={4}
            maxLength={MAX_CONTENT_LENGTH}
            placeholder="Escribe el contenido de tu nota…"
            value={draft.content}
            onChange={(event) => setDraft((prev) => ({ ...prev, content: event.target.value }))}
          />
          <div className="note-form__footer">
            <ColorPicker value={draft.color} onChange={(color) => setDraft((prev) => ({ ...prev, color }))} />
            <span className="note-form__counter" aria-live="off">
              {draft.content.length}/{MAX_CONTENT_LENGTH}
            </span>
            <div className="note-form__actions">
              <button type="button" className="button button--ghost" onClick={close}>
                Cerrar
              </button>
              <button type="submit" className="button button--primary" disabled={!canSubmit}>
                <PlusIcon width={18} height={18} /> Añadir nota
              </button>
            </div>
          </div>
          <p className="note-form__hint">Consejo: pulsa Ctrl + Enter para guardar rápidamente.</p>
        </>
      )}
    </form>
  );
}
