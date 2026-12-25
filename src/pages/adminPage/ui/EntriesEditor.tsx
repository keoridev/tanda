import { ArrowUp, Plus, Trash2 } from "lucide-react";
import React from "react";
import { ResumeEntry } from "~entities/crm";
import { Field, Group } from "./kit";
import { iconBtn, inputCls, secondaryBtn } from "./styles";

export interface EntryField {
  key: keyof ResumeEntry;
  label: string;
  placeholder: string;
  long?: boolean;
}

/** Записи резюме: добавить, заполнить, поднять выше, удалить */
export const EntriesEditor: React.FC<{
  title: string;
  hint: string;
  addLabel: string;
  fields: EntryField[];
  items: ResumeEntry[];
  onChange: (items: ResumeEntry[]) => void;
}> = ({ title, hint, addLabel, fields, items, onChange }) => {
  const patch = (i: number, key: keyof ResumeEntry, value: string) =>
    onChange(items.map((e, n) => (n === i ? { ...e, [key]: value } : e)));
  const raise = (i: number) => {
    const next = [...items];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    onChange(next);
  };

  return (
    <Group title={title} hint={hint}>
      <div className="space-y-3">
        {items.map((entry, i) => (
          <fieldset key={i} className="box-sm flex flex-col-reverse gap-3 bg-slate-50 p-3 sm:flex-row sm:p-4">
            <legend className="sr-only">
              {title}, запись {i + 1}
            </legend>
            <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
              {fields.map(({ key, label, placeholder, long }) => (
                <div key={key} className={long ? "sm:col-span-2" : ""}>
                  <Field label={label}>
                    {long ? (
                      <textarea
                        rows={2}
                        value={entry[key] ?? ""}
                        onChange={(e) => patch(i, key, e.target.value)}
                        maxLength={600}
                        placeholder={placeholder}
                        className={inputCls}
                      />
                    ) : (
                      <input
                        // новая пустая запись: сразу можно печатать
                        autoFocus={key === fields[0].key && !entry.title}
                        value={entry[key] ?? ""}
                        onChange={(e) => patch(i, key, e.target.value)}
                        maxLength={200}
                        placeholder={placeholder}
                        className={inputCls}
                      />
                    )}
                  </Field>
                </div>
              ))}
            </div>
            <div className="flex shrink-0 flex-row-reverse gap-2 sm:flex-col">
              <button
                type="button"
                onClick={() => onChange(items.filter((_, n) => n !== i))}
                aria-label={`Удалить запись ${i + 1}: ${title}`}
                className={`${iconBtn} hover:text-rose-600`}
              >
                <Trash2 aria-hidden="true" className="h-4 w-4" />
              </button>
              {i > 0 && (
                <button
                  type="button"
                  onClick={() => raise(i)}
                  aria-label={`Поднять запись ${i + 1} выше: ${title}`}
                  className={iconBtn}
                >
                  <ArrowUp aria-hidden="true" className="h-4 w-4" />
                </button>
              )}
            </div>
          </fieldset>
        ))}
        <button
          type="button"
          onClick={() => onChange([...items, { title: "" }])}
          className={secondaryBtn}
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          {addLabel}
        </button>
      </div>
    </Group>
  );
};
