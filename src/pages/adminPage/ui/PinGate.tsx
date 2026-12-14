import { useState } from "react";
import { Link } from "react-router-dom";

export const PinScreen = ({
  pin,
  onUnlock,
}: {
  pin: string;
  onUnlock: (remember: boolean) => void;
}) => {
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  const [visible, setVisible] = useState(false);
  const [remember, setRemember] = useState(false);

  const handleChange = (next: string) => {
    setValue(next);
    setError(false);
    // Входим сразу, как только PIN набран верно.
    if (next === pin) onUnlock(remember);
  };

  return (
    <div className="max-w-xs mx-auto px-5 py-24">
      <h1 className="text-xl font-semibold text-gray-900 mb-1">Админ-панель</h1>
      {!pin ? (
        <p className="text-sm text-gray-500">
          PIN не задан, поэтому вход закрыт. Добавьте строку{" "}
          <code>VITE_ADMIN_PIN=...</code> в файл <code>.env.local</code> и
          перезапустите сайт.
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (value === pin) onUnlock(remember);
            else setError(true);
          }}
          className="space-y-4"
        >
          <label htmlFor="admin-pin" className="block text-sm text-gray-500">
            Введите PIN
          </label>
          <div className="flex gap-2">
            <input
              id="admin-pin"
              type={visible ? "text" : "password"}
              inputMode={/^\d+$/.test(pin) ? "numeric" : "text"}
              autoComplete="current-password"
              autoFocus
              value={value}
              onChange={(e) => handleChange(e.target.value)}
              className="min-w-0 flex-1 px-4 py-3 rounded-lg border border-gray-300 font-mono text-lg focus:outline-none focus:border-brand-600"
            />
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              className="px-3 text-sm text-gray-500 cursor-pointer"
            >
              {visible ? "Скрыть" : "Показать"}
            </button>
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-600">
              Неверный PIN
            </p>
          )}
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Запомнить на этом компьютере на 7 дней
          </label>
          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-brand-600 text-white font-medium cursor-pointer"
          >
            Войти
          </button>
        </form>
      )}
      <Link to="/" className="inline-block mt-6 text-sm text-gray-500 underline">
        На главную
      </Link>
    </div>
  );
};
