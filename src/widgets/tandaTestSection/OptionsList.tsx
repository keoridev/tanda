import { Check } from "lucide-react";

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
    <div className="space-y-3">
      {options.map((option) => {
        const isSelected = selectedOption === option.value;

        return (
          <button
            type="button"
            key={option.value}
            onClick={() => onOptionSelect(option.value)}
            disabled={isSubmitting}
            aria-pressed={isSelected}
            className={`flex min-h-[64px] w-full cursor-pointer items-center gap-3.5 rounded-2xl border-2 p-4 text-left transition-all duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:p-5 ${
              isSelected
                ? "border-brand-600 bg-brand-50/90 shadow-xs"
                : "border-slate-200 bg-white hover:border-brand-300 hover:bg-slate-50/80"
            }`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold transition-colors ${
                isSelected
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {isSelected ? <Check className="h-5 w-5 stroke-[2.5]" /> : option.value}
            </span>
            <span
              className={`text-[15px] leading-snug sm:text-base ${
                isSelected ? "font-semibold text-slate-950" : "font-medium text-slate-800"
              }`}
            >
              {option.text}
            </span>
          </button>
        );
      })}
    </div>
  );
};
