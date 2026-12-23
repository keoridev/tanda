import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { GenericLayout, InterLayout } from "~app/layout";
import { tandaPageRoute } from "~pages/tanda";
import { TestPageRoute } from "~pages/tandaTestPage";
import { LoginPageRoute } from "~pages/tandaLoginPage/tandaLogin.route";
import { ResultPageRoute } from "~pages/tandaResultPage";
import { MentorPageRoute } from "~pages/mentor-page";
import { AdminPageRoute } from "~pages/adminPage";
import { ErrorPage } from "~pages/errorPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <GenericLayout />,
    errorElement: <ErrorPage />,
    children: [tandaPageRoute, ResultPageRoute, MentorPageRoute],
  },
  {
    path: "/",
    element: <InterLayout />,
    errorElement: <ErrorPage />,
    children: [TestPageRoute, LoginPageRoute],
  },
  AdminPageRoute,
]);

export function BrowserRouter() {
  return <RouterProvider router={router} />;
}
