/** Какой кружок закрашен в каждом столбце: просто рисунок, не настоящие ответы */
const MARKS = [1, 0, 2, 2, 0, 1, 2, 1, 0, 0, 1, 2, 0, 2, 1, 1, 0, 2];

/** Бланк ответов: при открытии страницы заполняется слева направо, один раз */
export const AnswerSheet = ({ count }: { count: number }) => {
  const columns = Array.from({ length: Math.min(count, 18) }, (_, i) => i);
  return (
    <div aria-hidden="true" className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="flex justify-between">
          {columns.map((c) => (
            <div key={c} className="flex flex-col items-center gap-1.5 sm:gap-3">
              <span className="h-1.5 w-2 bg-slate-900 sm:mb-1 sm:h-2.5 sm:w-6" />
              <span className="hidden font-display text-sm font-semibold tabular-nums text-slate-600 sm:block">
                {c + 1}
              </span>
              {[0, 1, 2].map((r) => (
                <span
                  key={r}
                  className="relative h-4 w-4 rounded-full border-[1.5px] border-slate-400 sm:h-9 sm:w-9 sm:border-2"
                >
                  {MARKS[c] === r && (
                    <span
                      className="absolute -inset-[2.5px] rounded-full bg-slate-900 motion-safe:animate-[ink_.26s_ease-out_backwards]"
                      style={{ animationDelay: `${350 + c * 95}ms` }}
                    />
                  )}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
