import React, { useCallback, useEffect, useState } from "react";
import {
  addTeacher,
  buildTeacherLink,
  listTeachers,
  Teacher,
  updateTeacher,
} from "~entities/crm";
import { useTandaConfigStore } from "~entities/tanda-config";
import { Field, Lead, Panel, Row } from "./kit";
import { inputCls, primaryBtn, secondaryBtn } from "./styles";

/** Ссылка и QR-код преподавателя для конкретной школы */
const ShareLink: React.FC<{ teacher: Teacher }> = ({ teacher }) => {
  const [school, setSchool] = useState("");
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);
  const url = buildTeacherLink(teacher.id, school, teacher.org);
  const isLocalhost = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(
    window.location.hostname,
  );

  useEffect(() => {
    let cancelled = false;
    setCopied(false);
    import("qrcode")
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(url, { width: 640, margin: 2 }),
      )
      .then((data) => !cancelled && setQr(data))
      .catch(console.error);
    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <div className="space-y-3 rounded-xl border border-slate-300 bg-slate-50 p-4">
      <Field label="Школа, куда идёте (подставится ученику сама)">
        <input
          value={school}
          onChange={(e) => setSchool(e.target.value)}
          maxLength={100}
          placeholder="Школа №5"
          className={inputCls}
        />
      </Field>
      <p className="break-all text-xs text-slate-600">{url}</p>
      {isLocalhost && (
        <p className="text-xs text-amber-800">
          Сейчас сайт открыт только на этом компьютере: такая ссылка заработает у
          учеников после публикации сайта.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() =>
            navigator.clipboard
              .writeText(url)
              .then(() => setCopied(true))
              .catch(console.error)
          }
          className={secondaryBtn}
        >
          {copied ? "Скопировано" : "Копировать ссылку"}
        </button>
        {qr && (
          <a href={qr} download={`qr-${teacher.name}.png`} className={secondaryBtn}>
            Скачать QR
          </a>
        )}
      </div>
      {qr && (
        <img
          src={qr}
          alt={`QR-код: ${teacher.name}`}
          width={200}
          height={200}
          className="rounded-lg"
        />
      )}
    </div>
  );
};

export const TeachersTab: React.FC = () => {
  const faculties = useTandaConfigStore((s) => s.faculties);
  const org = useTandaConfigStore((s) => s.org);
  const [teachers, setTeachers] = useState<Teacher[] | null>(null);
  const [name, setName] = useState("");
  const [directionId, setDirectionId] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reload = useCallback(
    () =>
      listTeachers(true, org)
        .then(setTeachers)
        .catch((e) => setError(e.message)),
    [org],
  );
  useEffect(() => {
    reload();
  }, [reload]);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не получилось сохранить");
    } finally {
      setBusy(false);
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !directionId) {
      setError("Напишите имя и выберите направление.");
      return;
    }
    run(async () => {
      await addTeacher(name.trim(), directionId, org);
      setName("");
    });
  };

  const directionName = (id: string) =>
    faculties.find((f) => f.id === id)?.name || "направление удалено";

  return (
    <div className="space-y-5">
      <Panel title="Новый преподаватель" hint="Впишите имя, выберите направление и нажмите «Добавить».">
      <form
        onSubmit={handleAdd}
        className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          placeholder="Фамилия и имя преподавателя"
          aria-label="Фамилия и имя преподавателя"
          className={inputCls}
        />
        <select
          value={directionId}
          onChange={(e) => setDirectionId(e.target.value)}
          aria-label="Направление"
          className={inputCls}
        >
          <option value="">Направление</option>
          {faculties.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
        <button type="submit" disabled={busy} className={primaryBtn}>
          Добавить
        </button>
      </form>
      </Panel>

      {error && (
        <p role="alert" className="text-sm text-rose-600">
          {error}
        </p>
      )}

      {teachers === null ? (
        <p className="text-sm text-slate-500">Загрузка...</p>
      ) : teachers.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          Добавьте первого преподавателя: он появится в списке у учеников.
        </p>
      ) : (
        <div className="space-y-2">
          <h2 className="pt-2 font-display text-lg font-bold text-slate-900">
            Список преподавателей: {teachers.length}
          </h2>
          {teachers.map((t) => (
            <Row
              key={t.id}
              open={expandedId === t.id}
              onToggle={() => setExpandedId(expandedId === t.id ? null : t.id)}
              muted={!t.active}
              lead={<Lead>{t.name.split(" ").slice(0, 2).map((w) => w[0]).join("")}</Lead>}
              title={t.name}
              meta={directionName(t.directionId)}
            >
              <Field label="Направление">
                <select
                  value={t.directionId}
                  onChange={(e) =>
                    run(() =>
                      updateTeacher(t.id, { directionId: e.target.value }),
                    )
                  }
                  className={inputCls}
                >
                  {faculties.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </Field>
              {t.active && <ShareLink teacher={t} />}
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  run(() => updateTeacher(t.id, { active: !t.active }))
                }
                className={secondaryBtn}
              >
                {t.active
                  ? "Убрать из списка учеников (отчёт сохранится)"
                  : "Вернуть в список"}
              </button>
            </Row>
          ))}
        </div>
      )}
    </div>
  );
};
