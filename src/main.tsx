import { createRoot } from "react-dom/client";
import App from "./app";
import { captureTeacherLink } from "~entities/crm";

// до роутера: он может сменить адрес и потерять ?t=
captureTeacherLink();

createRoot(document.getElementById("root")!).render(<App />);
