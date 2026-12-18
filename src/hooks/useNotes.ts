import { useEffect, useReducer } from "react";
import { NOTES_STORAGE_KEY, loadNotes, saveNotes } from "../lib/storage";
import { notesReducer } from "../lib/notes";

/** Estado de las notas con persistencia en localStorage y sincronización entre pestañas. */
export function useNotes() {
  const [notes, dispatch] = useReducer(notesReducer, undefined, loadNotes);

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === NOTES_STORAGE_KEY || event.key === null) {
        dispatch({ type: "replace", notes: loadNotes() });
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return { notes, dispatch };
}
