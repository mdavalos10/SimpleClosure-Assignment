export function MovieSkeleton() {
  return (
    <div role="status" aria-label="Loading movies">
      <span className="sr-only">Loading movies…</span>
      <div
        className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-5 md:gap-x-6"
        aria-hidden="true"
      >
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="skeleton-card">
            <div className="skeleton-poster shimmer" />
            <div className="skeleton-title shimmer" />
            <div className="skeleton-year shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}
