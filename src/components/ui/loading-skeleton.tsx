// Placeholder in the shape of the content that is loading; the message stays readable for everyone.
export function LoadingSkeleton({ message, variant = "list" }: { message: string; variant?: "list" | "detail" }) {
  return (
    <div className={`loading-state loading-skeleton is-${variant}`} role="status">
      <p className="loading-caption">{message}</p>
      <div className="skeleton-heading" aria-hidden="true">
        <span className="skeleton-line is-title" />
        <span className="skeleton-line" />
      </div>
      {variant === "detail" ? (
        <div className="skeleton-detail" aria-hidden="true">
          <span className="skeleton-block is-media" />
          <span className="skeleton-line" />
          <span className="skeleton-line" />
          <span className="skeleton-line is-short" />
        </div>
      ) : (
        <div className="skeleton-grid" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div className="skeleton-card" key={i}>
              <span className="skeleton-block is-media" />
              <span className="skeleton-line is-short" />
              <span className="skeleton-line" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
