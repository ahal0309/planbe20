export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-56 rounded-lg bg-black/5" />
      <div className="h-4 w-80 rounded bg-black/5" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 rounded-xl bg-white border border-black/5" />
        ))}
      </div>
      <div className="h-64 rounded-xl bg-white border border-black/5" />
    </div>
  );
}
