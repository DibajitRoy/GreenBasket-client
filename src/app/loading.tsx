export default function Loading() {
  return (
    <div className="page-shell" aria-label="Loading">
      <div className="skeleton skeleton-title" />
      <div className="category-grid">
        {[1, 2, 3, 4].map((item) => <div className="skeleton skeleton-card" key={item} />)}
      </div>
    </div>
  );
}
