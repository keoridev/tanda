import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  addTeacher,
  buildTeacherLink,
  hasCard,
  listTeachers,
  Teacher,
  updateTeacher,
} from "~entities/crm";
import { useTandaConfigStore } from "~entities/tanda-config";
import { legacyTeachers, TeacherPhoto } from "~features/tandaMentor";
import { Badge, Field, Group, Panel, Row } from "./kit";
import { TeacherForm } from "./TeacherForm";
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
    <div className="space-y-3 box-sm bg-slate-50 p-4">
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
  const [addedId, setAddedId] = useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const dirty = useRef(false);
  const onDirty = useCallback((value: boolean) => {
    dirty.current = value;
  }, []);
  /** Открыть другую строку; несохранённое не теряем молча */
  const open = (id: string | null) => {
    if (dirty.current && !window.confirm("Изменения не сохранены. Закрыть без сохранения?")) return;
    setExpandedId(id);
  };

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

  // список отсортирован по имени: новая карточка может оказаться далеко внизу
  useEffect(() => {
    if (!addedId || !teachers?.some((t) => t.id === addedId)) return;
    document.getElementById(`teacher-${addedId}`)?.scrollIntoView({ block: "start" });
    setAddedId("");
  }, [addedId, teachers]);

  const run = async (action: () => Promise<unknown>) => {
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
      const id = await addTeacher(name.trim(), directionId, org);
      setName("");
      // сразу открываем карточку, чтобы заполнить остальное
      if (!dirty.current) {
        setExpandedId(id);
        setAddedId(id);
      }
    });
  };

  // вписанные в код сайта, которых ещё нет в списке
  const missing = legacyTeachers.filter(
    (l) => teachers && !teachers.some((t) => t.profile?.legacyId === l.id),
  );
  const importLegacy = () =>
    run(async () => {
      for (const t of missing) await addTeacher(t.name, t.directionId, org, t.profile);
    });

  const found = (teachers ?? []).filter((t) =>
    t.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const directionName = (id: string) =>
    faculties.find((f) => f.id === id)?.name || "направление удалено";

  return (
    <div className="space-y-5">
      <Panel title="Новый преподаватель" hint="Впишите имя, выберите направление и нажмите «Добавить». Сразу откроется карточка, её можно заполнить как резюме.">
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

      {missing.length > 0 && (
        <Panel
          title="Преподаватели из старых данных сайта"
          hint={
            teachers?.some((t) => t.active && hasCard(t))
              ? "Ученики их больше не видят: на сайте только карточки из списка ниже."
              : "Сейчас ученики видят их. Как только вы заполните первую карточку, на сайте останется только ваш список."
          }
        >
          <p className="text-sm text-slate-700">{missing.map((t) => t.name).join(", ")}</p>
          <p className="mt-1 text-sm text-slate-600">
            Перенесите их, чтобы менять данные здесь. Они появятся и в списке «Кто проводил мастер-класс».
          </p>
          <button type="button" disabled={busy} onClick={importLegacy} className={`${secondaryBtn} mt-3`}>
            Перенести в список
          </button>
        </Panel>
      )}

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
          {teachers.length > 5 && (
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Найти по фамилии"
              aria-label="Найти преподавателя по фамилии"
              className={`${inputCls} sm:max-w-sm`}
            />
          )}
          {found.length === 0 && <p className="py-4 text-sm text-slate-600">Никого с таким именем нет.</p>}
          {found.map((t) => (
            <div key={t.id} id={`teacher-${t.id}`} className="scroll-mt-20 lg:scroll-mt-4">
            <Row
              open={expandedId === t.id}
              onToggle={() => open(expandedId === t.id ? null : t.id)}
              muted={!t.active}
              lead={<TeacherPhoto teacher={t} className="h-11 w-11 rounded-lg border-2 text-sm" />}
              title={t.name}
              meta={
                <>
                  {t.active && !hasCard(t) && <Badge warn>Карточка не заполнена</Badge>}
                  <span className="sm:hidden">
                    {faculties.find((f) => f.id === t.directionId)?.code || directionName(t.directionId)}
                  </span>
                  <span className="hidden sm:inline">{directionName(t.directionId)}</span>
                </>
              }
            >
              <TeacherForm
                teacher={t}
                faculties={faculties}
                busy={busy}
                onDirty={onDirty}
                onSave={(patch) => run(() => updateTeacher(t.id, patch))}
              />
              {t.active && (
                <Group title="Ссылка и QR-код для мастер-класса">
                  <ShareLink teacher={t} />
                </Group>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  run(() => updateTeacher(t.id, { active: !t.active }))
                }
                className={secondaryBtn}
              >
                {t.active
                  ? "Скрыть от учеников (отчёт сохранится)"
                  : "Снова показывать ученикам"}
              </button>
            </Row>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
