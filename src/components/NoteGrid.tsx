import type { Note } from "../types";
import { NoteCard } from "./NoteCard";

interface NoteGridProps {
  notes: Note[];
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
  onTogglePin: (id: string) => void;
  onCopy: (note: Note) => void;
}

export function NoteGrid({ notes, ...handlers }: NoteGridProps) {
  const pinned = notes.filter((note) => note.pinned);
  const others = notes.filter((note) => !note.pinned);

  return (
    <div className="note-sections">
      {pinned.length > 0 && (
        <section aria-labelledby="pinned-heading">
          <h2 id="pinned-heading" className="section-title">
            Ancladas
          </h2>
          <div className="note-grid">
            {pinned.map((note) => (
              <NoteCard key={note.id} note={note} {...handlers} />
            ))}
          </div>
        </section>
      )}
      {others.length > 0 && (
        <section aria-labelledby={pinned.length > 0 ? "others-heading" : undefined} aria-label={pinned.length > 0 ? undefined : "Notas"}>
          {pinned.length > 0 && (
            <h2 id="others-heading" className="section-title">
              Otras notas
            </h2>
          )}
          <div className="note-grid">
            {others.map((note) => (
              <NoteCard key={note.id} note={note} {...handlers} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
