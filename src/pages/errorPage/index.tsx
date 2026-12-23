import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";
import { HomeHeader } from "~widgets/tandaHeader";

/** Неизвестный адрес или ошибка на странице */
export const ErrorPage = () => {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <div className="min-h-screen bg-surface">
      <HomeHeader />
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-5xl">
          {notFound ? "Такой страницы нет" : "Страница не открылась"}
        </h1>
        <p className="mt-3 max-w-xl text-slate-600">
          {notFound
            ? "Проверьте адрес или вернитесь на главную."
            : "Обновите страницу. Если не поможет, вернитесь на главную."}
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex h-12 items-center rounded-lg bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700"
        >
          На главную
        </Link>
      </main>
    </div>
  );
};
