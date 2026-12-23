import { Bubble } from "~shared/ui/bubble";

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
}: OptionsListProps) => (
  <div className="divide-y divide-slate-200 bg-white">
    {options.map((option, i) => {
      const isSelected = selectedOption === option.value;
      return (
        <button
          type="button"
          key={option.value}
          onClick={() => onOptionSelect(option.value)}
          disabled={isSubmitting}
          aria-pressed={isSelected}
          className={`group flex min-h-[72px] w-full cursor-pointer items-center gap-4 px-4 py-4 text-left text-base leading-snug text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-600 sm:px-6 sm:text-lg ${
            isSelected ? "font-semibold" : ""
          }`}
        >
          <Bubble index={i} filled={isSelected} />
          {option.text}
        </button>
      );
    })}
  </div>
);
