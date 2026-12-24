import { AnswerTiles } from "~shared/ui/answer-tiles";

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
  <AnswerTiles
    label="Варианты ответа"
    options={options}
    selected={selectedOption}
    disabled={isSubmitting}
    onSelect={onOptionSelect}
  />
);
