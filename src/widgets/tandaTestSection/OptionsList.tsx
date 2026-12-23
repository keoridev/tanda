import { motion } from "framer-motion";
import { EASE } from "~shared/ui/motion";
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
  <div>
    {options.map((option, i) => {
      const isSelected = selectedOption === option.value;
      return (
        <motion.button
          type="button"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.32, delay: 0.05 + i * 0.05, ease: EASE }}
          key={option.value}
          onClick={() => onOptionSelect(option.value)}
          disabled={isSubmitting}
          aria-pressed={isSelected}
          className={`group flex min-h-16 w-full cursor-pointer items-center gap-4 py-3 text-left text-lg leading-snug text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 sm:gap-5 sm:text-xl `}
        >
          <Bubble index={i} filled={isSelected} />
          {option.text}
        </motion.button>
      );
    })}
  </div>
);
