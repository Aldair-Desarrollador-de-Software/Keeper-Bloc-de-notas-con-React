import { useRef, type ChangeEvent, type RefObject } from "react";
import { SORT_LABELS, SORT_MODES, type SortMode } from "../types";
import { DownloadIcon, SearchIcon, UploadIcon } from "./Icons";

interface ToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  sort: SortMode;
  onSortChange: (value: SortMode) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  searchRef: RefObject<HTMLInputElement>;
  total: number;
  visible: number;
  pinned: number;
}

export function Toolbar({
  query,
  onQueryChange,
  sort,
  onSortChange,
  onExport,
  onImport,
  searchRef,
  total,
  visible,
  pinned,
}: ToolbarProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onImport(file);
    event.target.value = "";
  }

  const filtering = query.trim() !== "";
  const summary = filtering
    ? `${visible} de ${total} ${total === 1 ? "nota" : "notas"}`
    : `${total} ${total === 1 ? "nota" : "notas"}${pinned > 0 ? ` · ${pinned} ${pinned === 1 ? "anclada" : "ancladas"}` : ""}`;

  return (
    <div className="toolbar">
      <div className="search">
        <SearchIcon className="search__icon" width={18} height={18} />
        <label className="visually-hidden" htmlFor="search-notes">
          Buscar notas
        </label>
        <input
          ref={searchRef}
          id="search-notes"
          type="search"
          className="search__input"
          placeholder="Buscar notas   ( / )"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          autoComplete="off"
        />
      </div>

      <div className="toolbar__group">
        <label className="visually-hidden" htmlFor="sort-notes">
          Ordenar notas
        </label>
        <select id="sort-notes" className="select" value={sort} onChange={(event) => onSortChange(event.target.value as SortMode)}>
          {SORT_MODES.map((mode) => (
            <option key={mode} value={mode}>
              {SORT_LABELS[mode]}
            </option>
          ))}
        </select>

        <button type="button" className="button button--ghost" onClick={onExport} disabled={total === 0} aria-label="Exportar notas" title="Exportar notas a un archivo JSON">
          <DownloadIcon width={18} height={18} /> <span className="hide-sm">Exportar</span>
        </button>
        <button type="button" className="button button--ghost" onClick={() => fileRef.current?.click()} aria-label="Importar notas" title="Importar notas desde un archivo JSON">
          <UploadIcon width={18} height={18} /> <span className="hide-sm">Importar</span>
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="visually-hidden" onChange={handleFile} aria-label="Archivo de notas a importar" tabIndex={-1} />
      </div>

      <p className="toolbar__summary" role="status">
        {summary}
      </p>
    </div>
  );
}
