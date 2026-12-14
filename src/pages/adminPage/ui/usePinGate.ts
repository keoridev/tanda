import { useState } from "react";

/**
 * Вход в админку по PIN.
 *
 * Важно: проверка идёт в браузере и защищает только от случайных посетителей.
 * Настоящая защита требует входа на сервере.
 */
const STORAGE_KEY = "tanda_admin_unlock";
const REMEMBER_MS = 7 * 24 * 60 * 60 * 1000;

// Чтобы не хранить сам PIN в браузере; смена PIN сбрасывает запомненный вход.
const fingerprint = (value: string) =>
  String(
    [...value].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7),
  );

const isRemembered = (pin: string) => {
  try {
    const raw =
      sessionStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(STORAGE_KEY);
    const saved = JSON.parse(raw || "null");
    return saved?.pin === fingerprint(pin) && saved.until > Date.now();
  } catch {
    return false;
  }
};

const forgetAdminUnlock = () => {
  sessionStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(STORAGE_KEY);
};

export const usePinGate = (storedPin: string) => {
  const pin = storedPin || import.meta.env.VITE_ADMIN_PIN || "";
  const [unlocked, setUnlocked] = useState(() => Boolean(pin) && isRemembered(pin));

  const unlock = (remember: boolean) => {
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ pin: fingerprint(pin), until: Date.now() + REMEMBER_MS }),
    );
    setUnlocked(true);
  };

  const lock = () => {
    forgetAdminUnlock();
    setUnlocked(false);
  };

  return { pin, unlocked, unlock, lock };
};
