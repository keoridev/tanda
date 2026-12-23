/** Короткое ожидание: три кружка бланка закрашиваются по очереди */
export const PreloaderTest = () => (
  <div role="status" aria-label="Загрузка" className="flex min-h-[100dvh] items-center justify-center gap-3 bg-surface">
    {[0, 1, 2].map((i) => (
      <span key={i} className="h-6 w-6 rounded-full border-2 border-slate-900 p-0">
        <span
          className="block h-full w-full rounded-full bg-slate-900 motion-safe:animate-[ink_.7s_ease-in-out_infinite_alternate]"
          style={{ animationDelay: `${i * 160}ms` }}
        />
      </span>
    ))}
  </div>
);
