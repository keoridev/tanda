import { createRoot } from "react-dom/client";
import App from "./app";
import { captureTeacherLink } from "~entities/crm";
import { readStudentOrg, useTandaConfigStore } from "~entities/tanda-config";

// до роутера: он может сменить адрес и потерять ?t=
captureTeacherLink();

// ученик пришёл по ссылке преподавателя: сразу нужная система
const studentOrg = readStudentOrg();
if (studentOrg) useTandaConfigStore.getState().setOrg(studentOrg);

createRoot(document.getElementById("root")!).render(<App />);
