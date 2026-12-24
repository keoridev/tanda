/** Короткое ожидание: три цветных квадрата по очереди */
export const PreloaderTest = () => (
  <div role="status" aria-label="Загрузка" className="flex min-h-[100dvh] items-center justify-center gap-4 bg-surface">
    {["bg-violet", "bg-coral", "bg-lemon"].map((color, i) => (
      <span
        key={color}
        className={`box-sm h-9 w-9 ${color} motion-safe:animate-[ink_.6s_ease-in-out_infinite_alternate]`}
        style={{ animationDelay: `${i * 150}ms` }}
      />
    ))}
  </div>
);
