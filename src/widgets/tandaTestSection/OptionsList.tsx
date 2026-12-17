interface Option {
  value: string;
  text: string;
}

interface OptionsListProps {
  options: Option[];
  selectedOption: string | null;
  isSubmitting: boolean;
  onOptionSelect: (value: string) => void;
}

export const OptionsList = ({
  options,
  selectedOption,
  isSubmitting,
  onOptionSelect,
}: OptionsListProps) => {
  return (
    <div className="space-y-2">
      {options.map((option) => {
        const isSelected = selectedOption === option.value;

        return (
          <button
            type="button"
            key={option.value}
            onClick={() => onOptionSelect(option.value)}
            disabled={isSubmitting}
            aria-pressed={isSelected}
            className={`w-full text-left flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
              isSelected
                ? "border-brand-600 bg-brand-50/80 ring-1 ring-brand-600"
                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            <span
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold ${
                isSelected
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {option.value}
            </span>
            <span className="text-sm sm:text-base leading-relaxed text-slate-800">
              {option.text}
            </span>
          </button>
        );
      })}
    </div>
  );
};
