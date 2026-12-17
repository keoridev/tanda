import React, { useRef, useState } from "react";
import { isRemote } from "~entities/crm";
import { useTandaConfigStore } from "~entities/tanda-config";
import { Field } from "./kit";
import { dangerBtn, inputCls, secondaryBtn } from "./styles";

const Check: React.FC<{
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}> = ({ label, checked, disabled, onChange }) => (
  <label
    className={`flex cursor-pointer items-center gap-3 text-sm text-slate-800 ${disabled ? "opacity-40" : ""}`}
  >
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
      className="h-4 w-4 accent-brand-600"
    />
    {label}
  </label>
);

export const SettingsTab: React.FC = () => {
  const settings = useTandaConfigStore((s) => s.settings);
  const updateSettings = useTandaConfigStore((s) => s.updateSettings);
  const getSnapshot = useTandaConfigStore((s) => s.getSnapshot);
  const importSnapshot = useTandaConfigStore((s) => s.importSnapshot);
  const resetToDefaults = useTandaConfigStore((s) => s.resetToDefaults);
  const importQuestionsFromApi = useTandaConfigStore(
    (s) => s.importQuestionsFromApi,
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(getSnapshot(), null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tanda-config-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Файл скачан.");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importSnapshot(JSON.parse(String(reader.result)));
        setStatus("Настройки загружены из файла.");
      } catch (err) {
        setStatus("Не удалось прочитать файл.");
        console.error(err);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleSyncApi = async () => {
    if (
      !window.confirm(
        "Заменить текущие вопросы в админке вопросами с сервера api.comtehno.kg?",
      )
    ) {
      return;
    }
    try {
      setIsSyncing(true);
      const count = await importQuestionsFromApi();
      setStatus(`Загружено вопросов с сервера: ${count}.`);
    } catch (err) {
      setStatus("Не удалось загрузить вопросы с сервера.");
      console.error(err);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="max-w-xl space-y-8">
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Тест</h2>
        <Check
          label="Переходить к следующему вопросу после ответа"
          checked={settings.autoAdvanceDefault}
          onChange={(autoAdvanceDefault) =>
            updateSettings({ autoAdvanceDefault })
          }
        />
      </section>

      {!isRemote && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-900">PIN админки</h2>
          <Field label="Свой PIN для этого браузера. Если пусто, действует PIN из .env.local">
            <input
              type="text"
              autoComplete="off"
              value={settings.adminPin}
              onChange={(e) => updateSettings({ adminPin: e.target.value })}
              className={inputCls}
            />
          </Field>
        </section>

      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Копия настроек</h2>
        <p className="text-xs text-slate-500">
          Вопросы, направления и веса сохраняются только в этом браузере. Для
          переноса скачайте файл. Преподаватели и ученики в него не входят.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleExport} className={secondaryBtn}>
            Скачать файл
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={secondaryBtn}
          >
            Загрузить файл
          </button>
          <button
            type="button"
            onClick={handleSyncApi}
            disabled={isSyncing}
            className={secondaryBtn}
          >
            {isSyncing ? "Загрузка..." : "Взять вопросы с сервера"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="hidden"
          />
        </div>
        <p role="status" className="text-sm text-brand-600">
          {status}
        </p>
        <button
          type="button"
          onClick={() => {
            if (
              window.confirm(
                "Сбросить все вопросы, навыки и направления к заводским настройкам?",
              )
            ) {
              resetToDefaults();
              setStatus("Настройки сброшены.");
            }
          }}
          className={dangerBtn}
        >
          Сбросить всё к стандартным
        </button>
      </section>
    </div>
  );
};
