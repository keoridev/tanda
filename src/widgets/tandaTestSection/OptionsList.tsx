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
            className={`w-full text-left flex gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
              isSelected
                ? "border-brand-600 bg-brand-600/5"
                : "border-gray-200 hover:border-brand-600/50"
            }`}
          >
            <span className="font-semibold text-gray-400">{option.value}</span>
            <span className="text-gray-800">{option.text}</span>
          </button>
        );
      })}
    </div>
  );
};
