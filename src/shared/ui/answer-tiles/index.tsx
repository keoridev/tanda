import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { EASE } from "~shared/ui/motion";
import { tone } from "~shared/ui/tones";

const LETTERS = "АБВГДЕЖЗ";

interface AnswerTilesProps {
  label: string;
  options: { value: string; text: string }[];
  selected: string | null;
  disabled?: boolean;
  onSelect: (value: string) => void;
}

/**
 * Ответы цветными плитками. На телефоне это широкие кнопки одна под другой,
 * чтобы вопрос и все ответы помещались на экране; на компьютере — в ряд.
 */
export const AnswerTiles = ({ label, options, selected, disabled, onSelect }: AnswerTilesProps) => (
  <div
    role="radiogroup"
    aria-label={label}
    className="grid gap-3 sm:gap-5 sm:[grid-template-columns:repeat(auto-fit,minmax(13rem,1fr))]"
  >
    {options.map((option, i) => {
      const on = selected === option.value;
      return (
        <motion.button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={on}
          disabled={disabled}
          onClick={() => onSelect(option.value)}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: i * 0.06, ease: EASE }}
          className={`box-sm sm:box flex min-h-[4.5rem] w-full cursor-pointer items-center gap-3.5 p-3 text-left text-[1.0625rem] font-bold leading-snug focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600 active:brightness-95 sm:min-h-60 sm:flex-col sm:items-start sm:justify-between sm:gap-6 sm:p-5 sm:text-xl ${
            on ? "bg-night text-white" : `${tone(i)} text-night`
          }`}
        >
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[3px] border-night bg-[#fff] font-display text-lg font-bold text-night sm:h-16 sm:w-16 sm:text-2xl"
          >
            {on ? <Check className="h-6 w-6" strokeWidth={4} /> : (LETTERS[i] ?? i + 1)}
          </span>
          <span className="min-w-0 [overflow-wrap:anywhere]">{option.text}</span>
        </motion.button>
      );
    })}
  </div>
);
