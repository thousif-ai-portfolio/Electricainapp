// Read-only star display (value like 4.5) OR an interactive picker when onChange
// is passed. Kept intentionally simple.
export default function StarRating({ value = 0, onChange }) {
  const stars = [1, 2, 3, 4, 5];
  const interactive = typeof onChange === 'function';

  return (
    <span className={interactive ? 'stars stars-interactive' : 'stars'}>
      {stars.map((n) => {
        const filled = n <= Math.round(value);
        if (interactive) {
          return (
            <button
              type="button"
              key={n}
              className="star-btn"
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              onClick={() => onChange(n)}
            >
              {n <= value ? '★' : '☆'}
            </button>
          );
        }
        return (
          <span key={n} className="star">{filled ? '★' : '☆'}</span>
        );
      })}
    </span>
  );
}
