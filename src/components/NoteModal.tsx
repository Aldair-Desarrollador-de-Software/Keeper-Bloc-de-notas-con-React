import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { MAX_CONTENT_LENGTH, MAX_TITLE_LENGTH, isDraftEmpty } from "../lib/notes";
import type { Note, NoteDraft } from "../types";
import { ColorPicker } from "./ColorPicker";
import { CheckIcon, CloseIcon } from "./Icons";

interface NoteModalProps {
  note: Note;
  onSave: (id: string, changes: NoteDraft) => void;
  onClose: () => void;
}

const FOCUSABLE = 'button:not([disabled]), input, textarea, [href], [tabindex]:not([tabindex="-1"])';

export function NoteModal({ note, onSave, onClose }: NoteModalProps) {
  const [draft, setDraft] = useState<NoteDraft>({ title: note.title, content: note.content, color: note.color });
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  // Foco inicial y restauración del foco al cerrar.
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    titleRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, []);

  const canSave = !isDraftEmpty(draft);

  function save() {
    if (!canSave) return;
    onSave(note.id, draft);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      save();
      return;
    }
    if (event.key === "Tab" && dialogRef.current) {
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        className={`modal note--${draft.color}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-note-heading"
        onKeyDown={handleKeyDown}
      >
        <div className="modal__header">
          <h2 id="edit-note-heading">Editar nota</h2>
          <button type="button" className="icon-button icon-button--sm" onClick={onClose} aria-label="Cerrar sin guardar" title="Cerrar">
            <CloseIcon width={18} height={18} />
          </button>
        </div>

        <label className="visually-hidden" htmlFor="edit-note-title">
          Título
        </label>
        <input
          ref={titleRef}
          id="edit-note-title"
          className="modal__title"
          maxLength={MAX_TITLE_LENGTH}
          placeholder="Título"
          value={draft.title}
          onChange={(event) => setDraft((prev) => ({ ...prev, title: event.target.value }))}
        />

        <label className="visually-hidden" htmlFor="edit-note-content">
          Contenido
        </label>
        <textarea
          id="edit-note-content"
          className="modal__content"
          rows={9}
          maxLength={MAX_CONTENT_LENGTH}
          placeholder="Escribe el contenido de tu nota…"
          value={draft.content}
          onChange={(event) => setDraft((prev) => ({ ...prev, content: event.target.value }))}
        />

        <div className="modal__footer">
          <ColorPicker value={draft.color} onChange={(color) => setDraft((prev) => ({ ...prev, color }))} />
          <span className="note-form__counter">
            {draft.content.length}/{MAX_CONTENT_LENGTH}
          </span>
          <div className="note-form__actions">
            <button type="button" className="button button--ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="button" className="button button--primary" onClick={save} disabled={!canSave}>
              <CheckIcon width={18} height={18} /> Guardar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
