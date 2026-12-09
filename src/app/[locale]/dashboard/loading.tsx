/** Shown the moment the dashboard is requested, while its data loads. */
export default function Loading() {
  const bar = "animate-pulse rounded-2xl bg-accent-soft";
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <div className={`${bar} h-28`} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${bar} h-24`} />
        ))}
      </div>
      <div className={`${bar} h-64`} />
    </div>
  );
}
