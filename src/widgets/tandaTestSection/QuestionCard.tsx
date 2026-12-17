interface QuestionCardProps {
  question: string;
  hint?: string;
  children: React.ReactNode;
}

export const QuestionCard = ({
  question,
  hint,
  children,
}: QuestionCardProps) => {
  return (
    <div>
      <h1 className="font-display text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
        {question}
      </h1>
      {hint && (
        <p className="mt-2.5 border-l-2 border-sun-400 pl-3.5 px-3.5 py-2.5 text-sm leading-relaxed text-slate-600">
          {hint}
        </p>
      )}
      <p className="mt-5 text-sm text-slate-500">Выберите один ответ</p>
      <div className="mt-2">{children}</div>
    </div>
  );
};
