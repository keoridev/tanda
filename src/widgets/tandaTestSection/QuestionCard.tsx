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
      <h1 className="font-display text-[1.75rem] font-bold leading-[1.15] text-slate-900 sm:text-5xl">
        {question}
      </h1>
      {hint && (
        <p className="mt-3 leading-relaxed text-slate-600">
          {hint}
        </p>
      )}
      <div className="mt-6 sm:mt-8">{children}</div>
    </div>
  );
};
