interface EmptyStateProps {
  hasNotes: boolean;
  query: string;
}

export function EmptyState({ hasNotes, query }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <svg className="empty-state__art" viewBox="0 0 120 120" aria-hidden="true">
        <rect x="20" y="16" width="64" height="80" rx="10" className="art-back" />
        <rect x="36" y="26" width="64" height="80" rx="10" className="art-front" />
        <path d="M48 52h40M48 64h40M48 76h22" className="art-lines" />
      </svg>
      {hasNotes ? (
        <>
          <h2>Sin resultados</h2>
          <p>
            No encontramos notas que coincidan con «{query.trim()}». Prueba con otras palabras.
          </p>
        </>
      ) : (
        <>
          <h2>Aún no tienes notas</h2>
          <p>Escribe tu primera idea arriba. Se guardará automáticamente en este navegador.</p>
        </>
      )}
    </div>
  );
}
