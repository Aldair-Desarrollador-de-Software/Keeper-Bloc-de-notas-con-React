import { memo } from "react";
import { formatFullDate, formatRelative } from "../lib/date";
import { countWords } from "../lib/notes";
import type { Note } from "../types";
import { CopyIcon, EditIcon, PinIcon, TrashIcon } from "./Icons";

interface NoteCardProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
  onTogglePin: (id: string) => void;
  onCopy: (note: Note) => void;
}

function NoteCardBase({ note, onEdit, onDelete, onTogglePin, onCopy }: NoteCardProps) {
  const edited = note.updatedAt > note.createdAt;
  const stamp = edited ? note.updatedAt : note.createdAt;
  const label = note.title || "Nota sin título";

  return (
    <article className={`note note--${note.color}${note.pinned ? " is-pinned" : ""}`} aria-label={label}>
      <button
        type="button"
        className={`note__pin${note.pinned ? " is-active" : ""}`}
        onClick={() => onTogglePin(note.id)}
        aria-pressed={note.pinned}
        aria-label={note.pinned ? `Desanclar «${label}»` : `Anclar «${label}»`}
        title={note.pinned ? "Desanclar" : "Anclar"}
      >
        <PinIcon filled={note.pinned} width={18} height={18} />
      </button>

      <div className="note__body" onClick={() => onEdit(note)}>
        {note.title && <h2 className="note__title">{note.title}</h2>}
        {note.content && <p className="note__content">{note.content}</p>}
      </div>

      <footer className="note__footer">
        <p className="note__meta">
          <time dateTime={new Date(stamp).toISOString()} title={formatFullDate(stamp)}>
            {edited ? "Editada" : "Creada"} {formatRelative(stamp)}
          </time>
          <span>
            {note.content.length} car. · {countWords(note.content)} pal.
          </span>
        </p>
        <div className="note__actions">
          <button type="button" className="icon-button icon-button--sm" onClick={() => onCopy(note)} aria-label={`Copiar «${label}»`} title="Copiar">
            <CopyIcon width={17} height={17} />
          </button>
          <button type="button" className="icon-button icon-button--sm" onClick={() => onEdit(note)} aria-label={`Editar «${label}»`} title="Editar">
            <EditIcon width={17} height={17} />
          </button>
          <button type="button" className="icon-button icon-button--sm icon-button--danger" onClick={() => onDelete(note)} aria-label={`Eliminar «${label}»`} title="Eliminar">
            <TrashIcon width={17} height={17} />
          </button>
        </div>
      </footer>
    </article>
  );
}

export const NoteCard = memo(NoteCardBase);
