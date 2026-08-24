// Loading placeholders. Showing a grey shape roughly where the real content
// will land reads as much faster than a "Loading…" line, because the layout
// stops jumping when the data arrives.

/** One shimmering block. Width/height accept any CSS length. */
export function Skeleton({ width = '100%', height = '1rem', radius = '6px', style }) {
  return (
    <span
      className="skeleton"
      aria-hidden="true"
      style={{ width, height, borderRadius: radius, ...style }}
    />
  );
}

/** A grid of card-shaped placeholders — matches the service/electrician grids. */
export function SkeletonCards({ count = 6 }) {
  return (
    <div className="grid" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card skeleton-card">
          <Skeleton width="60%" height="1.25rem" />
          <Skeleton width="35%" height="0.8rem" />
          <Skeleton width="100%" height="0.8rem" />
          <Skeleton width="85%" height="0.8rem" />
          <Skeleton width="30%" height="1.1rem" />
        </div>
      ))}
    </div>
  );
}

/** Placeholder rows shaped like a table, including the header row. */
export function SkeletonTable({ rows = 5, columns = 5 }) {
  return (
    <div className="skeleton-table" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows + 1 }, (_, r) => (
        <div key={r} className="skeleton-table-row">
          {Array.from({ length: columns }, (_, c) => (
            <Skeleton key={c} height={r === 0 ? '0.7rem' : '0.9rem'}
                      width={c === 0 ? '80%' : '60%'} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Stacked placeholders shaped like the booking list. */
export function SkeletonList({ count = 3 }) {
  return (
    <div className="skeleton-list" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card skeleton-card">
          <Skeleton width="45%" height="1.2rem" />
          <Skeleton width="70%" height="0.8rem" />
          <Skeleton width="55%" height="0.8rem" />
        </div>
      ))}
    </div>
  );
}

export default Skeleton;
