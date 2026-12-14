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
      <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 leading-snug">
        {question}
      </h1>
      {hint && <p className="mt-2 text-sm text-gray-500">{hint}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
};
