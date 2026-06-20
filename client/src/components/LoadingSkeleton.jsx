const shimmer = 'animate-pulse bg-gradient-to-r from-ink-soft via-[#283450] to-ink-soft bg-[length:200%_100%]';

export default function LoadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading weather data">
      <div className={`h-72 rounded-lg2 ${shimmer}`} />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className={`h-36 rounded-md2 ${shimmer}`} />
        ))}
      </div>
    </div>
  );
}
