interface QuestionCardProps {
  question: string;
  hint?: string;
  children: React.ReactNode;
}

export const QuestionCard = ({ question, hint, children }: QuestionCardProps) => (
  <div>
    <div className="box bg-violet px-5 py-5 text-white sm:px-10 sm:py-9">
      <h1 className="font-display text-[1.25rem] font-bold leading-snug sm:text-[2rem]">
        {question}
      </h1>
      {hint && <p className="mt-2 leading-relaxed text-white sm:mt-3">{hint}</p>}
    </div>
    <div className="mt-4 sm:mt-8">{children}</div>
  </div>
);
