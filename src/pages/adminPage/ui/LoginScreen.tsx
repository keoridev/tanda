import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "~shared/ui/logo";
import { signIn } from "~entities/crm";
import { Field } from "./kit";
import { inputCls, primaryBtn } from "./styles";

export const LoginScreen: React.FC<{ onSignedIn: () => void }> = ({
  onSignedIn,
}) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await signIn(email.trim(), password, remember);
      onSignedIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось войти");
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm px-5 py-16">
      <Link to="/" aria-label="TANDA, на главную" className="mb-8 block"><Logo /></Link>
      <h1 className="mb-6 font-display text-2xl font-bold text-slate-900">Вход в админку</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Почта">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            className={inputCls}
          />
        </Field>
        <Field label="Пароль">
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className={inputCls}
          />
        </Field>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 accent-brand-600"
          />
          Не выходить на этом компьютере
        </label>
        {error && (
          <p role="alert" className="text-sm text-rose-600">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={`${primaryBtn} w-full`}>
          {busy ? "Проверяю..." : "Войти"}
        </button>
      </form>
      <Link to="/" className="mt-4 inline-block text-sm text-slate-500 underline">
        На главную
      </Link>
    </div>
  );
};
