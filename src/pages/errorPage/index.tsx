import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";
import { HomeHeader } from "~widgets/tandaHeader";

/** Неизвестный адрес или ошибка на странице */
export const ErrorPage = () => {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <div className="min-h-screen bg-surface">
      <HomeHeader />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-20">
        <div className="box bg-coral p-6 text-night sm:p-10">
          <h1 className="font-display text-2xl font-bold leading-tight sm:text-4xl">
            {notFound ? "Такой страницы нет" : "Страница не открылась"}
          </h1>
          <p className="mt-3 max-w-xl font-medium">
            {notFound
              ? "Проверьте адрес или вернитесь на главную."
              : "Обновите страницу. Если не поможет, вернитесь на главную."}
          </p>
          <Link to="/" className="pop mt-6 inline-flex h-13 items-center bg-lemon px-7 font-bold">
            На главную
          </Link>
        </div>
      </main>
    </div>
  );
};
