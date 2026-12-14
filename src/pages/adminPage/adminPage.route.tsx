import { RouteObject } from "react-router-dom";
import { createElement } from "react";
import { AdminPage } from "./adminPage.ui";
import { pathKeys } from "~shared/lib/react-router";

export const AdminPageRoute: RouteObject = {
  path: pathKeys.admin(),
  element: createElement(AdminPage),
};
