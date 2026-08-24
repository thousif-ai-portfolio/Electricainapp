// Simple Prev/Next pagination controls for paged API responses.
export default function Pager({ page, totalPages, onPage }) {
  if (totalPages <= 1) return null;
  return (
    <div className="pager">
      <button
        className="btn btn-small btn-secondary"
        disabled={page === 0}
        onClick={() => onPage(page - 1)}
      >
        ← Prev
      </button>
      <span className="muted">Page {page + 1} of {totalPages}</span>
      <button
        className="btn btn-small btn-secondary"
        disabled={page >= totalPages - 1}
        onClick={() => onPage(page + 1)}
      >
        Next →
      </button>
    </div>
  );
}
